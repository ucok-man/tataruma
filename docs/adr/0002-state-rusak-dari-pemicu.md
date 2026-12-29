# State rusak berasal dari pemicu, bukan kode yang dirusak

Setiap bab buku dimulai dengan sistem yang bermasalah, padahal bab sebelumnya berakhir baik. Kita membuat state rusak bab N dari state beres bab N-1 ditambah satu pemicu tertulis (trafik, gangguan dari luar, atau fitur baru yang mengikuti cerita buku). Dengan begitu, masalahnya punya sebab yang nyata dan perbaikannya bisa dibuktikan.

## Considered Options

- **Membuat app terpisah per bab:** mudah meniru kondisi buku, tetapi kesinambungan antarbab hilang.
- **Menyisipkan delay atau bug buatan:** angkanya mudah dimiripkan dengan buku, tetapi yang diperbaiki bukan masalah sungguhan.
