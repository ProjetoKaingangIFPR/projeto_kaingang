import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import app from "./index";
import type { Env } from "./env";

function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  for (const file of [
    "0001_virtual_tour.sql",
    "0002_admin_accounts.sql",
    "0003_home_pages.sql",
  ]) {
    sqlite.exec(
      readFileSync(new URL(`../migrations/${file}`, import.meta.url), "utf8"),
    );
  }
  function prepare(sql: string) {
    let values: (string | number | null)[] = [];
    return {
      bind(...args: (string | number | null)[]) {
        values = args;
        return this;
      },
      async first() {
        return sqlite.prepare(sql).get(...values) ?? null;
      },
      async run() {
        const result = sqlite.prepare(sql).run(...values);
        return {
          success: true,
          results: [],
          meta: { changes: Number(result.changes) },
        };
      },
    };
  }
  const db = {
    prepare,
    async batch(statements: ReturnType<typeof prepare>[]) {
      sqlite.exec("BEGIN");
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as D1Database;
  return { db, sqlite };
}

const sampleHome = {
  root: {
    props: {
      title: "Memórias Vivas",
      heroTitle: "ESCOLA KAINGANG",
      heroSlides: [{ src: "/images/amostra.jpeg", alt: "Amostra" }],
      showHeroBars: true,
      showHeroCircles: true,
    },
  },
  content: [
    {
      type: "NatureSection",
      props: {
        id: "nature-1",
        title: "Natureza",
        paragraph: "Texto da natureza",
        backgroundImage: "/images/floresta-bg.png",
        sideImage: "/images/mulher-planta.jpeg",
        sideImageAlt: "Foto",
        showButtons: true,
        primaryButtonLabel: "Explorar",
        primaryButtonNavId: "visitas",
        secondaryButtonLabel: "Histórias",
        secondaryButtonNavId: "historias",
      },
    },
    {
      type: "CustomContentSection",
      props: {
        id: "custom-1",
        anchorId: "aviso-comunidade",
        title: "Aviso",
        paragraph: "Texto do aviso",
        image: "",
        imageAlt: "",
        imagePosition: "none",
        theme: "red",
      },
    },
  ],
};

test("Home exige autenticação para salvar, rejeita Base64 e publica no D1", async () => {
  const { db, sqlite } = database();
  const env = {
    DB: db,
    ADMIN_USERNAME: "admin",
    ADMIN_PASSWORD: "test-password",
  } as Env;
  try {
    const empty = await app.fetch(
      new Request("https://example.com/api/home"),
      env,
    );
    assert.equal(empty.status, 200);
    assert.deepEqual(await empty.json(), { data: null });

    const unauth = await app.fetch(
      new Request("https://example.com/api/admin/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sampleHome),
      }),
      env,
    );
    assert.equal(unauth.status, 401);

    const login = await app.fetch(
      new Request("https://example.com/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "test-password" }),
      }),
      env,
    );
    const cookie = login.headers.get("Set-Cookie")!.split(";")[0];

    const badHome = structuredClone(sampleHome);
    badHome.root.props.heroSlides[0].src = "data:image/png;base64,AAAA";
    const invalid = await app.fetch(
      new Request("https://example.com/api/admin/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify(badHome),
      }),
      env,
    );
    assert.equal(invalid.status, 400);

    const saved = await app.fetch(
      new Request("https://example.com/api/admin/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify(sampleHome),
      }),
      env,
    );
    assert.equal(saved.status, 200);

    const published = await app.fetch(
      new Request("https://example.com/api/home"),
      env,
    );
    assert.equal(published.status, 200);
    assert.deepEqual(await published.json(), { data: sampleHome });
  } finally {
    sqlite.close();
  }
});
