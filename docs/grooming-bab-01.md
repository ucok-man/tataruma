# Grooming Bab 1: Monolith dan Titik Jenuh

Status: cakupan disepakati, belum ada kode.

Materi buku: `docs/chapters/004-1-the-scalability-mindset-when-and-why-to-scale.md`

Peta semua bab: [roadmap.md](roadmap.md). Arti istilah: [GLOSSARY.md](../GLOSSARY.md).

## Tujuan

Membangun toko online yang utuh, menemukan titik jenuhnya, lalu "membeli waktu" dengan memperbesar **server database**.

Yang diperbesar bukan server app. Kalau app ditambah, database yang sudah penuh malah makin diserbu.

## Tentang proyek

- **Nama:** Tataruma, toko online satu brand untuk perlengkapan rumah. Bukan marketplace.
- **Sifat:** aplikasi sungguhan. Yang ditiru hanya lingkungannya: jumlah pengguna, gangguan, dan biaya cloud.
- **Bentuk state:** satu repo dengan git tag per state, yaitu `bab-01-rusak` dan `bab-01-beres`.
- **Target angka:** pola masalahnya sama dengan buku, bukan angka persisnya.

Kondisi awal di buku (ShopFlow stage 1), sebagai pembanding:

| Metrik | Nilai |
|---|---|
| Ketersediaan | 99,0% |
| Order | 5.000/hari |
| Koneksi database | 450 dari 500 |
| Latensi p99 | 3,2 detik |
| Biaya cloud | $500/bulan |

Rumus titik jenuh: **jumlah koneksi ÷ lama query**. Di buku, 500 ÷ 3 detik = sekitar 166 request/detik. Dengan pool 20 dan query 3 detik, batasnya sekitar 7 request/detik.

## Stack

| Bagian | Pilihan |
|---|---|
| Backend | Node.js 24 + Fastify + TypeScript |
| Validasi input | TypeBox |
| Akses database | `pg`, SQL ditulis langsung |
| Migrasi database | `node-pg-migrate` |
| Database | PostgreSQL |
| Frontend | React + Vite + TypeScript |
| Pembayaran | Midtrans sandbox, plus gateway tiruan untuk uji beban |
| Test | Vitest |
| Uji beban | k6 |
| Monitoring | Prometheus + Grafana |
| Infrastruktur | Docker Compose |

## Struktur folder

```
tataruma/
  apps/
    api/src/modules/   # auth, catalog, search, cart, pricing,
                       # inventory, order, payment
    web/               # React
  db/migrations/
  load-tests/          # k6
  infra/               # Docker Compose, Prometheus, Grafana
  docs/                # grooming, runbook, catatan keputusan
    chapters/          # materi buku
```

Modul tidak boleh langsung membaca tabel milik modul lain. Batas ini memudahkan pemecahan service di bab 6.

## Cakupan

### Halaman

| Pembeli | Admin |
|---|---|
| Beranda/katalog, hasil pencarian, detail produk | Login |
| Daftar, login | Kelola produk, harga, stok |
| Keranjang, checkout | Daftar pesanan, ubah status |
| Pesanan saya, detail pesanan | |

### Tabel database

| Tabel | Isi utama |
|---|---|
| `users` | email, hash password, peran |
| `products` | nama, deskripsi, harga (bilangan bulat rupiah) |
| `inventory` | produk, jumlah stok |
| `carts`, `cart_items` | keranjang milik user |
| `orders`, `order_items` | pesanan, termasuk harga saat dibeli |
| `payments` | pesanan, status, ID dari payment gateway |

### Endpoint API

| Modul | Endpoint |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` |
| Katalog | `GET /products`, `GET /products/:id` |
| Pencarian | `GET /search?q=` |
| Keranjang | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id` |
| Order | `POST /checkout`, `GET /orders`, `GET /orders/:id` |
| Pembayaran | `POST /payments/webhook` |
| Admin | `/admin/products`, `/admin/inventory`, `/admin/orders` |
| Operasional | `GET /health`, `GET /metrics` |

### Infrastruktur

- Satu app dan satu PostgreSQL, dengan batas CPU dan RAM.
- Pool database 20 koneksi, ditulis jelas di konfigurasi.
- Prometheus dan Grafana.
- Data awal: 100 ribu produk dan beberapa ribu user.

### Di luar cakupan

Redis, load balancer, microservices, message broker, ongkir, email, kupon, ulasan produk, chat, dan multi-penjual.

## Kelemahan yang sengaja dibiarkan

| Kelemahan | Dibereskan di |
|---|---|
| Sesi login disimpan di memori app | Bab 2 |
| Request tidak punya correlation ID, jadi sulit dilacak di log | Bab 2 |
| Request menunggu koneksi database tanpa batas waktu | Bab 7 |
| Checkout menunggu payment gateway | Bab 8 |
| Checkout tanpa idempotency key: kalau diulang, bisa muncul dua pesanan dan dua tagihan | Bab 8 |
| Pencarian `LIKE '%kata%'` memindai seluruh tabel | Bab 10 |

## Daftar task

### Fase A: Fondasi

| # | Task | Selesai jika |
|---|---|---|
| 1 | Siapkan TypeScript, lint, Vitest | Test contoh lulus |
| 2 | Docker Compose: app + PostgreSQL, dengan batas CPU/RAM | Satu perintah menyalakan semuanya, `/health` menjawab OK |
| 3 | Migrasi semua tabel | Database bisa dibuat ulang dari nol |
| 4 | Data awal | Hasilnya sama tiap kali dijalankan |

### Fase B: Fitur toko

| # | Task | Selesai jika |
|---|---|---|
| 5 | Auth: daftar, login, logout | Password di-hash, halaman admin tertutup untuk pembeli |
| 6 | Katalog dan detail produk | Daftar produk memakai pagination |
| 7 | Pencarian `LIKE '%kata%'` | `EXPLAIN ANALYZE` menunjukkan seluruh tabel dipindai |
| 8 | Keranjang | Isinya tetap ada setelah login ulang |
| 9 | Checkout dan stok | 100 orang berebut 10 barang, tepat 10 yang berhasil |
| 10 | Pembayaran Midtrans sandbox | Tanda tangan webhook dicek, pesanan berubah jadi lunas |
| 11 | Pesanan saya dan panel admin | Pembeli hanya bisa melihat pesanannya sendiri |
| 12 | Halaman React | Alur daftar sampai bayar lancar di browser |

### Fase C: Temukan masalahnya

| # | Task | Selesai jika |
|---|---|---|
| 13 | Metrik dan dashboard | Terlihat p99, error, pool koneksi, CPU, event loop lag |
| 14 | Gateway pembayaran tiruan | Uji beban tidak menyentuh Midtrans |
| 15 | Skenario k6: normal, naik bertahap, crawler (50 pencarian/detik) | Bisa diulang dengan hasil yang mirip |
| 16 | Cari titik jenuh, beri tag `bab-01-rusak` | Angkanya tercatat, dan terbukti database yang jenuh |

### Fase D: Bereskan

| # | Task | Selesai jika |
|---|---|---|
| 17 | Hapus endpoint dan library tak terpakai | Tidak ada yang tersisa tanpa alasan |
| 18 | Rotasi log otomatis | Ukuran log punya batas |
| 19 | Rate limit pencarian | Crawler ditolak, pembeli biasa tetap lancar |
| 20 | Perbesar database dari 1 ke 4 CPU, ulangi beban | Ada perbandingan sebelum dan sesudah |
| 21 | Runbook dan catatan keputusan, beri tag `bab-01-beres` | Orang lain bisa mengikutinya |

### Jalur cepat

Untuk melihat masalah pencarian lebih dulu, kerjakan task 1-4, 6, 7, 13, 15, dan 16. Dampaknya terhadap checkout baru bisa diukur setelah task 5, 8, 9, dan 14 ada.

## Yang perlu diwaspadai

- **Stok (task 9):** pengecekan dan pengurangan dilakukan dalam satu perintah SQL. Stok kembali kalau pembayaran kedaluwarsa. Checkout yang diulang boleh membuat dua pesanan (kelemahan yang disengaja), tetapi stok tetap berkurang sesuai jumlah pesanan dan tidak pernah minus.
- **Webhook (task 10):** Midtrans butuh alamat publik, misalnya lewat tunnel. Alternatifnya, app menanyakan status pembayaran ke Midtrans.
- **Penyebab jenuh (task 16):** kalau CPU app yang penuh duluan, kesimpulan "perbesar database" jadi salah.
- **Ukuran maksimum (task 20):** 4 CPU dianggap server database terbesar yang bisa dibeli. Batas ini menjadi alasan pindah ke banyak server di bab 2.
- **Mengukur database (task 20):** matikan rate limit. Kalau tidak, yang terukur adalah batasnya, bukan kemampuan database.

## Kriteria selesai bab 1

- [ ] Alur daftar, cari, keranjang, bayar, dan lihat pesanan berjalan di browser.
- [ ] Stok tidak pernah minus saat banyak orang checkout bersamaan.
- [ ] Titik jenuh ditemukan dan tercatat dalam request/detik.
- [ ] Setelah database diperbesar, titik jenuhnya terbukti naik.
- [ ] Ada runbook singkat untuk kondisi database penuh.
- [ ] Ada catatan keputusan: kenapa memperbesar server, bukan microservices.
- [ ] Tag `bab-01-rusak` dan `bab-01-beres` sudah dibuat.
