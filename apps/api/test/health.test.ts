import { once } from "node:events";
import { createServer, type AddressInfo, type Socket } from "node:net";
import { expect } from "vitest";
import { buildApp } from "../src/app.ts";
import { test } from "./support/test-app.ts";

test("app hidup dan siap saat database menyala", async ({ app }) => {
  const live = await app.inject({ url: "/health/live" });
  const ready = await app.inject({ url: "/health/ready" });

  expect(live.statusCode).toBe(200);
  expect(live.json()).toEqual({ status: "ok" });
  expect(ready.statusCode).toBe(200);
  expect(ready.json()).toEqual({ status: "ready" });
});

test("app tetap hidup tetapi tidak siap saat database mati di tengah jalan", async ({ app, database }) => {
  expect((await app.inject({ url: "/health/ready" })).statusCode).toBe(200);

  await database.destroy();

  const ready = await app.inject({ url: "/health/ready" });
  const live = await app.inject({ url: "/health/live" });
  expect(ready.statusCode).toBe(503);
  expect(ready.json()).toEqual({ status: "not_ready" });
  expect(live.statusCode).toBe(200);
});

test("pengecekan siap tetap menjawab saat database menerima koneksi tetapi diam saja", async () => {
  const sockets: Socket[] = [];
  const silentDatabase = createServer((socket) => sockets.push(socket)).listen(0, "127.0.0.1");
  await once(silentDatabase, "listening");
  const { port } = silentDatabase.address() as AddressInfo;
  const app = buildApp({ databaseUrl: `postgres://app:x@127.0.0.1:${port}/toko`, dbPoolMax: 5 });

  try {
    const [first, second] = await Promise.all([
      app.inject({ url: "/health/ready" }),
      app.inject({ url: "/health/ready" }),
    ]);
    const live = await app.inject({ url: "/health/live" });

    expect(first.statusCode).toBe(503);
    expect(second.statusCode).toBe(503);
    expect(live.statusCode).toBe(200);
    // Pengecekan yang datang bersamaan tidak boleh ikut menghabiskan pool.
    expect(sockets).toHaveLength(1);
  } finally {
    for (const socket of sockets) socket.destroy();
    silentDatabase.close();
    await app.close();
  }
});
