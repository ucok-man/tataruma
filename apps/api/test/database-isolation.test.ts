import { expect } from "vitest";
import { runSql, test } from "./support/test-app.ts";

// Dijalankan dua kali: kalau database dipakai bersama, CREATE TABLE yang kedua akan gagal.
test.for([1, 2])("perubahan data dari test lain tidak terlihat (putaran %i)", async (_, { database }) => {
  await runSql(database.url, "CREATE TABLE leftover (id integer)");

  expect(await runSql(database.url, "SELECT * FROM leftover")).toEqual([]);
});

test("database test sudah melewati langkah migrasi", async ({ database }) => {
  const rows = await runSql(database.url, "SELECT to_regclass('public.pgmigrations') IS NOT NULL AS migrated");

  expect(rows).toEqual([{ migrated: true }]);
});
