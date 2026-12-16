# Menambah materi gratis di Ruang Belajar

Semua topik memakai [satu templat](./materi.html). Untuk menambah materi, cukup siapkan gambar dan edit [daftar-materi.js](./daftar-materi.js). Satu topik boleh tersedia hanya untuk satu jenjang. Katalog dan tombol pilihan jenjang mengikuti isi yang sudah tersedia.

## Menentukan tingkat kesulitan

Pilih dulu kemampuan yang ingin dilatih. Contoh berikut memakai satu gambar tangga kubus untuk empat cara berpikir.

| Jenjang | Sasaran | Contoh pertanyaan |
| --- | --- | --- |
| [SD](https://www.ardiancandra.com/ruang-belajar/materi.html?jenjang=sd&bidang=matematika&topik=pola-tangga) | Mengamati dan menghitung benda konkret | Berapa jumlah kubus setelah satu kolom ditambahkan? |
| [SMP](https://www.ardiancandra.com/ruang-belajar/materi.html?jenjang=smp&bidang=matematika&topik=pola-tangga) | Menemukan pola dan menggunakannya | Bagaimana dua tangga membentuk rumus jumlah kubus? |
| [SMA](https://www.ardiancandra.com/ruang-belajar/materi.html?jenjang=sma&bidang=matematika&topik=pola-tangga) | Memodelkan batas dan menafsirkan hasil | Berapa kolom lengkap yang dapat dibuat dari 200 kubus? |
| [Kuliah](https://www.ardiancandra.com/ruang-belajar/materi.html?jenjang=kuliah&bidang=matematika&topik=pola-tangga) | Membuktikan dan menerapkan pada pola lain | Bagaimana langkah induksi untuk jumlah kuadrat? |

Gunakan kosakata yang sudah dijelaskan di pengantar. Tunjukkan satu contoh, lalu ubah situasi atau angkanya dalam latihan. Tulis pembahasan yang memperlihatkan cara memperoleh jawaban.

## Menambahkan topik

1. Simpan gambar WebP di folder `ilustrasi/` atau gunakan gambar yang sudah ada. Cantumkan deskripsi gambar di `alt`.
2. Salin contoh di bawah ke [daftar-materi.js](./daftar-materi.js), tepat setelah baris `const daftarMateri = [`. Pertahankan koma setelah objek untuk memisahkannya dari topik berikutnya.
3. Beri `id` unik dengan huruf kecil dan tanda hubung. Pertahankan nilainya agar tautan lama tetap berfungsi. Isi `bidang` dengan `biologi`, `fisika`, `kimia`, `matematika`, atau `energi`.
4. Ubah judul umum untuk pencarian. Judul di dalam blok jenjang akan muncul di kartu dan halaman materi.
5. Untuk menambah jenjang pada topik yang sama, salin blok `sd`, pisahkan dengan koma, lalu ubah nama blok menjadi `smp`, `sma`, atau `kuliah`. Sesuaikan seluruh isinya.
6. Isi `benar` dengan posisi jawaban yang tepat. Gunakan `0` untuk A, `1` untuk B, dan `2` untuk C. Periksa kembali jika urutan jawaban berubah.

```js
{
  id: "luas-alas",
  bidang: "matematika",
  judul: "Luas alas balok",
  gambar: "ilustrasi/balok.webp",
  alt: "Balok dengan empat petak di sisi panjang dan tiga di sisi lebar.",
  sd: {
    judul: "Menghitung petak alas",
    ringkasan: "Hitung banyak petak di alas balok.",
    pengantar: "Luas alas balok dapat dihitung dengan menjumlahkan petak satuan pada bagian bawahnya.",
    contoh: "Ada tiga baris. Setiap baris berisi empat petak. Jadi ada 3 × 4 = 12 petak.",
    soal: "Berapa petak jika ada dua baris dengan empat petak per baris?",
    pilihan: ["6", "8", "12"],
    benar: 1,
    pembahasan: "Ada dua kelompok berisi empat petak. Jadi jumlahnya 4 + 4 = 8 petak."
  }
},
```

Untuk menyertakan simulasi, tambahkan properti `simulasi: "matematika/",` dan `aksi: "Ubah ukuran balok",` sebelum blok jenjang. Alamat dihitung dari direktori `ruang-belajar/`. Simulasi menerima parameter `jenjang` dan `semat=1` saat dibuka.

## Memeriksa hasil

Buka [katalog](https://www.ardiancandra.com/ruang-belajar/katalog.html), pilih jenjang dan bidang, lalu cari topiknya. Periksa gambar dan judul. Coba satu jawaban salah, buka pembahasan, lalu coba jawaban benar. Ganti jenjang dan periksa bahwa contoh serta soal berubah. Tombol **Daftar materi** membawa pembaca kembali ke katalog.
