import { useEffect, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, BookOpen, GripVertical, LoaderCircle, Plus, Trash2, Upload } from 'lucide-react';
import type { StoryFile } from '../components/sections/StoryGallery';
import { api, ApiError } from './api';
import { galleryImageUrl, MediaTile, type MediaFile } from './MediaTile';
import MediaPreview from './MediaPreview';
import { uploadFile, type UploadedPart } from './uploadParts';
import { mediaFormats as formats, mediaAccept, normalizeMedia } from './mediaFormats';
import RecordMetadataEditor, { type RecordMetadata } from './RecordMetadataEditor';

type Storage = { files: StoryFile[]; capacity: number; occupied?: number; reserved?: number };
type Reservation = { ids: string[]; chunkSize: number };
const endpoint = '/api/admin/stories';
function bytes(value: number) {
  const unit = value >= 1e9 ? 'GB' : value >= 1e6 ? 'MB' : value >= 1e3 ? 'kB' : 'B';
  const divisor = { GB: 1e9, MB: 1e6, kB: 1e3, B: 1 }[unit];
  return (value / divisor).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' ' + unit;
}

export default function StoryManager({ onClose, culturalWeeks = false }: { onClose: () => void; culturalWeeks?: boolean }) {
  const [culturalYear, setCulturalYear] = useState(String(new Date().getFullYear()));
  const pageTitle = culturalWeeks ? 'Memórias da Escola' : 'Histórias contadas';
  const [preview, setPreview] = useState<{ files: MediaFile[]; index: number } | null>(null);
  const [albumId, setAlbumId] = useState('');
  const [appendCollectionId, setAppendCollectionId] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selecting, setSelecting] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [orderDraft, setOrderDraft] = useState<string[]>([]);
  const [draggingId, setDraggingId] = useState('');
  const [dropTargetId, setDropTargetId] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);
  const [deletion, setDeletion] = useState<{ total: number; done: number; failed: number; name: string } | null>(null);
  const [storage, setStorage] = useState<Storage | null>(null);
  const [storageLoading, setStorageLoading] = useState(true);
  const [storageLoadFailed, setStorageLoadFailed] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const originals = useRef(new WeakMap<File, File>());
  const metadata = useRef(new WeakMap<File, RecordMetadata>());
  const [preparing, setPreparing] = useState<{ name: string; index: number; total: number; percent: number } | null>(null);
  const preparationController = useRef<AbortController | null>(null);
  const [editing, setEditing] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [title, setTitle] = useState('');
  const [limit, setLimit] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(0);
  const [uploadTotal, setUploadTotal] = useState(0);
  const cancelRequested = useRef(false);
  const activeTransfer = useRef<AbortController | null>(null);
  const receipts = useRef<{ id: string; parts: Map<number, UploadedPart> } | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [currentFile, setCurrentFile] = useState('');
  const progressPanel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (uploadTotal) progressPanel.current?.scrollIntoView({ block: 'start' });
  }, [uploadTotal]);
  const refresh = async () => {
    setStorageLoading(true);
    setStorageLoadFailed(false);
    try {
      setStorage(await api<Storage>(culturalWeeks ? '/api/admin/cultural-weeks' : endpoint));
    } catch (err) {
      setStorageLoadFailed(true);
      if (err instanceof ApiError && err.status === 404) {
        throw new Error('A API deste ambiente ainda não disponibiliza o acervo de histórias. Verifique a versão do Worker que atende o site.');
      }
      throw err;
    } finally {
      setStorageLoading(false);
    }
  };
  const report = (err: unknown) => setError(err instanceof Error ? err.message : 'Falha na operação.');
  useEffect(() => {
    refresh().catch(report);
  }, []);
  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      try { await action(); } catch (err) { report(err); }
      try { await refresh(); } catch (err) { report(err); }
    } finally {
      setBusy(false);
      setUploadTotal(0);
      setCancelling(false);
      setCurrentFile('');
    }
  }

  const selected = files.reduce((sum, file) => sum + file.size, 0);
  const collections = new Map<string, StoryFile[]>();
  for (const file of storage?.files ?? []) {
    const group = collections.get(file.collection);
    if (group) group.push(file);
    else collections.set(file.collection, [file]);
  }
  const album = collections.get(albumId);
  const draftPositions = new Map(orderDraft.map((id, index): [string, number] => [id, index]));
  const orderedAlbum = album && reordering
    ? [...album].sort((a, b) => (draftPositions.get(a.id) ?? Infinity) - (draftPositions.get(b.id) ?? Infinity))
    : album;
  const orderChanged = Boolean(album && reordering &&
    (orderDraft.length !== album.length || orderDraft.some((id, index) => album[index]?.id !== id)));
  const selectedAlbumFiles = album?.filter(file => selectedIds.includes(file.id)) ?? [];
  const allAlbumFilesSelected = Boolean(album?.length && selectedAlbumFiles.length === album.length);
  const appendCollection = appendCollectionId ? collections.get(appendCollectionId) : undefined;
  const occupied = storage?.occupied ?? storage?.files.reduce((sum, file) => sum + file.size, 0) ?? 0;
  const reserved = storage?.reserved ?? storage?.files.filter(file => file.status !== 'ready').reduce((sum, file) => sum + file.size, 0) ?? 0;
  const available = (storage?.capacity ?? 0) - occupied;
  const exceeds = !reservation && selected > available;
  const invalid = files.some(file => !file.size || !formats.includes(file.type));
  const toPrepare = reservation ? [] : files.filter(file =>
    (file.type.startsWith('video/') || ['image/jpeg', 'image/png'].includes(file.type)) && !originals.current.has(file));

  async function prepareMedia() {
    const controller = new AbortController();
    preparationController.current = controller;
    const prepared = [...files];
    try {
      if (toPrepare.length) {
        for (const [index, file] of toPrepare.entries()) {
          controller.signal.throwIfAborted();
          setPreparing({ name: file.name, index: index + 1, total: toPrepare.length, percent: 0 });
          try {
            const optimize = file.type.startsWith('video/')
              ? (await import('./optimizeVideo')).optimizeVideo : (await import('./optimizeImage')).optimizeImage;
            const candidate = await optimize(file, controller.signal, percent =>
              setPreparing({ name: file.name, index: index + 1, total: toPrepare.length, percent }));
            originals.current.set(candidate, file);
            prepared[prepared.indexOf(file)] = candidate;
            setFiles(current => current.map(item => item === file ? candidate : item));
          } catch (err) {
            if (controller.signal.aborted) throw err;
            throw new Error(file.name + ': ' + (err instanceof Error ? err.message : 'Falha ao otimizar.') +
              ' Retire este arquivo ou tente novamente para continuar o envio.');
          }
        }
      }
      controller.signal.throwIfAborted();
      if (prepared.reduce((sum, file) => sum + file.size, 0) > available && !reservation) {
        throw new Error('A seleção otimizada ultrapassa o espaço disponível. Retire arquivos ou ajuste a cota.');
      }
      setPreparing(null);
      await upload(prepared);
    } catch (err) {
      if (!controller.signal.aborted) throw err;
      setMessage('Envio cancelado durante a otimização. As cópias já preparadas continuam na seleção.');
    } finally {
      setPreparing(null);
      preparationController.current = null;
    }
  }

  async function upload(uploadFiles: File[]) {
    cancelRequested.current = false;
    const transfer = new AbortController();
    activeTransfer.current = transfer;
    setUploadTotal(uploadFiles.reduce((sum, file) => sum + file.size, 0));
    setSent(0);
    const batchUrl = appendCollectionId
      ? '/api/admin/story-collections/' + encodeURIComponent(appendCollectionId) + '/files'
      : culturalWeeks ? '/api/admin/cultural-weeks' : endpoint;
    const batchFiles = uploadFiles.map(file => ({
        name: file.name, size: file.size, type: file.type,
        ...metadata.current.get(originals.current.get(file) ?? file),
      }));
    const batchBody = appendCollectionId
      ? { files: batchFiles }
      : { title: title.trim(), kind: culturalWeeks ? 'culture' : 'story', ...(culturalWeeks ? { year: Number(culturalYear) } : {}), files: batchFiles };
    const batch = reservation ?? await api<Reservation>(batchUrl, {
      method: 'POST', body: JSON.stringify(batchBody),
    });
    setReservation(batch);
    const { ids, chunkSize } = batch;
    let done = 0;
    let completed = 0;
    try {
    for (const [i, file] of uploadFiles.entries()) {
      if (cancelRequested.current) break;
      setCurrentFile(file.name);
      const path = endpoint + '/' + ids[i];
      if (receipts.current?.id !== ids[i]) receipts.current = { id: ids[i], parts: new Map() };
      await uploadFile(file, path, chunkSize, receipts.current.parts, transfer.signal, size => {
        done += size;
        setSent(done);
      });
      setFiles(current => current.slice(1));
      receipts.current = null;
      completed++;
      setReservation({ ids: ids.slice(i + 1), chunkSize });
    }
    } catch (err) {
      if (!cancelRequested.current) throw err;
    }
    if (cancelRequested.current && completed < ids.length) {
      const remainingIds: string[] = [];
      const remainingFiles: File[] = [];
      for (let i = completed; i < ids.length; i++) {
        try {
          await api(endpoint + '/' + ids[i] + '?pendingOnly=1', { method: 'DELETE' });
        } catch {
          remainingIds.push(ids[i]);
          remainingFiles.push(uploadFiles[i]);
        }
      }
      setReservation(remainingIds.length ? { ids: remainingIds, chunkSize } : null);
      setFiles(remainingIds.length ? remainingFiles : uploadFiles.slice(completed));
      if (remainingIds.length) throw new Error('Alguns arquivos pendentes ainda ocupam espaço. Você pode removê-los em Arquivos do acervo.');
      setMessage('Envio cancelado. O espaço reservado foi liberado. Arquivos já publicados continuam no acervo.');
      return;
    }
    setReservation(null);
    setTitle('');
    setAppendCollectionId('');
    setMessage(appendCollectionId
      ? `Arquivos adicionados ${culturalWeeks ? 'ao álbum' : 'à história'}.`
      : culturalWeeks ? 'Álbum publicado.' : 'História publicada.');
    setEditing(false);
  }

  async function remove(file: StoryFile, silent = false) {
    await api(endpoint + '/' + file.id, { method: 'DELETE' });
    setStorage(current => {
      if (!current) return current;
      const occupied = current.occupied ?? current.files.reduce((sum, item) => sum + item.size, 0);
      const reserved = current.reserved ?? current.files.filter(item => item.status !== 'ready').reduce((sum, item) => sum + item.size, 0);
      return {
        ...current,
        files: current.files.filter(item => item.id !== file.id),
        occupied: Math.max(0, occupied - file.size),
        reserved: file.status === 'ready' ? reserved : Math.max(0, reserved - file.size),
      };
    });
    if (reservation?.ids.includes(file.id)) {
      const index = reservation.ids.indexOf(file.id);
      const removedFile = files[index];
      setReservation(current => {
        if (!current) return null;
        const ids = current.ids.filter(id => id !== file.id);
        return ids.length ? { ...current, ids } : null;
      });
      setFiles(current => current.filter(item => item !== removedFile));
    }
    if (!silent) setMessage('Arquivo removido.');
  }

  async function removeSelected(entireStory = false) {
    const selectedFiles = album?.filter(file => entireStory || selectedIds.includes(file.id)) ?? [];
    const collectionLabel = culturalWeeks ? 'álbum' : 'história';
    const subject = entireStory
      ? `${culturalWeeks ? 'o' : 'a'} ${collectionLabel} “${album?.[0].title}” e seus ${selectedFiles.length} arquivos`
      : `${selectedFiles.length} arquivos ${culturalWeeks ? 'deste álbum' : 'desta história'}`;
    if (!selectedFiles.length || !window.confirm(`Excluir permanentemente ${subject} e liberar ${bytes(selectedFiles.reduce((sum, file) => sum + file.size, 0))}?`)) return;
    setBusy(true);
    setError('');
    setMessage('');
    let done = 0;
    let failed = 0;
    const removedIds = new Set<string>();
    setDeletion({ total: selectedFiles.length, done, failed, name: '' });
    try {
      for (const file of selectedFiles) {
        setDeletion({ total: selectedFiles.length, done, failed, name: file.name });
        try {
          await remove(file, true);
          removedIds.add(file.id);
          setSelectedIds(current => current.filter(id => id !== file.id));
        } catch {
          failed++;
        }
        done++;
        setDeletion({ total: selectedFiles.length, done, failed, name: file.name });
      }
      const removedCount = done - failed;
      setMessage(entireStory && !failed
        ? culturalWeeks ? 'Álbum excluído.' : 'História excluída.'
        : failed
          ? `${removedCount} de ${selectedFiles.length} ${selectedFiles.length === 1 ? 'arquivo' : 'arquivos'} ${removedCount === 1 ? 'removido' : 'removidos'}.`
          : `${removedCount} ${removedCount === 1 ? 'arquivo removido' : 'arquivos removidos'}.`);
      if (failed) {
        setSelectedIds(selectedFiles.filter(file => !removedIds.has(file.id)).map(file => file.id));
        setSelecting(true);
        setError(failed === 1
          ? '1 arquivo não foi removido. Ele continua selecionado para você tentar novamente.'
          : `${failed} arquivos não foram removidos. Eles continuam selecionados para você tentar novamente.`);
      } else {
        setSelecting(false);
        setSelectedIds([]);
        if (entireStory) setAlbumId('');
      }
      await refresh();
    } catch (err) {
      report(err);
      await refresh().catch(report);
    } finally {
      setBusy(false);
      setDeletion(null);
    }
  }

  function beginAddingFiles() {
    if (!album?.length) return;
    if (reservation && appendCollectionId !== albumId) {
      setError('Há um envio reservado para outro álbum. Retorne à seleção em andamento e conclua ou remova esses arquivos antes de iniciar outra adição.');
      return;
    }
    if (appendCollectionId !== albumId && (files.length || title.trim())) {
      if (!window.confirm('A seleção em andamento será descartada para adicionar arquivos a este álbum. Deseja continuar?')) return;
      setFiles([]);
      setTitle('');
    }
    setAppendCollectionId(albumId);
    setTitle(album[0].title);
    setCulturalYear(String(album[0].cultural_year ?? new Date().getFullYear()));
    setSelectedIds([]);
    setSelecting(false);
    setError('');
    setMessage('');
    setEditing(true);
  }

  function startReordering() {
    if (!album) return;
    setSelecting(false);
    setSelectedIds([]);
    setOrderDraft(album.map(file => file.id));
    setDraggingId('');
    setDropTargetId('');
    setReordering(true);
    setError('');
    setMessage('');
  }

  function cancelReordering() {
    setReordering(false);
    setOrderDraft([]);
    setDraggingId('');
    setDropTargetId('');
  }

  function reorderDraft(sourceId: string, targetId: string, afterTarget: boolean) {
    setOrderDraft(current => {
      const sourceIndex = current.indexOf(sourceId);
      const targetIndex = current.indexOf(targetId);
      if (sourceIndex < 0 || targetIndex < 0 || sourceId === targetId) return current;
      const next = [...current];
      const [movedId] = next.splice(sourceIndex, 1);
      const insertAt = next.indexOf(targetId) + (afterTarget ? 1 : 0);
      next.splice(insertAt, 0, movedId);
      return next;
    });
  }

  function shiftDraftPosition(id: string, direction: -1 | 1) {
    setOrderDraft(current => {
      const index = current.indexOf(id);
      const destination = index + direction;
      if (index < 0 || destination < 0 || destination >= current.length) return current;
      const next = [...current];
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  }

  function handleDragOver(fileId: string, event: DragEvent<HTMLLIElement>) {
    if (!draggingId || draggingId === fileId || savingOrder) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setDropTargetId(fileId);
  }

  function handleDrop(fileId: string, event: DragEvent<HTMLLIElement>) {
    event.preventDefault();
    const sourceId = event.dataTransfer.getData('text/plain') || draggingId;
    if (sourceId) {
      const bounds = event.currentTarget.getBoundingClientRect();
      reorderDraft(sourceId, fileId, event.clientY > bounds.top + bounds.height / 2);
    }
    setDraggingId('');
    setDropTargetId('');
  }

  async function saveOrder() {
    if (!album || !orderChanged) return;
    setSavingOrder(true);
    setError('');
    setMessage('');
    try {
      await api('/api/admin/story-collections/' + encodeURIComponent(albumId) + '/order', {
        method: 'PATCH',
        body: JSON.stringify({ ids: orderDraft }),
      });
      setStorage(current => {
        if (!current) return current;
        const byId = new Map<string, StoryFile>();
        current.files.forEach(file => byId.set(file.id, file));
        let index = 0;
        return {
          ...current,
          files: current.files.map(file => file.collection === albumId
            ? byId.get(orderDraft[index++]) ?? file
            : file),
        };
      });
      setReordering(false);
      setOrderDraft([]);
      setMessage('Ordem salva e publicada.');
    } catch (err) {
      report(err);
    } finally {
      setSavingOrder(false);
    }
  }

  return <main aria-labelledby="story-manager-title" className="min-h-screen bg-[#171514] text-stone-100">
    <header className="relative isolate overflow-hidden border-b border-white/15 bg-[#520e17]">
      <img src="/images/intro_visita_virtual.jpg" alt="" className="absolute inset-y-0 right-0 -z-10 h-full w-2/3 object-cover object-center opacity-70 [mask-image:linear-gradient(to_right,transparent,black)] sm:w-1/2" />
      <div className="mx-auto max-w-6xl px-5 py-7 sm:px-10 sm:py-10">
    <button disabled={busy || savingOrder} className="mb-8 inline-flex items-center gap-2 text-sm text-white/90 enabled:cursor-pointer enabled:hover:underline disabled:opacity-50" onClick={() => {
      if (orderChanged && !window.confirm('Descartar a nova ordem que ainda não foi salva?')) return;
      onClose();
    }}>
      <ArrowLeft size={16} aria-hidden="true" /> Voltar ao painel
    </button>
    <h1 id="story-manager-title" className="text-4xl leading-tight tracking-tight text-white sm:text-6xl">{pageTitle}</h1>
      </div>
    </header>
    <div className="mx-auto max-w-6xl px-5 py-7 sm:px-10 sm:py-10">
    {!!uploadTotal && <section ref={progressPanel} aria-label="Progresso do envio" className="sticky top-0 z-10 mb-5 space-y-2 rounded-xl border border-red-400/40 bg-neutral-900 p-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong role="status">{cancelling ? 'Cancelando envio…' : 'Enviando arquivos'} · {Math.floor(sent / uploadTotal * 100)}%</strong>
        <button type="button" disabled={cancelling} className="rounded-lg border border-white/30 px-3 py-2 text-sm enabled:cursor-pointer enabled:hover:bg-white/10 disabled:opacity-50" onClick={() => {
          cancelRequested.current = true;
          activeTransfer.current?.abort();
          setCancelling(true);
        }}>Cancelar envio</button>
      </div>
      <progress aria-label="Total enviado" className="block h-2 w-full accent-red-500" max={uploadTotal} value={sent} />
      <p className="break-words text-sm text-neutral-300">{bytes(sent)} de {bytes(uploadTotal)}{currentFile && ' · ' + currentFile}</p>
    </section>}
    {message && <p role="status" className="mb-5 rounded-lg border border-green-400/30 bg-green-950 p-3">{message}</p>}
    {error && <p role="alert" className="mb-5 rounded-lg border border-amber-400/30 bg-amber-950 p-3 text-amber-200">{error}</p>}
    {busy && !uploadTotal && !preparing && !deletion && <p role="status" className="mb-5 flex items-center gap-2 rounded-lg border border-white/15 bg-neutral-900 p-3 text-sm text-stone-200"><LoaderCircle size={16} className="animate-spin" aria-hidden="true"/>Salvando alterações…</p>}
    {savingOrder && <p role="status" className="mb-5 flex items-center gap-2 rounded-lg border border-white/15 bg-neutral-900 p-3 text-sm text-stone-200"><LoaderCircle size={16} className="animate-spin" aria-hidden="true"/>Salvando nova ordem…</p>}
    {preparing && <section role="status" className="sticky top-0 z-20 mb-5 space-y-3 rounded-xl border border-rose-300/40 bg-neutral-900 p-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3"><strong>Otimizando arquivo {preparing.index} de {preparing.total}</strong>
        <button type="button" onClick={() => preparationController.current?.abort()} className="rounded border border-white/30 px-3 py-2 hover:bg-white/10">Cancelar otimização</button></div>
      <p className="break-all text-sm">{preparing.name} · {preparing.percent}%</p>
      <progress aria-label="Progresso da otimização" max={100} value={preparing.percent} className="block w-full accent-rose-400"/>
    </section>}
    <fieldset disabled={busy || savingOrder} aria-busy={storageLoading || busy || savingOrder} className="grid min-w-0 gap-7 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
      {!storage && storageLoading && <p role="status" className="flex items-center gap-2 rounded-lg border border-white/15 bg-neutral-900 p-4 lg:col-span-2"><LoaderCircle size={18} className="animate-spin" aria-hidden="true"/>Carregando álbuns e armazenamento…</p>}
      {storage && storageLoading && <p role="status" className="flex items-center gap-2 text-sm text-stone-300 lg:col-span-2"><LoaderCircle size={16} className="animate-spin" aria-hidden="true"/>Atualizando o acervo…</p>}
      {!storage && storageLoadFailed && <div role="alert" className="rounded-lg border border-amber-400/30 bg-amber-950 p-4 text-amber-200 lg:col-span-2">
        <p>Não foi possível carregar o acervo. Tente novamente.</p>
        <button type="button" disabled={storageLoading} onClick={() => void refresh().catch(report)} className="mt-2 underline underline-offset-4 enabled:hover:text-white disabled:opacity-50">Tentar novamente</button>
      </div>}
      {storage ? <section className="order-last space-y-3 border-t border-stone-600 pt-5 lg:col-start-2 lg:row-start-1">
        <h2 className="text-xl">Armazenamento do acervo</h2>
        <p className="text-sm text-white/60">Espaço compartilhado pelas histórias e eventos da escola.</p>
        <p><strong>{bytes(available)} disponíveis</strong> de {bytes(storage.capacity)}</p>
        <progress aria-label="Espaço ocupado no acervo" className="block h-2 w-full accent-rose-400" value={occupied} max={storage.capacity} />
        <p>{bytes(occupied - reserved)} publicados · {bytes(reserved)} reservados</p>
        <details><summary className="cursor-pointer underline underline-offset-4 transition-colors hover:text-red-300">Ajustar cota</summary>
          <form className="mt-3 space-y-2" onSubmit={event => {
            event.preventDefault();
            void perform(async () => {
              await api(endpoint + '/quota', { method: 'PUT', body: JSON.stringify({ capacity: Math.round(Number(limit) * 1e9) }) });
              setLimit('');
              setMessage('Cota atualizada.');
            });
          }}>
            <label className="block">Nova cota em GB <input required type="number" min="0.001" step="0.001" value={limit}
              onChange={e => setLimit(e.target.value)} className="w-28 rounded bg-neutral-700 p-2" /></label>
            <p className="text-sm">A cota controla os envios deste acervo. O uso do R2 pode gerar cobrança na conta Cloudflare.</p>
            <button className="underline underline-offset-4 transition-colors hover:text-red-300 enabled:cursor-pointer disabled:opacity-50">Salvar cota</button>
          </form>
        </details>
      </section> : null}
      {editing ? <form className="min-w-0 space-y-5 rounded-xl bg-[#292523] p-5 sm:p-8 lg:col-start-1 lg:row-start-1" onSubmit={event => { event.preventDefault(); void perform(prepareMedia); }}>
        <button type="button" onClick={() => setEditing(false)} className="inline-flex items-center gap-2 text-sm text-stone-300 hover:text-white"><ArrowLeft size={16}/> {appendCollectionId ? 'Voltar ao álbum' : 'Acervo'}</button>
        <h2 className="text-3xl">{appendCollectionId ? 'Adicionar arquivos' : culturalWeeks ? 'Novo álbum' : 'Nova história'}</h2>
        {appendCollectionId ? <div className="rounded-lg border border-white/15 bg-neutral-900 p-4">
          <p className="text-sm text-stone-300">Os arquivos serão adicionados {culturalWeeks ? 'ao álbum' : 'à história'}:</p>
          <p className="mt-1 font-semibold">{appendCollection?.[0]?.title ?? title}</p>
          {culturalWeeks && <p className="mt-1 text-sm text-stone-300">Ano {appendCollection?.[0]?.cultural_year ?? culturalYear}</p>}
        </div> : <>
          {culturalWeeks && <label className="block">Ano do evento
            <input type="number" required min={1900} max={2100} step={1} disabled={!!reservation} value={culturalYear} onChange={event => setCulturalYear(event.target.value)}
              className="mt-2 block w-full rounded-lg border border-white/25 bg-neutral-950 p-3"/>
          </label>}
          <label className="block">{culturalWeeks ? 'Título do álbum' : 'Título da história'} <input required disabled={!!reservation} maxLength={180} value={title} onChange={e => setTitle(e.target.value)}
            placeholder={culturalWeeks ? 'Ex.: Formatura, oficina ou semana cultural' : 'Ex.: Memórias de Maria'} className="mt-2 block w-full rounded-lg border border-white/25 bg-neutral-950 p-3" /></label>
        </>}
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-stone-500 bg-[#211e1c] px-4 py-6 text-center transition-colors focus-within:ring-2 focus-within:ring-rose-300 hover:border-rose-300">
          <Upload size={24} className="text-rose-200"/>
          <span className="font-semibold">Escolher fotos, vídeos e áudios</span>
          <span className="text-sm text-stone-300">Você pode escolher vários arquivos de uma vez.</span>
          <input type="file" multiple disabled={!!reservation} accept={mediaAccept} className="sr-only"
            onChange={e => { const added = Array.from(e.target.files || []).map(normalizeMedia); setFiles(current => [...current, ...added]); e.target.value = ''; }} />
        </label>
        {!!files.length && <ul aria-label="Arquivos selecionados" className="grid max-h-[52svh] grid-cols-2 gap-4 overflow-y-auto p-1 sm:grid-cols-3">
          {files.map((file, index) => <MediaTile key={file.name + file.lastModified + index} file={file} size={bytes(file.size)}
            onOpen={() => setPreview({ files, index })} onRemove={reservation ? undefined : () => setFiles(current => current.filter((_, i) => i !== index))}>
              <RecordMetadataEditor disabled={!!reservation} value={metadata.current.get(originals.current.get(file) ?? file) ?? { name: file.name, author: null, recorded_on: null }}
                onChange={value => metadata.current.set(originals.current.get(file) ?? file, value)}/>
            </MediaTile>)}
        </ul>}
        {!!files.length && !uploadTotal && <p className="rounded-lg bg-neutral-800 p-3">{files.length} {files.length === 1 ? 'arquivo selecionado' : 'arquivos selecionados'} · {bytes(selected)}{storage && !exceeds && ' · Após o envio, ' + bytes(reservation ? available : available - selected) + ' disponíveis.'}</p>}
        {!!toPrepare.length && <p className="text-sm text-stone-300">Ao enviar, fotos JPEG e PNG e vídeos serão otimizados automaticamente neste dispositivo. As fotos podem ser salvas como PNG ou JPEG, mantendo a resolução e a transparência. Mantenha esta aba aberta até concluir.</p>}
        {storage && exceeds && !uploadTotal && <p role="alert" className="text-amber-300">A seleção excede o saldo em {bytes(selected - available)}. Retire arquivos ou ajuste a cota.</p>}
        {invalid && <p role="alert">Retire arquivos vazios ou incompatíveis. Aceitamos imagens JPEG, PNG, WebP, GIF, AVIF, BMP, TIFF, HEIC e HEIF; vídeos MP4, M4V, MOV, WebM e MKV; áudios MP3, M4A, WAV, OGG, Opus, AAC, FLAC e WebM.</p>}
        <button disabled={!storage || !files.length || (!appendCollectionId && !title.trim()) || (appendCollectionId && !appendCollection) || invalid || (exceeds && !toPrepare.length)}
          className="rounded bg-[#8B0000] px-5 py-2 font-semibold transition-colors enabled:cursor-pointer enabled:hover:bg-[#a30000] disabled:opacity-50">
          {reservation ? 'Continuar envio' : appendCollectionId ? `Enviar para ${culturalWeeks ? 'o álbum' : 'a história'}` : 'Enviar'}
        </button>
      </form> : <section className="min-w-0 lg:col-start-1 lg:row-start-1">
        {album ? <>
          <button className="mb-4 inline-flex items-center gap-2 text-sm text-stone-300 hover:text-white" onClick={() => {
            if (orderChanged && !window.confirm('Descartar a nova ordem que ainda não foi salva?')) return;
            cancelReordering();
            setAlbumId('');
            setSelecting(false);
            setSelectedIds([]);
          }}><ArrowLeft size={16}/> {culturalWeeks ? 'Todos os álbuns' : 'Todas as histórias'}</button>
          <h2 className="mb-5 break-words text-3xl">{album[0].title}</h2>{culturalWeeks && <p className="mb-4 text-white/60">Ano {album[0].cultural_year}</p>}
          {renaming ? <form className="mb-5 space-y-3 rounded-lg border border-white/15 bg-neutral-900 p-4" onSubmit={event => {
            event.preventDefault();
            void perform(async () => {
              await api('/api/admin/story-collections/' + albumId, { method: 'PATCH', body: JSON.stringify({ title: newTitle.trim() }) });
              setRenaming(false);
              setMessage('Título atualizado.');
            });
          }}>
            <label className="block text-sm">{culturalWeeks ? 'Título do álbum' : 'Título da história'}
              <input autoFocus required maxLength={180} value={newTitle} onChange={event => setNewTitle(event.target.value)}
                className="mt-2 block w-full rounded border border-white/25 bg-neutral-950 p-3"/>
            </label>
            <div className="flex gap-3">
              <button disabled={!newTitle.trim()} className="rounded bg-[#8B0000] px-4 py-2 enabled:hover:bg-[#a30000] disabled:opacity-40">Salvar título</button>
              <button type="button" onClick={() => setRenaming(false)} className="rounded border border-white/25 px-4 py-2 hover:bg-white/10">Cancelar</button>
            </div>
          </form> : !selecting && !reordering && <div className="mb-5 flex flex-wrap gap-3">
            <button type="button" onClick={beginAddingFiles}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#a52a37] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bd3543]">
              <Upload size={16}/>{appendCollectionId === albumId && (files.length || reservation) ? 'Continuar adição' : 'Adicionar arquivos'}
            </button>
            <button type="button" onClick={startReordering}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-rose-200/50 px-4 py-2.5 text-sm font-semibold text-rose-100 hover:bg-rose-950">
              <GripVertical size={16}/>Reordenar arquivos
            </button>
            <button type="button" onClick={() => { setNewTitle(album[0].title); setRenaming(true); }}
              className="cursor-pointer rounded border border-white/25 px-4 py-2 text-sm hover:bg-white/10">Editar título</button>
            <button type="button" onClick={() => void removeSelected(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded border border-red-300/50 px-4 py-2 text-sm text-red-200 hover:bg-red-950"><Trash2 size={16}/> Excluir {culturalWeeks ? 'álbum' : 'história'}</button>
          </div>}
          <div className="sticky top-0 z-10 mb-5 rounded-xl border border-white/15 bg-neutral-900 p-4 shadow-lg">
            {deletion ? <div role="status" aria-live="polite" className="space-y-2">
              <div className="flex items-center justify-between gap-3"><strong>Excluindo arquivos</strong><span>{deletion.done} de {deletion.total}</span></div>
              <progress aria-label="Progresso da exclusão" value={deletion.done} max={deletion.total} className="block h-2 w-full accent-rose-400"/>
              <p className="truncate text-sm text-stone-300">{deletion.name}</p>
              {!!deletion.failed && <p className="text-sm text-amber-200">{deletion.failed} falhas. Você poderá tentar novamente.</p>}
            </div> : selecting ? <section aria-label="Seleção para exclusão" className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Selecionar arquivos para excluir</h3>
                  <p aria-live="polite" className="mt-1 text-sm text-stone-300">
                    {selectedAlbumFiles.length
                      ? `${selectedAlbumFiles.length} ${selectedAlbumFiles.length === 1 ? 'arquivo selecionado' : 'arquivos selecionados'} · ${bytes(selectedAlbumFiles.reduce((sum, file) => sum + file.size, 0))}`
                      : 'Nenhum item selecionado. Marque as caixas dos arquivos que deseja excluir.'}
                  </p>
                </div>
                <button type="button" className="cursor-pointer text-sm text-stone-300 underline underline-offset-4 hover:text-white"
                  onClick={() => { setSelecting(false); setSelectedIds([]); }}>Cancelar seleção</button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <button type="button" className="cursor-pointer text-sm underline underline-offset-4 hover:text-rose-200"
                  onClick={() => setSelectedIds(allAlbumFilesSelected ? [] : album.map(file => file.id))}>
                  {allAlbumFilesSelected ? 'Desmarcar todos' : 'Selecionar todos'}
                </button>
                <button type="button" disabled={!selectedAlbumFiles.length} onClick={() => void removeSelected()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#a52a37] px-4 py-2.5 text-sm font-semibold enabled:cursor-pointer enabled:hover:bg-[#bd3543] disabled:cursor-not-allowed disabled:opacity-40">
                  <Trash2 size={16}/> Excluir selecionados{selectedAlbumFiles.length ? ` (${selectedAlbumFiles.length})` : ''}
                </button>
              </div>
            </section> : reordering ? <section aria-label="Reordenar arquivos" className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Reordenar arquivos</h3>
                  <p aria-live="polite" className="mt-1 text-sm text-stone-300">
                    {orderChanged ? 'A ordem foi alterada. Salve para publicar na galeria.' : 'Arraste pela alça ou use Subir e Descer. A ordem exibida já é a prévia.'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" disabled={savingOrder} onClick={cancelReordering}
                    className="rounded border border-white/25 px-3 py-2 text-sm enabled:cursor-pointer enabled:hover:bg-white/10 disabled:opacity-50">Cancelar</button>
                  <button type="button" disabled={!orderChanged || savingOrder} onClick={() => void saveOrder()}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#a52a37] px-4 py-2 text-sm font-semibold enabled:cursor-pointer enabled:hover:bg-[#bd3543] disabled:cursor-not-allowed disabled:opacity-50">
                    {savingOrder && <LoaderCircle size={16} className="animate-spin" aria-hidden="true"/>}Salvar ordem
                  </button>
                </div>
              </div>
            </section> : <button type="button" className="cursor-pointer rounded-lg border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
              onClick={() => setSelecting(true)}>Selecionar arquivos para excluir</button>}
          </div>
          <ul aria-label={reordering ? 'Arquivos na ordem proposta' : 'Arquivos do álbum'} className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
            {orderedAlbum?.map((file, index) => <MediaTile key={file.id} file={file} size={bytes(file.size)} selected={selectedIds.includes(file.id)} dragging={draggingId === file.id} dropTarget={dropTargetId === file.id}
              onDragOver={reordering ? event => handleDragOver(file.id, event) : undefined}
              onDrop={reordering ? event => handleDrop(file.id, event) : undefined}
              onSelect={selecting ? checked => setSelectedIds(current => checked ? [...current, file.id] : current.filter(id => id !== file.id)) : undefined} onOpen={() => {
              const published = album.filter(item => item.status === 'ready');
              setPreview({ files: published, index: published.indexOf(file) });
            }} onRemove={selecting || reordering ? undefined : () => {
              if (window.confirm('Remover ' + file.name + ' do acervo e liberar o espaço?')) void perform(() => remove(file));
            }}>
              {reordering && <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-rose-100">Posição {index + 1} de {orderedAlbum.length}</span>
                  <button type="button" draggable={!savingOrder}
                    onDragStart={event => {
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', file.id);
                      setDraggingId(file.id);
                    }}
                    onDragEnd={() => { setDraggingId(''); setDropTargetId(''); }}
                    className="inline-flex cursor-grab items-center gap-1 rounded border border-white/25 px-2 py-1 text-sm hover:bg-white/10 active:cursor-grabbing">
                    <GripVertical size={15} aria-hidden="true"/>Arraste para mover
                  </button>
                </div>
                <div className="flex gap-2">
                  <button type="button" disabled={index === 0} aria-label={'Mover ' + file.name + ' para cima'}
                    onClick={() => shiftDraftPosition(file.id, -1)} className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-1 text-sm enabled:cursor-pointer enabled:hover:bg-white/10 disabled:opacity-40">
                    <ArrowUp size={15}/> Subir
                  </button>
                  <button type="button" disabled={index === orderedAlbum.length - 1} aria-label={'Mover ' + file.name + ' para baixo'}
                    onClick={() => shiftDraftPosition(file.id, 1)} className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-1 text-sm enabled:cursor-pointer enabled:hover:bg-white/10 disabled:opacity-40">
                    <ArrowDown size={15}/> Descer
                  </button>
                </div>
              </div>}
              {!selecting && !reordering && <>
                <RecordMetadataEditor key={file.id + file.name + file.author + file.recorded_on}
                  value={{ name: file.name, author: file.author ?? null, recorded_on: file.recorded_on ?? null }} onSave={async value => {
                    await api(endpoint + '/' + file.id, { method: 'PATCH', body: JSON.stringify(value) });
                    await refresh();
                  }}/>
              </>}
            </MediaTile>)}
          </ul>
        </> : <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl">{culturalWeeks ? 'Acervo de eventos da escola' : 'Acervo'}</h2>
            <button disabled={!storage} onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#a52a37] px-4 py-2.5 font-semibold text-white enabled:cursor-pointer enabled:hover:bg-[#bd3543] disabled:opacity-50"><Plus size={18}/>{files.length || title ? appendCollectionId ? 'Continuar adição' : culturalWeeks ? 'Continuar álbum' : 'Continuar história' : (culturalWeeks ? 'Novo álbum' : 'Nova história')}</button>
          </div>
          {storage && !collections.size && <div className="rounded-xl border border-dashed border-stone-600 px-5 py-12 text-center">
            <BookOpen aria-hidden="true" className="mx-auto mb-4 text-rose-300" size={32}/>
            <h3 className="text-2xl">{culturalWeeks ? 'Seu primeiro álbum' : 'Sua primeira história'}</h3><p className="mt-2 text-stone-300">{culturalWeeks ? 'Escolha “Novo álbum” para cadastrar o ano e seus registros.' : 'Escolha “Nova história” para reunir fotos, vídeos e áudios.'}</p>
          </div>}
          <div className="grid gap-5 sm:grid-cols-2">
            {Array.from(collections, ([id, group]) => {
              const cover = group.find(file => file.status === 'ready' && file.type.startsWith('image/'));
              return <button key={id} onClick={() => { setAlbumId(id); setSelectedIds([]); setSelecting(false); setRenaming(false); }} className="group min-w-0 cursor-pointer overflow-hidden rounded-lg border border-white/15 bg-[#262321] text-left transition-colors hover:border-rose-300">
                <span className="grid aspect-[16/10] place-items-center overflow-hidden bg-[#48242a]">
                  {cover ? <img loading="lazy" decoding="async" alt="" src={galleryImageUrl(cover)} onError={event => {
                    if (event.currentTarget.src.endsWith('?preview=1')) event.currentTarget.src = '/api/stories/' + cover.id + '/media';
                  }} className="size-full object-cover transition-transform motion-safe:group-hover:scale-[1.03]"/> : <BookOpen size={36}/>}
                </span>
                <span className="block p-4"><span className="font-display block break-words text-2xl leading-tight">{group[0].title}</span>
                <span className="mt-2 block text-sm text-stone-300">{culturalWeeks && <span className="mr-2">{group[0].cultural_year} ·</span>}{group.length} {group.length === 1 ? 'arquivo' : 'arquivos'} · {bytes(group.reduce((sum,file) => sum + file.size, 0))}</span></span>
              </button>;
            })}
          </div>
        </>}
      </section>}
    </fieldset>
    {preview && <MediaPreview files={preview.files} initialIndex={preview.index} onClose={() => setPreview(null)} />}
    </div>
  </main>;
}

