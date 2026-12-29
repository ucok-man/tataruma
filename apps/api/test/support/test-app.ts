import { randomUUID } from "node:crypto";
import pg from "pg";
import { test as base, inject } from "vitest";
import { buildApp, type App } from "../../src/app.ts";

export interface TestDatabase {
  url: string;
  /** Menghapus database dan memutus semua koneksinya, seperti saat database mati. */
  destroy(): Promise<void>;
}

/**
 * `test` untuk HTTP API. Setiap test mendapat database baru hasil salinan
 * database yang sudah dimigrasi, jadi data antar test tidak saling memengaruhi.
 *
 *   test("...", async ({ app }) => {
 *     const response = await app.inject({ url: "/health/ready" });
 *   });
 */
export const test = base.extend<{ database: TestDatabase; app: App }>({
  database: async ({}, use) => {
    const database = await createTestDatabase();
    await use(database);
    await database.destroy();
  },
  app: async ({ database }, use) => {
    const app = buildApp({ databaseUrl: database.url, dbPoolMax: 5 });
    await use(app);
    await app.close();
  },
});

async function createTestDatabase(): Promise<TestDatabase> {
  const templateUrl = new URL(inject("templateDatabaseUrl"));
  const template = templateUrl.pathname.slice(1);
  const name = `test_${randomUUID().replaceAll("-", "")}`;

  await runAsAdmin(`CREATE DATABASE ${name} TEMPLATE ${template}`);
  const url = new URL(templateUrl);
  url.pathname = `/${name}`;
  return {
    url: url.href,
    destroy: () => runAsAdmin(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`),
  };
}

/** Lewat database `postgres`, karena database cetakan tidak bisa disalin selama ada yang terhubung. */
async function runAsAdmin(sql: string): Promise<void> {
  const url = new URL(inject("templateDatabaseUrl"));
  url.pathname = "/postgres";
  await runSql(url.href, sql);
}

/** Menjalankan satu perintah SQL lewat koneksi sekali pakai. */
export async function runSql(databaseUrl: string, sql: string) {
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    return (await client.query<Record<string, unknown>>(sql)).rows;
  } finally {
    await client.end();
  }
}
