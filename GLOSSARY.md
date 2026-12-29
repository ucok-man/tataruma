# Tataruma

Toko online satu brand untuk perlengkapan rumah, yang di-scale bertahap mengikuti buku *Architecting at Scale*. Glosarium ini membakukan istilah untuk membicarakan perjalanan itu.

## Language

**Stage**:
Satu langkah evolusi sistem, setara dengan satu bab buku (1-16).
_Avoid_: Tahap, level

**State**:
Kondisi sistem yang ditandai dan diukur di dalam satu **Stage**. Hanya ada dua: **State rusak** dan **State beres**.
_Avoid_: Tahap, versi

**State rusak**:
Kondisi saat masalah utama sebuah **Stage** sudah terbukti dan belum diperbaiki.
_Avoid_: Sebelum, before

**Initial state**:
**State rusak** milik **Stage** 1: toko sudah lengkap, tetapi belum ada perbaikan scaling apa pun.
_Avoid_: Bab 1, versi awal

**State beres**:
Kondisi saat masalah utama sebuah **Stage** terbukti sudah teratasi.
_Avoid_: Sesudah, after

**Pemicu**:
Perubahan dari dunia luar atau bisnis yang membawa **State beres** suatu **Stage** ke **State rusak** di **Stage** berikutnya, misalnya trafik naik atau fitur baru.
_Avoid_: Penyebab, trigger

**Fase**:
Kelompok task di dalam pengerjaan satu **Stage**, diberi huruf A, B, C, dan seterusnya.
_Avoid_: Tahap

**Titik jenuh**:
Jumlah request per detik saat sistem tidak bisa melayani lebih banyak lagi, sehingga waktu tunggu melonjak.
_Avoid_: Tipping point, batas maksimum
