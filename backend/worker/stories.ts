import { Hono, type Handler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import type { Env } from './env';
import { jpegPreview } from './jpeg-preview';

export const stories = new Hono<{ Bindings: Env }>();
const chunkSize = 8 * 1024 * 1024;
const rangeCacheLimit = chunkSize;
const formats = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
  'image/bmp', 'image/tiff', 'image/heic', 'image/heif',
  'video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska',
  'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac', 'audio/webm'] as const;
const selection = z.object({
  kind: z.enum(['story', 'culture']).default('story'),
  year: z.number().int().min(1900).max(2100).optional(),
  title: z.string().trim().min(1).max(180),
  files: z.array(z.object({
    name: z.string().trim().min(1).max(255),
    type: z.enum(formats),
    size: z.number().int().positive().max(chunkSize * 10000),
    author: z.string().trim().max(180).nullable().optional(),
    recorded_on: z.iso.date().nullable().optional(),
  })).min(1),
});
const collectionFiles = z.object({ files: selection.shape.files });
type Item = { id: string; size: number; type: string; upload_id: string | null; status: string; object_key: string | null };
const item = (env: Env, id: string) => env.DB.prepare('SELECT * FROM story_files WHERE id=?').bind(id).first<Item>();
const key = (file: Item) => file.object_key ?? 'stories/' + file.id;
const fields = 'id, collection, title, name, type, size, status, author, recorded_on';
const ordering = ' ORDER BY (SELECT MIN(ordered.created) FROM story_files ordered WHERE ordered.collection=story_files.collection) ASC, story_files.collection, story_files.position, story_files.id';

stories.patch('/admin/story-collections/:id', bodyLimit({ maxSize: 4096 }), async c => {
  const parsed = z.object({ title: z.string().trim().min(1).max(180) }).safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Informe um título entre 1 e 180 caracteres.' }, 400);
  const saved = await c.env.DB.prepare("UPDATE story_files SET title=? WHERE collection=?")
    .bind(parsed.data.title, c.req.param('id')).run();
  if (!saved.meta.changes) return c.json({ error: 'História não encontrada.' }, 404);
  return c.json({ saved: true });
});

stories.patch('/admin/story-collections/:id/order', bodyLimit({ maxSize: 1024 * 1024 }), async c => {
  const parsed = z.object({ ids: z.array(z.string().trim().min(1).max(255)).min(1) })
    .safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Informe a ordem completa dos arquivos.' }, 400);
  const { ids } = parsed.data;
  if (new Set(ids).size !== ids.length) return c.json({ error: 'A ordem contém arquivos repetidos.' }, 400);
  const collection = c.req.param('id');
  const { results } = await c.env.DB.prepare('SELECT id FROM story_files WHERE collection=?').bind(collection).all<{ id: string }>();
  const existingIds = new Set(results.map(file => file.id));
  if (!existingIds.size) return c.json({ error: 'História não encontrada.' }, 404);
  if (ids.length !== existingIds.size || ids.some(id => !existingIds.has(id)))
    return c.json({ error: 'A lista de arquivos mudou. Atualize o acervo e tente novamente.' }, 409);
  await c.env.DB.batch(ids.map((id, position) =>
    c.env.DB.prepare('UPDATE story_files SET position=? WHERE id=? AND collection=?').bind(position, id, collection)));
  return c.json({ saved: true });
});

stories.post('/admin/story-collections/:id/files', bodyLimit({ maxSize: 1024 * 1024 }), async c => {
  if (!c.env.MEDIA) return c.json({ error: 'Configure o bucket R2.' }, 503);
  const parsed = collectionFiles.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Confira o formato e o tamanho dos arquivos.' }, 400);
  const collection = c.req.param('id');
  const existing = await c.env.DB.prepare("SELECT title, kind, cultural_year FROM story_files WHERE collection=? AND status!='deleting' LIMIT 1")
    .bind(collection).first<{ title: string; kind: 'story' | 'culture'; cultural_year: number | null }>();
  if (!existing) return c.json({ error: 'Álbum não encontrado.' }, 404);
  if (existing.kind === 'culture' && !existing.cultural_year)
    return c.json({ error: 'O ano deste álbum não está disponível.' }, 409);

  const entries = parsed.data.files.map(file => {
    const id = crypto.randomUUID();
    return {
      ...file,
      id,
      object_key: existing.kind === 'culture'
        ? 'memorias-escola/' + existing.cultural_year + '/' + collection + '/' + id
        : 'historias/' + collection + '/' + id,
    };
  });
  const total = parsed.data.files.reduce((sum, file) => sum + file.size, 0);
  const inserted = await c.env.DB.prepare(`INSERT INTO story_files
    (id, collection, title, position, name, type, size, created, author, recorded_on, kind, cultural_year, object_key)
    SELECT value->>'id', ?, ?, (SELECT COALESCE(MAX(position), -1) FROM story_files WHERE collection=?) + CAST(key AS INTEGER) + 1,
      value->>'name', value->>'type', value->>'size', ?, NULLIF(value->>'author',''), value->>'recorded_on', ?, ?, value->>'object_key'
    FROM json_each(?) WHERE (SELECT COALESCE(SUM(size),0) FROM story_files) + ? <= (SELECT capacity FROM story_storage WHERE id=1)`)
    .bind(collection, existing.title, collection, Date.now(), existing.kind, existing.cultural_year, JSON.stringify(entries), total).run();
  if (!inserted.meta.changes) return c.json({ error: 'Espaço insuficiente para esta seleção.' }, 409);
  return c.json({ ids: entries.map(entry => entry.id), chunkSize }, 201);
});

stories.patch('/admin/stories/:id', bodyLimit({ maxSize: 4096 }), async c => {
  const parsed = z.object({
    name: z.string().trim().min(1).max(255).optional(),
    author: z.string().trim().max(180).nullable(),
    recorded_on: z.iso.date().nullable(),
  }).safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Informe nome, autor e data válidos ou deixe os campos opcionais vazios.' }, 400);
  const saved = await c.env.DB.prepare("UPDATE story_files SET name=COALESCE(?,name), author=?, recorded_on=? WHERE id=? AND status!='deleting'")
    .bind(parsed.data.name ?? null, parsed.data.author || null, parsed.data.recorded_on, c.req.param('id')).run();
  if (!saved.meta.changes) return c.json({ error: 'Registro não encontrado.' }, 404);
  return c.json({ saved: true });
});

stories.get('/stories', async c => {
  const { results } = await c.env.DB.prepare('SELECT ' + fields + " FROM story_files WHERE status='ready' AND kind='story'" + ordering).all();
  return c.json(results);
});
stories.get('/cultural-weeks', async c => {
  const { results } = await c.env.DB.prepare("SELECT id, collection, title, name, type, author, recorded_on, cultural_year FROM story_files WHERE kind='culture' AND status='ready' ORDER BY cultural_year DESC, (SELECT MIN(ordered.created) FROM story_files ordered WHERE ordered.collection=story_files.collection) ASC, collection, position, id")
    .all<{ id: string; collection: string; title: string; name: string; type: string; author: string | null; recorded_on: string | null; cultural_year: number }>();
  const albums = new Map<string, { id: string; title: string; year: number; photos: { src: string; thumbnail: string; caption: string; type: string }[] }>();
  for (const file of results) {
    const album = albums.get(file.collection) ?? { id: file.collection, title: file.title, year: file.cultural_year, photos: [] };
    album.photos.push({
      src: '/api/stories/' + file.id + '/media',
      thumbnail: '/api/stories/' + file.id + '/media?preview=1',
      type: file.type,
      caption: [file.author, file.recorded_on?.split('-').reverse().join('/')].filter(Boolean).join(' · '),
    });
    albums.set(file.collection, album);
  }
  return c.json(Array.from(albums.values()));
});
const listCollections: Handler<{ Bindings: Env }> = async c => {
  const kind = c.req.path.endsWith('/cultural-weeks') || c.req.query('kind') === 'culture' ? 'culture' : 'story';
  const { results } = await c.env.DB.prepare('SELECT ' + fields + ', cultural_year FROM story_files WHERE kind=?' + ordering).bind(kind).all();
  const capacity = await c.env.DB.prepare('SELECT capacity FROM story_storage WHERE id=1').first<number>('capacity');
  const usage = await c.env.DB.prepare("SELECT COALESCE(SUM(size),0) AS occupied, COALESCE(SUM(CASE WHEN status!='ready' THEN size ELSE 0 END),0) AS reserved FROM story_files")
    .first<{ occupied: number; reserved: number }>();
  return c.json({ files: results, capacity, occupied: usage?.occupied ?? 0, reserved: usage?.reserved ?? 0 });
};
stories.get('/admin/stories', listCollections);
stories.get('/admin/cultural-weeks', listCollections);
stories.put('/admin/stories/quota', bodyLimit({ maxSize: 1024 }), async c => {
  const parsed = z.object({ capacity: z.number().int().positive() }).safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Informe uma cota válida.' }, 400);
  const capacity = parsed.data.capacity;
  const saved = await c.env.DB.prepare('UPDATE story_storage SET capacity=? WHERE id=1 AND ? >= (SELECT COALESCE(SUM(size),0) FROM story_files)')
    .bind(capacity, capacity).run();
  if (!saved.meta.changes) return c.json({ error: 'A cota deve cobrir os arquivos publicados e reservados.' }, 409);
  return c.json({ capacity });
});
const createCollection: Handler<{ Bindings: Env }> = async c => {
  if (!c.env.MEDIA) return c.json({ error: 'Configure o bucket R2.' }, 503);
  const parsed = selection.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Confira o título, o formato e o tamanho dos arquivos.' }, 400);
  const { title, files } = parsed.data;
  const kind = c.req.path.endsWith('/cultural-weeks') ? 'culture' : parsed.data.kind;
  const { year } = parsed.data;
  if (kind === 'culture' && !year)
    return c.json({ error: 'Informe o ano do evento.' }, 400);
  const group = crypto.randomUUID();
  const entries = files.map(file => {
    const id = crypto.randomUUID();
    return { ...file, id, object_key: kind === 'culture'
      ? 'memorias-escola/' + year + '/' + group + '/' + id
      : 'historias/' + group + '/' + id };
  });
  const total = files.reduce((sum, file) => sum + file.size, 0);
  // Uma única escrita reserva o lote inteiro, inclusive com administradores simultâneos.
  const inserted = await c.env.DB.prepare(`INSERT INTO story_files
    (id, collection, title, name, type, size, created, position, author, recorded_on, kind, cultural_year, object_key)
    SELECT value->>'id', ?, ?, value->>'name', value->>'type', value->>'size', ?, key, NULLIF(value->>'author',''), value->>'recorded_on', ?, ?, value->>'object_key'
    FROM json_each(?) WHERE (SELECT COALESCE(SUM(size),0) FROM story_files) + ? <= (SELECT capacity FROM story_storage WHERE id=1)`)
    .bind(group, title, Date.now(), kind, kind === 'culture' ? year! : null, JSON.stringify(entries), total).run();
  if (!inserted.meta.changes) return c.json({ error: 'Espaço insuficiente para esta seleção.' }, 409);
  return c.json({ ids: entries.map(entry => entry.id), chunkSize }, 201);
};
stories.post('/admin/stories', bodyLimit({ maxSize: 1024 * 1024 }), createCollection);
stories.post('/admin/cultural-weeks', bodyLimit({ maxSize: 1024 * 1024 }), createCollection);

stories.post('/admin/stories/:id/start', async c => {
  const id = c.req.param('id');
  const file = await item(c.env, id);
  if (file?.status === 'ready') return c.json({ published: true });
  if (file?.status !== 'pending') return c.json({ error: 'Envio indisponível.' }, 409);
  if (file.upload_id && (await c.env.MEDIA.head(key(file)))?.size === file.size) {
    const saved = await c.env.DB.prepare("UPDATE story_files SET status='ready',upload_id=NULL WHERE id=? AND status='pending'").bind(id).run();
    if (saved.meta.changes) return c.json({ published: true });
    return c.json({ error: 'O arquivo foi alterado durante o envio.' }, 409);
  }
  if (!file.upload_id) {
    const upload = await c.env.MEDIA.createMultipartUpload(key(file), { httpMetadata: { contentType: file.type } });
    const result = await c.env.DB.prepare("UPDATE story_files SET upload_id=? WHERE id=? AND status='pending' AND upload_id IS NULL")
      .bind(upload.uploadId, id).run();
    if (!result.meta.changes) await upload.abort();
  }
  return c.json({ started: true });
});

stories.put('/admin/stories/:id/parts/:number', bodyLimit({ maxSize: chunkSize }), async c => {
  const file = await item(c.env, c.req.param('id'));
  if (file?.status !== 'pending' || !file.upload_id) return c.json({ error: 'Envio indisponível.' }, 409);
  const number = Number(c.req.param('number'));
  if (!Number.isInteger(number) || number < 1 || number > Math.ceil(file.size / chunkSize))
    return c.json({ error: 'Parte inválida.' }, 400);
  const bytes = await c.req.arrayBuffer();
  if (bytes.byteLength !== Math.min(chunkSize, file.size - (number - 1) * chunkSize))
    return c.json({ error: 'Parte incompleta.' }, 400);
  const upload = c.env.MEDIA.resumeMultipartUpload(key(file), file.upload_id);
  return c.json(await upload.uploadPart(number, bytes));
});

stories.post('/admin/stories/:id/finish', bodyLimit({ maxSize: 1024 * 1024 }), async c => {
  const file = await item(c.env, c.req.param('id'));
  if (file?.status === 'ready') return c.json({ published: true });
  if (file?.status !== 'pending' || !file.upload_id) return c.json({ error: 'Envio indisponível.' }, 409);
  const parts = z.array(z.object({ partNumber: z.number().int(), etag: z.string() })).safeParse(await c.req.json().catch(() => null));
  if (!parts.success || parts.data.length !== Math.ceil(file.size / chunkSize) ||
      parts.data.some((part, index) => part.partNumber !== index + 1)) return c.json({ error: 'Faltam partes do arquivo.' }, 400);
  // Uma repetição após falha no D1 pode encontrar o objeto já concluído no R2.
  const object = await c.env.MEDIA.head(key(file)) ??
    await c.env.MEDIA.resumeMultipartUpload(key(file), file.upload_id).complete(parts.data);
  if (object.size !== file.size) return c.json({ error: 'Tamanho final incorreto.' }, 409);
  const saved = await c.env.DB.prepare("UPDATE story_files SET status='ready',upload_id=NULL WHERE id=? AND status='pending'").bind(file.id).run();
  if (!saved.meta.changes && (await item(c.env,file.id))?.status !== 'ready') return c.json({ error: 'Envio removido.' }, 409);
  return c.json({ published: true });
});

stories.delete('/admin/stories/:id', async c => {
  const id = c.req.param('id');
  const pendingOnly = c.req.query('pendingOnly') === '1';
  await c.env.DB.prepare("UPDATE story_files SET status='deleting' WHERE id=? AND (?=0 OR status!='ready')")
    .bind(id, pendingOnly ? 1 : 0).run();
  const file = await item(c.env, id);
  if (file?.status === 'deleting') {
    if (file.upload_id) {
      try { await c.env.MEDIA.resumeMultipartUpload(key(file), file.upload_id).abort(); }
      catch (error) {
        if (!/NoSuchUpload|does not exist|10024/i.test(String(error))) throw error;
      }
    }
    await c.env.MEDIA.delete(key(file));
    await c.env.DB.prepare('DELETE FROM story_files WHERE id=?').bind(id).run();
  }
  return c.json({ removed: true });
});

stories.get('/stories/:id/media', async c => {
  const file = await item(c.env, c.req.param('id'));
  if (file?.status !== 'ready') return c.notFound();
  const headers = new Headers({ 'Content-Type': file.type, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' });
  const preview = c.req.query('preview') === '1' && file.type === 'image/jpeg' && file.size > 128 * 1024;
  const range = preview ? undefined : c.req.header('Range');
  if (preview) headers.set('Accept-Ranges', 'none');
  // Optimization keeps the public ID but changes the stored bytes and size.
  const etag = '"' + file.id + '-' + file.size + (preview ? '-preview' : '') + '"';
  // IDs are unique. Revalidate visibility after deletion, then reuse the stored bytes.
  headers.set('Cache-Control', 'private, no-cache');
  headers.set('ETag', etag);
  if (!range && c.req.header('If-None-Match') === etag) return new Response(null, { status: 304, headers });
  if (preview) {
    const prefix = await c.env.MEDIA.get(key(file), { range: { offset: 0, length: 128 * 1024 } });
    if (!prefix) return c.notFound();
    const thumbnail = jpegPreview(await prefix.arrayBuffer());
    if (thumbnail) {
      headers.set('Content-Length', String(thumbnail.byteLength));
      return new Response(thumbnail, { headers });
    }
    // Reuse the same browser cache entry as the full-screen viewer.
    return new Response(null, { status: 302, headers: { Location: new URL(c.req.url).pathname, 'Cache-Control': 'private, max-age=300' } });
  }
  let start = 0, end = file.size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match && (match[1] || match[2])) {
      start = match[1] ? Number(match[1]) : Math.max(0, file.size - Number(match[2]));
      end = match[1] && match[2] ? Math.min(end, Number(match[2])) : end;
    } else start = file.size;
    if (start > end) {
      headers.set('Content-Range', 'bytes */' + file.size);
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${file.size}`);
  }
  const length = end - start + 1;
  const mediaCache = file.type.startsWith('video/') && range && length <= rangeCacheLimit && typeof caches !== 'undefined'
    ? (caches as CacheStorage & { default: Cache }).default
    : undefined;
  let cacheRequest: Request | undefined;
  if (mediaCache) {
    const cacheUrl = new URL(c.req.url);
    cacheUrl.search = '';
    cacheUrl.searchParams.set('__range_cache', `${key(file)}:${file.size}:${start}-${end}`);
    cacheRequest = new Request(cacheUrl);
    try {
      const cached = await mediaCache.match(cacheRequest);
      if (cached) {
        headers.set('Content-Length', String(length));
        headers.set('Content-Range', `bytes ${start}-${end}/${file.size}`);
        return new Response(cached.body, { status: 206, headers });
      }
    } catch (err) {
      console.warn('Story video range cache read failed for ' + file.id, err);
    }
  }
  const object = await c.env.MEDIA.get(key(file), range ? { range: { offset: start, length } } : {});
  if (!object) return c.notFound();
  headers.set('Content-Length', String(length));
  if (mediaCache && cacheRequest) {
    const cacheResponse = new Response(object.body, {
      status: 200,
      headers: {
        'Content-Type': file.type,
        'Content-Length': String(length),
        'Cache-Control': 'public, max-age=3600',
      },
    });
    const response = new Response(cacheResponse.clone().body, { status: 206, headers });
    const cacheWrite = mediaCache.put(cacheRequest, cacheResponse).catch(err => {
      console.warn('Story video range cache write failed for ' + file.id, err);
    });
    c.executionCtx.waitUntil(cacheWrite);
    return response;
  }
  return new Response(object.body, { status: range ? 206 : 200, headers });
});

