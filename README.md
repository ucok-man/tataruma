# Tataruma

Toko online untuk perlengkapan rumah, di-scale bertahap mengikuti buku *Architecting at Scale*. Rencananya ada di [docs/roadmap.md](docs/roadmap.md), arti istilahnya di [GLOSSARY.md](GLOSSARY.md).

## Menyalakan

Perlu Docker dan Node.js 24.

```sh
cp .env.example .env   # sekali saja, lalu ganti passwordnya
npm run up
```

| Alamat | Isi |
|---|---|
| <http://localhost:8080> | Web |
| <http://localhost:3000/health/live> | Cek hidup: proses app berjalan |
| <http://localhost:3000/health/ready> | Cek siap: database juga bisa dipakai |

Urutan menyalanya: PostgreSQL, migrasi, API, lalu web. Batas CPU, RAM, dan jumlah koneksi pool diatur di [infra/compose.yaml](infra/compose.yaml).

| Perintah | Fungsi |
|---|---|
| `npm run up` | Membangun dan menyalakan semuanya |
| `npm run logs` | Melihat log |
| `npm run down` | Mematikan. Data tetap ada |
| `npm run reset` | **Menghapus semua data**, lalu membuat ulang database dari nol |

Password database hanya dipakai saat database pertama kali dibuat. Kalau `POSTGRES_PASSWORD` diganti setelah itu, jalankan `npm run reset`.

## Memeriksa kode

```sh
npm ci
npm run check
```

`npm run check` menjalankan `lint`, `typecheck`, `test`, dan `build`, sama seperti di CI. Docker harus menyala, karena test memakai PostgreSQL asli yang dibuat dan dihapus otomatis. Database lokal tidak tersentuh.

## Menulis test HTTP API

Pakai `test` dari `apps/api/test/support/test-app.ts`. Setiap test mendapat app dan database baru yang sudah dimigrasi, jadi tidak perlu membersihkan data.

```ts
import { expect } from "vitest";
import { test } from "./support/test-app.ts";

test("app siap", async ({ app }) => {
  const response = await app.inject({ url: "/health/ready" });
  expect(response.statusCode).toBe(200);
});
```

## Menambah migrasi

```sh
npm run migrate:create --workspace db -- nama-migrasi
```

File SQL-nya muncul di `db/migrations/` dan dijalankan oleh `npm run up` sebelum API menyala.
