import pg from "pg";
import { expect } from "vitest";
import { test, type TestDatabase } from "./support/test-app.ts";

async function query(database: TestDatabase, sql: string) {
  const client = new pg.Client({ connectionString: database.url });
  await client.connect();
  try {
    return (await client.query<Record<string, unknown>>(sql)).rows;
  } finally {
    await client.end();
  }
}

// Dijalankan dua kali: kalau database dipakai bersama, CREATE TABLE yang kedua akan gagal.
test.for([1, 2])("perubahan data dari test lain tidak terlihat (putaran %i)", async (_, { database }) => {
  await query(database, "CREATE TABLE leftover (id integer)");

  expect(await query(database, "SELECT * FROM leftover")).toEqual([]);
});

test("database test sudah melewati langkah migrasi", async ({ database }) => {
  const rows = await query(database, "SELECT to_regclass('public.pgmigrations') IS NOT NULL AS migrated");

  expect(rows).toEqual([{ migrated: true }]);
});
