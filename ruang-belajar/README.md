# Materi gratis Ruang Belajar

Dari [peta Bumi Kecil](https://www.ardiancandra.com/ruang-belajar/), pilih jenjang lalu bidang untuk membuka daftar bergambar. Tombol **Materi gratis** membuka semua bidang pada jenjang yang aktif. Pembaca dapat membuka [katalog](https://www.ardiancandra.com/ruang-belajar/katalog.html) langsung tanpa memuat peta 3D.

## Menambahkan topik

1. Simpan gambar WebP di folder `ilustrasi/`. Gunakan gambar yang tetap jelas saat diperkecil.
2. Tambahkan satu objek ke dalam array `daftarMateri` di [daftar-materi.js](./daftar-materi.js). Pisahkan objek dengan koma. Gunakan `id` unik dan pertahankan nilainya supaya tautan yang dibagikan tetap berfungsi.
3. Isi satu atau beberapa jenjang dari `sd`, `smp`, `sma`, dan `kuliah`. Katalog hanya menampilkan topik pada jenjang yang tersedia. Pilihan bidang saat ini adalah `biologi`, `fisika`, `kimia`, `matematika`, dan `energi`.
4. Buka katalog, pilih jenjang dan bidang, lalu cek gambar, latihan, serta tombol **Daftar materi**. Cukup perbarui data untuk memakai templat yang sama di [materi.html](./materi.html).

Contoh entri untuk SD dengan gambar yang sudah tersedia

```js
{
  id: 'luas-alas',
  bidang: 'matematika',
  judul: 'Luas alas balok',
  gambar: 'ilustrasi/balok.webp',
  alt: 'Balok dengan empat petak di sisi panjang dan tiga di sisi lebar.',
  pengantar: 'Luas alas balok dapat dihitung dengan menghitung petak satuan pada bagian bawahnya.',
  sd: isi(
    'Hitung banyak petak di alas balok.',
    'Ada tiga baris. Setiap baris berisi empat petak. Jadi ada 3 × 4 = 12 petak.',
    'Berapa petak jika ada dua baris dengan empat petak per baris?',
    ['6', '8', '12'],
    1
  )
}
```

Urutan argumen `isi` adalah ringkasan kartu, contoh, pertanyaan, daftar pilihan, dan indeks jawaban benar. Indeks dimulai dari `0`, sehingga `1` menunjuk pilihan kedua.

Untuk menyertakan simulasi, tambahkan properti `simulasi: 'matematika/'` dan `aksi: 'Ubah ukuran balok'` pada objek. Alamat simulasi dihitung dari direktori `ruang-belajar/`. Halaman baru dimuat ketika pembaca menekan tombol. Parameter `jenjang` dan `semat=1` dikirim ke simulasi.

## Membagikan tautan

- [Daftar Biologi jenjang SMP](https://www.ardiancandra.com/ruang-belajar/katalog.html?jenjang=smp&bidang=biologi)
- [Materi Sel tumbuhan jenjang SMP](https://www.ardiancandra.com/ruang-belajar/materi.html?jenjang=smp&bidang=biologi&topik=sel-tumbuhan)

Salin alamat dari browser untuk menyertakan filter pencarian yang sedang dipakai.
