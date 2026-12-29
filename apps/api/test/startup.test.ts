import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const serverPath = fileURLToPath(new URL("../src/server.ts", import.meta.url));

const validEnv = {
  DATABASE_URL: "postgres://app:rahasia-sekali@127.0.0.1:5432/tataruma",
  DB_POOL_MAX: "20",
  HOST: "127.0.0.1",
  PORT: "3000",
};

/** Menyalakan app sebagai proses sungguhan dan menunggu sampai proses itu berhenti sendiri. */
async function startUntilExit(env: Record<string, string>) {
  const child = spawn(process.execPath, [serverPath], { env, timeout: 10_000 });
  let output = "";
  child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (output += chunk.toString()));
  const [exitCode] = (await once(child, "close")) as [number | null];
  return { exitCode, output };
}

test("menolak menyala dan menyebut semua konfigurasi yang belum diisi", async () => {
  const { exitCode, output } = await startUntilExit({});

  expect(exitCode).toBe(1);
  for (const name of Object.keys(validEnv)) expect(output).toContain(name);
});

test.each([
  { name: "DB_POOL_MAX", value: "banyak" },
  { name: "DB_POOL_MAX", value: "0" },
  { name: "DB_POOL_MAX", value: "2.5" },
  { name: "PORT", value: "70000" },
  { name: "HOST", value: "" },
  { name: "DATABASE_URL", value: "" },
])("menolak menyala saat $name bernilai '$value'", async ({ name, value }) => {
  const { exitCode, output } = await startUntilExit({ ...validEnv, [name]: value });

  expect(exitCode).toBe(1);
  expect(output).toContain(name);
  for (const other of Object.keys(validEnv).filter((key) => key !== name)) {
    expect(output).not.toContain(other);
  }
});

test.each([
  { reason: "bukan URL", url: "rahasia-sekali" },
  { reason: "protokolnya salah", url: "mysql://app:rahasia-sekali@127.0.0.1/tataruma" },
  { reason: "nama databasenya kosong", url: "postgres://app:rahasia-sekali@127.0.0.1/" },
  { reason: "passwordnya tidak di-encode", url: "postgres://app:rahasia-sekali%@127.0.0.1/tataruma" },
  { reason: "portnya salah", url: "postgres://app:rahasia-sekali@127.0.0.1:abc/tataruma" },
])("tidak mencetak secret saat DATABASE_URL $reason", async ({ url }) => {
  const { exitCode, output } = await startUntilExit({ ...validEnv, DATABASE_URL: url });

  expect(exitCode).toBe(1);
  expect(output).toContain("DATABASE_URL");
  expect(output).not.toContain("rahasia-sekali");
});
