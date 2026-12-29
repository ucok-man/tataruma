import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  interface ProvidedContext {
    /** Alamat database yang sudah dimigrasi. Dipakai sebagai cetakan, jangan diisi data. */
    templateDatabaseUrl: string;
  }
}

/** Satu PostgreSQL asli untuk seluruh test, dimigrasi dengan perintah yang sama seperti di Compose. */
export default async function setup(project: TestProject) {
  const container = await new PostgreSqlContainer("postgres:18-alpine")
    .withDatabase("tataruma_template")
    .withTmpFs({ "/var/lib/postgresql": "rw" })
    .start();

  const templateDatabaseUrl = container.getConnectionUri();
  await promisify(execFile)("npm", ["run", "migrate"], {
    cwd: fileURLToPath(new URL("../../../../db", import.meta.url)),
    env: { ...process.env, DATABASE_URL: templateDatabaseUrl },
  });
  project.provide("templateDatabaseUrl", templateDatabaseUrl);

  return async () => {
    await container.stop();
  };
}
