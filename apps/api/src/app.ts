import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import Fastify from "fastify";
import { Type } from "typebox";
import { createPool, createReadinessPool } from "./database.ts";

export interface AppOptions {
  databaseUrl: string;
  dbPoolMax: number;
  logger?: boolean;
}

export type App = ReturnType<typeof buildApp>;

/** Merakit app tanpa membuka port, supaya test bisa memanggil HTTP API langsung. */
export function buildApp({ databaseUrl, dbPoolMax, logger = false }: AppOptions) {
  const app = Fastify({ logger }).withTypeProvider<TypeBoxTypeProvider>();

  const pool = createPool({ databaseUrl, dbPoolMax });
  const readinessPool = createReadinessPool(databaseUrl);
  for (const each of [pool, readinessPool]) {
    // Tanpa ini, koneksi menganggur yang diputus database akan mematikan seluruh proses.
    each.on("error", (error) => app.log.error({ err: error }, "Koneksi database terputus"));
    app.addHook("onClose", () => each.end());
  }

  app.get(
    "/health/live",
    { schema: { response: { 200: Type.Object({ status: Type.Literal("ok") }) } } },
    () => ({ status: "ok" as const }),
  );

  app.get(
    "/health/ready",
    {
      schema: {
        response: {
          200: Type.Object({ status: Type.Literal("ready") }),
          503: Type.Object({ status: Type.Literal("not_ready") }),
        },
      },
    },
    async (request, reply) => {
      try {
        await readinessPool.query("SELECT 1");
        return { status: "ready" as const };
      } catch (error) {
        request.log.warn({ err: error }, "App belum siap: database tidak bisa dipakai");
        return reply.code(503).send({ status: "not_ready" });
      }
    },
  );

  return app;
}
