# Peta Jalan 16 Stage Tataruma

Peta ringkas dari bab 1 sampai 16. Rincian tiap bab ditulis di spec masing-masing di `.scratch/`. Arti istilah ada di [GLOSSARY.md](../GLOSSARY.md).

Status: spec dan tiket initial state sudah ada di `.scratch/0001-initial-state/`. Kerangka app (tiket 01) sudah berjalan, fitur toko belum ada. Spec bab 1 (`.scratch/0002-bab-01/`) menunggu hasil ukur initial state.

## Aturan main

1. **Ikuti buku per bab.** Fitur, kelemahan, dan pemicu masuk sesuai cerita babnya. Setiap bab membawa perbaikan baru.
2. **Setiap stage punya dua state**, rusak dan beres. Masing-masing punya git tag (`bab-NN-rusak`, `bab-NN-beres`) dan hasil ukur.
3. **State rusak bab N = state beres bab N-1 + pemicu tertulis.** Kode lama tidak dirusak diam-diam. Lihat [ADR 0002](adr/0002-state-rusak-dari-pemicu.md).
4. **Satu alat per masalah.** Alternatif di buku cukup dicatat alasannya.
5. **App production grade, lingkungannya lokal.** Kode, data, dan alatnya sungguhan. Yang ditiru hanya trafik, jarak region, gangguan, dan biaya cloud. Yang dikejar pola masalahnya, bukan angka persis buku. Biaya cloud dihitung dari pemakaian resource x tabel harga. Lihat [ADR 0001](adr/0001-app-production-grade-lingkungan-lokal.md).
6. **Masalah organisasi diukur jujur.** Contohnya jumlah modul yang ikut ter-deploy, bukan build yang sengaja dibuat 47 menit.
7. **Spec rinci wajib sebelum sebuah bab dimulai**, memakai hasil ukur bab sebelumnya.
8. **Tagihan ganda sengaja dibiarkan sampai bab 8.** Stok tetap tidak boleh minus.
9. **LLM mulai bab 14.** Test dan uji beban memakai LLM tiruan. LLM asli dipakai seperlunya dengan batas biaya.
10. **Batas modul rapi di bab 1-5.** Di awal bab 6, fitur baru membaca dan mengunci tabel modul lain seperti di buku, lalu dibereskan di bab itu juga.

## Peta 16 stage

| Stage | Pemicu dan fitur baru | Masalah (rusak) | Perbaikan (beres) | Bukti utama |
|---|---|---|---|---|
| 1 | Toko dasar, trafik naik, crawler | Koneksi database habis | Hapus yang tak perlu, rate limit, perbesar database | Titik jenuh naik |
| 2 | Trafik naik lagi, database sudah ukuran maksimum | Satu server mentok, sesi ada di memori | Load balancer, beberapa app, sesi di Redis, correlation ID | Satu app mati, pengguna tetap login |
| 3 | Serangan bot | Mayoritas trafik sampah, jaringan internal terbuka | Allowlist, mTLS, policy-as-code, kelola secret | Bot ditolak, koneksi tanpa identitas gagal |
| 4 | Pengguna dari London dan Singapore | Lambat karena jarak dan handshake | Edge cache, origin shield, purge, HTTP/3 | p99 per region, jumlah request ke origin |
| 5 | Rekomendasi, frontend membesar | Bundle besar, satu error merusak semua halaman | Micro-frontend, BFF, SSG/SSR, error boundary | Ukuran bundle, LCP, checkout selamat |
| 6 | Laporan, ongkir, pajak, notifikasi memakai tabel bersama | Rebutan kunci tabel orders, deploy saling terkait | Strangler fig, pecah service sesuai sinyal, data milik satu service | Lama tunggu kunci, modul per deploy |
| 7 | Pricing melambat jadi 800 ms | Checkout ikut mati, badai retry | Kubernetes, timeout, circuit breaker, bulkhead, autoscaling | Error checkout saat Pricing lambat |
| 8 | Email dan ongkir sinkron di checkout, checkout diulang | Checkout lambat, tagihan ganda | RabbitMQ, outbox, idempotency, saga | p99 checkout, tagihan ganda = 0 |
| 9 | Consumer fraud, analytics, loyalty | Satu order memicu banyak pembacaan | Cache berlapis, invalidasi lewat event, anti-stampede | Hit rate, beban baca database |
| 10 | Order naik, 500 ribu produk, label pengiriman | 11 index per insert, pencarian LIKE lambat | Partisi, audit index, Elasticsearch, object storage | p99 tulis dan pencarian |
| 11 | Event hilang diam-diam saat pool penuh | Dibayar tetapi pesanan tak terkonfirmasi | OpenTelemetry, Tempo, Loki, metrik hasil bisnis, alert | Terdeteksi < 60 detik |
| 12 | Gangguan berantai | Tidak ada jalur cadangan | Tingkatan P0-P2, fallback, load shedding, chaos test | P0 hidup saat P2 mati |
| 13 | Job indeks produk berjalan di jam ramai | Pencarian melambat, resource boros | Pisahkan P0/P2, kapasitas prediktif | p99 pencarian saat indexing |
| 14 | Agent support memakai LLM, backup berlebihan | Biaya tanpa pemilik, token tak dibatasi | Biaya per order, tag wajib, budget guard, cascade model | Biaya per order dan per tiket |
| 15 | Agent refund dan reroute | Agent bertindak tanpa rem | Aturan deterministik, policy, kill switch, persetujuan manusia | Agent dapat dihentikan sendiri-sendiri |
| 16 | Flag menumpuk, perubahan jarang | Sistem beku | Flag kedaluwarsa, canary, rollback otomatis, A/B test | Rilis buruk mundur sendiri |

Tabel ini disusun dari snapshot dan ringkasan tiap bab, bukan pembacaan penuh. Periksa lagi rinciannya saat menyusun spec bab terkait.

## Perbedaan dengan buku

- Database memakai PostgreSQL, bukan MySQL.
- Bab 2 menyinggung pemecahan service, tetapi bab 6 masih memulai dari satu monolith. Kita mengikuti bab 6: di bab 2-5 yang digandakan adalah monolith.
- "Code indexing" di bab 13 diganti dengan indexing produk untuk pencarian.

## Alur per bab

`/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement` per tiket → `/code-review` → `/retro`

Folder kerja: `.scratch/NNNN-<nama>/`. Initial state memakai `0001-initial-state`, bab 1 memakai `0002-bab-01`, bab 2 memakai `0003-bab-02`, dan seterusnya.

Selain isi standar, spec tiap bab wajib memuat:

1. **Pemicu:** apa yang berubah sejak state beres bab sebelumnya, termasuk fitur baru.
2. **Masalah:** gejala di buku dan gejala yang diharapkan di Tataruma.
3. **Pilihan alat:** alasannya dan alternatif yang ditolak.
4. **Metrik:** apa yang diukur, dengan beban yang sama sebelum dan sesudah.
5. **Kelemahan yang dibiarkan:** beserta bab yang membereskannya.
6. **Syarat tag** `bab-NN-rusak` dan `bab-NN-beres`.

## Angka pembanding buku: ShopFlow stage 1

| Metrik | Nilai |
|---|---|
| Ketersediaan | 99,0% |
| Order | 5.000/hari |
| Koneksi database | 450 dari 500 |
| Latensi p99 | 3,2 detik |
| Biaya cloud | $500/bulan |

Rumus titik jenuh: **jumlah koneksi ÷ lama query**. Di buku, 500 ÷ 3 detik = sekitar 166 request/detik. Dengan pool 20 dan query 3 detik, batasnya sekitar 7 request/detik.

## Struktur folder repo

```
apps/api/src/modules/   # auth, catalog, search, cart, pricing, inventory, order, payment
apps/web/               # React
db/migrations/
load-tests/             # k6
infra/                  # Docker Compose, Prometheus, Grafana
docs/                   # roadmap, ADR, runbook, hasil ukur, materi buku
```
