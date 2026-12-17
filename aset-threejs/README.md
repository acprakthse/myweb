# Pulau Energi

Beranda situs menampilkan diorama layar penuh dan profil Ardian Candra. Gunakan EN | ID untuk beralih bahasa pada bagian yang sedang dibaca. Tombol Classic site atau Versi lama membuka beranda sebelumnya. Klik menu atau gulir halaman untuk berpindah lokasi. Jika isi panel panjang, gulir panel sampai akhir untuk melanjutkan ke lokasi berikutnya. Logo Energy Island mengembalikan kamera ke panorama. Dengan preferensi pengurangan gerak, sudut pandang langsung berpindah dan animasi lingkungan berhenti.

| Menu | Tujuan kamera |
| --- | --- |
| About | Menara perkantoran kota |
| Experience | Baterai BESS |
| Projects | Lapangan panel surya |
| Thesis | Kapal bongkar muat di samping tiga crane |
| Skills | Gardu transformator |
| Consulting | Instalasi A-CAES dan tangki TES |
| Simply Tech | Turbin angin di bukit |
| Contact | Stasiun pengisian di tepi kolam pelabuhan |

Pilih **Siang** atau **Malam** dan salah satu dari **Cerah**, **Hujan**, atau **Salju** di bagian bawah layar. Keenam kombinasi tersedia di semua bagian tur. Saat terbang bebas, kontrol berpindah ke atas. Pilihan bertahan selama tab terbuka, termasuk saat berganti bahasa jika penyimpanan sesi tersedia. Simulasi ini tidak mengikuti cuaca setempat. Jika pengurangan gerak aktif, hujan dan salju tampil sebagai butiran diam.

Tombol **Terbang bebas** membuka kendali kamera manual. Di komputer, gunakan WASD untuk bergerak, seret atau tekan tombol panah untuk melihat, dan E/Q untuk naik atau turun. Di layar sentuh, geser sisi kiri untuk bergerak dan sisi kanan untuk mengarahkan kamera. Tekan **Kembali ke tur** atau Esc untuk kembali ke bagian semula.

Pada tur web, lampu di delapan gedung berubah per ruang. Kaca tetap di tempatnya saat intensitas cahaya berubah. Tombol **Ubah lampu gedung** di bagian Tentang mengubah sebagian lampu dengan jeda acak. Dengan preferensi pengurangan gerak, perubahan hanya terjadi saat tombol ditekan dan langsung terlihat.

Di bagian **Pengalaman**, lima kabinet BESS berbagi geometri dan tekstur. Indikator biru di atap dan bagian depan mengikuti siklus aliran energi 12 detik. Indikator menunjukkan ilustrasi pengisian dan pelepasan daya. Angkanya tidak berasal dari pengukuran.

Di kanan bawah panorama terdapat lima konverter energi gelombang (WEC) dalam formasi 2–2–1. Bentuk pelampung terinspirasi [CorPower C4](https://corpowerocean.com/corpower-ocean-announces-wave-energy-breakthrough/). Kelima unit memakai geometri yang sama dengan skala 44% dari model tunggal. Setiap pelampung bergerak naik turun dan miring dengan jeda berbeda dalam siklus 24 detik. Jaringan WEC memakai topologi bintang. Setiap pelampung memiliki satu kabel langsung ke gardu lepas pantai (*offshore substation*, OSS). Animasi biru memperlihatkan aliran daya dari kelima WEC ke gardu, lalu melalui satu kabel ekspor menuju kolektor di darat dan transformator pulau.

Tautan langsung seperti `index.html#thesis` membuka panel dan lokasi yang sama. Untuk mengubah sudut kamera, sesuaikan unit acuan, ketinggian, arah, dan jarak di `viewer.js`.

## File yang bisa dipakai ulang

Tur dan film interaktif memakai `model.js`. Dua model terpisah berikut mengikuti tampilan tur terbaru. File pulau lengkap, arsip ZIP, dan video MP4 tetap merupakan ekspor sebelumnya.

- [baterai-bess.glb](model-3d/baterai-bess.glb) memuat kabinet dan klip pengisian biru.
- [konverter-gelombang.glb](model-3d/konverter-gelombang.glb) memuat satu pelampung, tambatan, dan klip gerak ombak.

- `model-3d/pulau-energi.glb` berisi pulau lengkap dengan klip animasi **Pola lampu jendela**, **Putaran turbin**, **Aliran energi**, dan **Operasi pelabuhan**. Klip terakhir juga tersedia di `derek.glb` dan `forklift.glb` untuk gerakan masing-masing alat.
- `model-3d/jaringan-energi.glb` berisi jaringan pipa dan animasi pulsa secara terpisah.
- `model-3d/stasiun-pengisian.glb` berisi tiga kanopi, enam pengisi daya, dan animasi konektor. Kendaraan tersedia sebagai aset terpisah.
- `model-3d/ops-dermaga.glb` berisi kabinet onshore power supply (OPS), kabel fleksibel, steker, dan indikator sambungan. Soket pasangannya berada di haluan `kapal-kargo-terminal.glb`. Klip **Operasi pelabuhan** pada model pulau dan kabinet memuat dua siklus sambung-lepas, masing-masing 12 detik.
- A-CAES memakai `kompresor-acaes.glb`, tangki udara `tangki-bola.glb`, tangki penyimpan panas `tangki-tes.glb`, dan `ekspander-acaes.glb`. Di terminal sebelahnya, `tangki-hidrogen.glb` memasok `generator-fuel-cell.glb`. Dua unit turbin gas berada di belakang kedua area penyimpanan.
- `model-3d/kapal-kargo-terminal.glb` berisi kapal berlambung merah dengan tekstur pelat baja, anjungan berkaca, baling-baling perunggu, dan 27 peti kemas putih pada tujuh bay. `model-3d/menara-kota.glb` berisi menara utama dengan fasad kaca hangat, aksen merah, dan antena atap.
- `model-3d/peralatan.zip` memuat satu GLB per jenis di tingkat teratas dan satu GLB per unit terpasang di dalam `unit/`. Matriks dunia dalam `penempatan.json` memakai urutan kolom glTF. Unit dengan induk, seperti peti kemas di kapal, juga tercakup dalam model induknya.
- `film.html`, `storyboard.html`, dan `pulau-energi.mp4` memuat film interaktif, empat bingkai cerita, dan video Full HD berdurasi 10 detik.
- `operasi-pelabuhan.mp4` menampilkan satu siklus 24 detik dengan tampilan dekat pengisian EV dan forklift, bongkar muat kapal, dan lalu lintas kota.

## Membuat objek Three.js

Muat Three.js dan `model.js` sebelum menjalankan contoh berikut.

```js
const turbin = ArdianAssets.createEquipment(THREE, 'turbin-angin');
scene.add(turbin);
```

Daftar ID tersedia di `ArdianAssets.catalog`. Untuk membuat pulau, panggil `ArdianAssets.createEnergyIsland(THREE)`. Gerakkan pulsa dengan `ArdianAssets.updateEnergyFlow(THREE, pulau, detik)` di dalam render loop.

Untuk tur web, muat `environment.js` setelah `studio.js` dan sebelum `viewer.js`. Efek cuaca dan lampu luar memakai dua kelompok objek yang masing-masing digambar sekali per bingkai saat aktif. Film interaktif tetap memakai pencahayaan siang.

Lapisan langit di `studio.js` memuat lima gugus awan dengan kecepatan angin berbeda. Panggil `PulauStudio.updateClouds(scene, detik)` untuk menggerakkannya setelah menambahkan lingkungan dengan `PulauStudio.stage(THREE, scene, true)`.

Buat pengendali lampu dan mixer satu kali untuk menggerakkan derek, forklift, dan mobil pada pulau.

```js
const lampu = ArdianAssets.createWindowLights(pulau);
const mixer = new THREE.AnimationMixer(pulau);
mixer.clipAction(ArdianAssets.createOperationsClip(THREE, pulau)).play();
// Di dalam render loop, gunakan waktu animasi dalam detik.
mixer.setTime(detik);
lampu.update(detik);
```

## Tata letak dan aliran

Foto perspektif menjadi acuan kolam pelabuhan dan tapak gudang. Dua jeti sejajar mengapit satu jalur sandar. Setiap jeti menampung 24 peti kemas, termasuk empat di tingkat kedua. Kapal pengumpan sejajar dengan dinding kolam dalam. Kapal ketiga berlambung merah dan bersandar di sisi laut. Tiga derek putih melayani tiga posisi muat di sepanjang lambungnya. Versi web memuat 95 peti kemas, termasuk empat peti di tingkat atas kapal kargo dan tiga muatan bergerak. Seluruh peti memakai satu material dengan delapan variasi cat baja. Dimensi model merupakan perkiraan visual. Daratan dan posisi antartapak diperluas 38% pada kedua sumbu horizontal.

Dalam siklus 24 detik, tiap derek menurunkan satu peti kemas ke dermaga lalu memuatnya kembali. Jeda delapan detik antarunit membuat tiga kegiatan berlangsung bergantian. Di masing-masing jeti, satu forklift mengangkat, mengantar, dan meletakkan palet. Dua mobil melewati jalan pesisir dalam arah berlawanan dan berputar di kedua ujung ruas.

Stasiun pengisian berjajar di tepi kolam dalam, di depan gudang. Lima petak melayani mobil listrik dan satu petak yang lebih panjang melayani forklift listrik. Satu mobil dan satu forklift meninggalkan petak, melewati jalur layanan, lalu kembali. Konektor terulur setelah kendaraan berhenti. Lampu hijau menyala saat konektor terpasang.

Empat konduit sejajar masuk ke rak terminal di sisi trafo. Permukaan putih matte menyala biru saat aliran mencapai ruas tersebut. Gelombang bergerak di sepanjang permukaan pipa dan berbalik arah di cabang BESS saat baterai melepas daya. Penyulang kota menggunakan tiga penghantar di atas tiang.

Feeder yang melewati pelataran gudang, sisi lapangan panel surya, dan stasiun pengisian berjalan di bawah permukaan dermaga.

Pratinjau memakai siklus ilustratif 12 detik dari mode cerita, yang dipadatkan menjadi 10 detik dalam film. Ekspor GLB menggunakan morph target standar untuk membawa animasi permukaan ke aplikasi 3D lain. Acuan visualnya adalah [Isolated Microgrid](https://www.ardiancandra.com/simply-tech/isolated-microgrid).
