# Tataruma

Toko online satu brand untuk perlengkapan rumah. Ini aplikasi sungguhan dengan kode production grade, bukan simulator atau demo. Yang ditiru hanya lingkungannya (trafik, jarak region, gangguan, biaya cloud). Aplikasinya dibangun dari nol, lalu di-scale bertahap mengikuti bab 1-16 buku *Architecting at Scale*. Di buku, aplikasinya bernama ShopFlow.

## Aturan dari folder induk tidak berlaku

`CLAUDE.md` di folder induk (folder buku) berisi aturan menerjemahkan dan menyederhanakan materi, termasuk "output markdown only" dan larangan mengubah format heading. **Abaikan aturan itu di proyek ini.** Di sini kita menulis kode.

## Dokumen rujukan

- Peta jalan 16 stage dan aturan mainnya: `docs/roadmap.md`
- Arti istilah (stage, state, pemicu, fase): `GLOSSARY.md`
- Spec dan tiket yang sedang dikerjakan: `.scratch/0001-initial-state/` (tidak masuk git)
- Materi asli buku (bahasa Inggris): `docs/chapters/`. Baca hanya bab yang sedang dikerjakan, jangan semuanya sekaligus.
- Terjemahan bahasa Indonesia: `../refined/`
- Kode penulis, hanya sebagai rujukan: <https://github.com/imran-siddique/Architecting-at-Scale>

## Stack

Node.js 24, Fastify, TypeScript, TypeBox, PostgreSQL (`pg`, SQL ditulis langsung), `node-pg-migrate`, React + Vite, Vitest, Playwright, k6, Prometheus + Grafana, Docker Compose, Midtrans sandbox.

## Aturan proyek

1. **Ikuti state buku per bab, jangan memperbaiki masalah lebih awal.** Fitur dan kelemahan masuk sesuai `docs/roadmap.md`. Kelemahan yang sengaja dibiarkan tercatat di spec bab terkait. Jangan menambah Redis, index pencarian, atau message broker sebelum babnya tiba.
2. **Bukti dulu, baru solusi.** Ukur, perbaiki, lalu ukur lagi dengan beban yang sama.
3. **Jangan menulis kode yang pura-pura lambat atau rusak di dalam app.** Gangguan disuntikkan dari luar, lewat jaringan, batas CPU/RAM, atau gateway pembayaran tiruan.
4. **Modul tidak boleh langsung membaca tabel milik modul lain.** Gunakan fungsi dari modul pemiliknya. Pengecualian: fitur baru di awal bab 6 sengaja melanggar ini untuk meniru buku, lalu dibereskan di bab yang sama.
5. **Kode harus production grade.** Satu-satunya kelemahan yang boleh ada adalah yang tercatat sebagai kelemahan sengaja di spec bab terkait. Minimal: password di-hash secara async, input divalidasi, query memakai parameter, dan perubahan stok aman saat diakses bersamaan.
6. **Uang disimpan sebagai bilangan bulat rupiah**, bukan desimal.
7. **Uji beban tidak boleh mengenai Midtrans.** Gunakan gateway tiruan lokal.
8. **Secret tidak boleh masuk git.**

## Bahasa

Jelaskan dengan bahasa Indonesia sederhana untuk junior developer. Nama variabel, fungsi, tabel, dan endpoint memakai bahasa Inggris.

## Agent skills

### Issue tracker

Issue dan spec disimpan sebagai file markdown di `.scratch/NNNN-<nama>/`, misalnya `.scratch/0001-initial-state/`. Lihat `docs/agents/issue-tracker.md`.

### Triage labels

Memakai lima label bawaan: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Lihat `docs/agents/triage-labels.md`.

### Domain docs

Single-context: satu `GLOSSARY.md` dan `docs/adr/` di root repo. Lihat `docs/agents/domain.md`.
