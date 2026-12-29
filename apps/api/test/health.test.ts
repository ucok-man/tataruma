import { once } from "node:events";
import { connect, createServer, type AddressInfo, type Socket } from "node:net";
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

test("pengecekan siap gagal selama database diam saja, lalu pulih sendiri", async ({ database }) => {
  await using network = await createUnreliableNetwork(database.url);
  const app = buildApp({ databaseUrl: network.databaseUrl, dbPoolMax: 5 });

  try {
    network.silent = true;
    const whileSilent = await app.inject({ url: "/health/ready" });
    const live = await app.inject({ url: "/health/live" });
    network.silent = false;
    const afterRecovery = await app.inject({ url: "/health/ready" });

    expect(whileSilent.statusCode).toBe(503);
    expect(live.statusCode).toBe(200);
    expect(afterRecovery.statusCode).toBe(200);
  } finally {
    network.disconnectAll();
    await app.close();
  }
});

/** Perantara ke database asli. Saat `silent`, koneksi baru diterima tetapi tidak pernah dijawab. */
async function createUnreliableNetwork(databaseUrl: string) {
  const target = new URL(databaseUrl);
  const sockets: Socket[] = [];
  const track = (socket: Socket) => {
    sockets.push(socket);
    return socket.on("error", () => socket.destroy());
  };
  const network = {
    silent: false,
    databaseUrl: "",
    disconnectAll: () => sockets.forEach((socket) => socket.destroy()),
    async [Symbol.asyncDispose]() {
      network.disconnectAll();
      server.close();
      await once(server, "close");
    },
  };
  const server = createServer((client) => {
    track(client);
    if (network.silent) return;
    const upstream = track(connect(Number(target.port), target.hostname));
    client.pipe(upstream).pipe(client);
  }).listen(0, "127.0.0.1");
  await once(server, "listening");

  const url = new URL(databaseUrl);
  url.hostname = "127.0.0.1";
  url.port = String((server.address() as AddressInfo).port);
  network.databaseUrl = url.href;
  return network;
}
