# App production grade, dijalankan di lingkungan lokal

Tataruma adalah aplikasi sungguhan dengan kode production grade, bukan simulator. Yang ditiru hanya lingkungannya: buku memakai cloud dan banyak region, sedangkan Tataruma dijalankan sepenuhnya di satu laptop (10 core, RAM 16 GB) tanpa cloud berbayar. Kapasitas kecil ditiru dengan batas CPU/RAM container, region jauh dengan tambahan latensi jaringan, dan biaya cloud dengan pemakaian resource x tabel harga. Kita memilih ini supaya murah dan bisa diulang.

## Consequences

- Hasil ukur hanya sah untuk membandingkan sebelum dan sesudah, bukan untuk disamakan dengan angka buku.
- Komponen berat seperti Kubernetes dan service mesh dinyalakan hanya saat sedang diuji.
