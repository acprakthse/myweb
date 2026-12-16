// Tambahkan objek baru ke daftarMateri. Contoh dan panduan jenjang ada di README.md.
const jenjang = {sd:'SD', smp:'SMP', sma:'SMA', kuliah:'Kuliah'};
const bidang = {biologi:'Biologi', fisika:'Fisika', kimia:'Kimia', matematika:'Matematika', energi:'Energi'};

const daftarMateri = [
  {
    id: "kebun-bunga",
    bidang: "biologi",
    judul: "Kebun bunga",
    gambar: "ilustrasi/kebun.webp",
    alt: "Lebah terbang di antara bunga merah, kuning, dan putih.",
    sd: {
      judul: "Lebah di kebun",
      ringkasan: "Temukan apa yang dibawa lebah saat berpindah bunga.",
      pengantar: "Bunga menyediakan cairan manis yang disebut nektar. Saat lebah mencari nektar, serbuk sari bisa menempel pada bulu di tubuhnya.",
      contoh: "Seekor lebah hinggap di bunga labu lalu terbang ke bunga labu lain. Sebagian serbuk sari menempel di kepala putik bunga kedua. Perpindahan serbuk sari ke kepala putik disebut penyerbukan.",
      soal: "Apa yang berpindah ke kepala putik saat penyerbukan?",
      pilihan: ["Nektar","Serbuk sari","Kelopak bunga"],
      benar: 1,
      pembahasan: "Serbuk sari ikut terbawa tubuh lebah. Nektar merupakan makanan yang dicari lebah."
    },
    smp: {
      judul: "Menghitung kunjungan lebah",
      ringkasan: "Bandingkan dua catatan pengamatan dengan lama pengamatan berbeda.",
      pengantar: "Jika satu kelompok mengamati kebun lebih lama, mereka punya lebih banyak kesempatan mencatat kunjungan. Agar adil, bagi jumlah kunjungan dengan banyak menit pengamatan. Seekor lebah bisa berkunjung lebih dari sekali.",
      contoh: "Di petak A tercatat 12 kunjungan selama 6 menit. Di petak B ada 15 kunjungan selama 10 menit. Laju kunjungan A adalah 2 per menit, sedangkan B hanya 1,5 per menit. Jumlah kunjungan B lebih banyak, tetapi lajunya lebih rendah.",
      soal: "C mencatat 18 kunjungan dalam 9 menit dan D mencatat 14 dalam 7 menit. Mana yang lebih sering dikunjungi per menit?",
      pilihan: ["Petak C","Petak D","Keduanya sama"],
      benar: 2,
      pembahasan: "Baik 18 ÷ 9 maupun 14 ÷ 7 menghasilkan 2 kunjungan per menit."
    },
    sma: {
      judul: "Menguji pengaruh warna bunga",
      ringkasan: "Rancang perbandingan yang memisahkan pengaruh warna dari posisi bunga.",
      pengantar: "Apakah lebah lebih sering mengunjungi bunga kuning? Untuk menguji dugaan ini, tentukan variabel yang diubah, yaitu warna, dan hasil yang diukur, yaitu laju kunjungan. Faktor lain yang dapat mengubah hasil perlu dikendalikan.",
      contoh: "Semua bunga kuning di kebun A terkena matahari, sedangkan bunga putih berada di tempat teduh. Jika bunga kuning lebih sering dikunjungi, warna dan pencahayaan sama-sama dapat menjelaskan perbedaan itu.",
      soal: "Rancangan mana yang paling baik untuk menguji pengaruh warna saja?",
      pilihan: ["Acak posisi bunga tiruan yang sama bentuk dan isi nektarnya, lalu ulangi pengamatan","Letakkan semua bunga kuning di bawah matahari sepanjang hari","Tambahkan nektar hanya pada bunga putih"],
      benar: 0,
      pembahasan: "Mengacak posisi dan menyamakan bentuk serta nektar mengurangi pengaruh faktor lain. Pengulangan membantu menilai konsistensi hasil."
    },
    kuliah: {
      judul: "Bias dalam data penyerbuk",
      ringkasan: "Uji apakah kesimpulan berubah setelah data dipisahkan menurut waktu pengamatan.",
      pengantar: "Laju gabungan adalah rata-rata laju tiap periode yang dibobot dengan durasi pengamatan. Bila dua petak diamati pada proporsi pagi dan sore yang berbeda, perbandingan gabungan dapat berlawanan dengan perbandingan di setiap periode.",
      contoh: "Pagi hari, A mendapat 6 kunjungan per menit dan B mendapat 5. Sore hari, A mendapat 2 dan B mendapat 1. Jika A diamati 1 menit pagi dan 9 menit sore, laju gabungannya (6 + 18) ÷ 10 = 2,4. Jika B diamati 9 menit pagi dan 1 menit sore, hasilnya (45 + 1) ÷ 10 = 4,6.",
      soal: "Gunakan bobot waktu yang sama untuk kedua petak, yaitu 25% pagi dan 75% sore. Bagaimana hasilnya dalam kunjungan per menit?",
      pilihan: ["A 2,4 dan B 4,6","A 3 dan B 2","A 4 dan B 3"],
      benar: 1,
      pembahasan: "Untuk A, 0,25 × 6 + 0,75 × 2 = 3. Untuk B, 0,25 × 5 + 0,75 × 1 = 2. Setelah komposisi waktu disamakan, A unggul di kedua periode dan secara keseluruhan."
    }
  },
  {
    id: "gerak-mobil",
    bidang: "fisika",
    judul: "Gerak mobil",
    gambar: "ilustrasi/mobil.webp",
    alt: "Mobil mainan merah dengan garis gerak di belakangnya.",
    sd: {
      judul: "Balapan mobil mainan",
      ringkasan: "Gunakan garis awal dan akhir untuk membandingkan dua mobil.",
      pengantar: "Buat dua garis di lantai sebagai tanda mulai dan selesai. Dua mobil yang menempuh lintasan sama bisa memerlukan waktu berbeda. Mobil yang menempuhnya dalam waktu lebih singkat memiliki kelajuan rata-rata lebih tinggi.",
      contoh: "Mobil merah mencapai garis akhir dalam 5 detik. Mobil biru memerlukan 8 detik. Keduanya berangkat dari garis yang sama dan mengikuti jalur yang sama. Mobil merah sampai 3 detik lebih cepat.",
      soal: "Mobil kuning butuh 7 detik, mobil hijau butuh 6 detik untuk jalur yang sama. Mana yang lebih cepat?",
      pilihan: ["Mobil hijau","Mobil kuning","Sama cepat"],
      benar: 0,
      pembahasan: "Enam detik lebih singkat daripada tujuh detik. Jaraknya sama, jadi mobil hijau lebih cepat."
    },
    smp: {
      judul: "Kelajuan rata-rata",
      ringkasan: "Hitung kelajuan selama perjalanan yang diselingi waktu berhenti.",
      pengantar: "Kelajuan rata-rata sama dengan jarak total dibagi seluruh waktu yang berlalu. Waktu berhenti tetap dihitung jika yang ditanyakan adalah kelajuan rata-rata dari awal hingga akhir perjalanan.",
      contoh: "Mobil menempuh 12 meter dalam 4 detik, berhenti 2 detik, lalu menempuh 8 meter dalam 4 detik. Jaraknya 20 meter dan waktunya 10 detik, sehingga kelajuan rata-ratanya 2 m/s.",
      soal: "Mobil bergerak 18 m selama 6 detik, berhenti 2 detik, lalu bergerak 12 m selama 2 detik. Berapa kelajuan rata-ratanya?",
      pilihan: ["3,75 m/s","4,5 m/s","3 m/s"],
      benar: 2,
      pembahasan: "Jarak total 30 m dan waktu total 6 + 2 + 2 = 10 detik. Membagi 30 dengan 10 menghasilkan 3 m/s."
    },
    sma: {
      judul: "Jarak saat mengerem",
      ringkasan: "Bedakan jarak selama waktu reaksi dan jarak selama perlambatan konstan.",
      pengantar: "Dalam model gerak lurus, mobil masih bergerak dengan laju awal v selama waktu reaksi t. Setelah itu lajunya turun secara linear sampai nol. Jarak total adalah luas persegi panjang dan segitiga di bawah grafik laju terhadap waktu.",
      contoh: "Mobil melaju 12 m/s selama 1 detik sebelum pengereman dimulai. Dengan perlambatan 3 m/s², mobil perlu 4 detik untuk berhenti. Jarak reaksi 12 m dan jarak pengereman ½ × 12 × 4 = 24 m. Totalnya 36 m.",
      soal: "Jika laju awal 18 m/s, waktu reaksi 1 detik, dan perlambatan 3 m/s², berapa jarak total sampai berhenti?",
      pilihan: ["54 m","72 m","108 m"],
      benar: 1,
      pembahasan: "Waktu pengereman 18 ÷ 3 = 6 detik. Tambahkan jarak reaksi 18 m pada jarak pengereman ½ × 18 × 6 = 54 m."
    },
    kuliah: {
      judul: "Gerak yang berbalik arah",
      ringkasan: "Gunakan integral kecepatan bertanda untuk membedakan jarak dan perpindahan.",
      pengantar: "Pada gerak satu dimensi, perpindahan adalah integral v(t), sedangkan jarak adalah integral |v(t)|. Tentukan kapan kecepatan berubah tanda, lalu integralkan pada tiap interval dengan tanda yang sesuai.",
      contoh: "Untuk v(t) = 4 − 2t dalam m/s dengan t dalam detik, arah berubah pada t = 2. Antiturunannya 4t − t². Dari detik 0 ke 2 perpindahan 4 m. Dari detik 2 ke 3 perpindahan −1 m. Perpindahan total 3 m dan jarak 5 m.",
      soal: "Jika v(t) = 3t² − 12 m/s dari t = 0 hingga 3 detik, berapa jarak dan perpindahannya secara berurutan?",
      pilihan: ["23 m dan −9 m","9 m dan −9 m","23 m dan 9 m"],
      benar: 0,
      pembahasan: "Kecepatan berganti tanda saat t = 2. Nilai t³ − 12t pada 0, 2, dan 3 adalah 0, −16, dan −9. Jarak 16 + 7 = 23 m, sementara perpindahan −16 + 7 = −9 m."
    }
  },
  {
    id: "pola-tangga",
    bidang: "matematika",
    judul: "Pola tangga",
    gambar: "ilustrasi/tangga.webp",
    alt: "Empat kolom balok berwarna dengan tinggi satu, dua, tiga, dan empat kubus.",
    sd: {
      judul: "Tangga dari kubus",
      ringkasan: "Hitung banyak kubus untuk membuat satu anak tangga lagi.",
      pengantar: "Perhatikan gambar dari kiri ke kanan. Kolom pertama berisi satu kubus. Kolom di sebelahnya selalu satu kubus lebih tinggi. Untuk menghitung semua kubus, jumlahkan isi setiap kolom.",
      contoh: "Tiga kolom pertama memakai 1 + 2 + 3 = 6 kubus. Untuk membuat kolom keempat, tambahkan 4 kubus. Sekarang tangga memiliki 10 kubus.",
      soal: "Jika satu kolom lagi ditambahkan, berapa jumlah semua kubus?",
      pilihan: ["11","14","15"],
      benar: 2,
      pembahasan: "Kolom kelima berisi 5 kubus. Tambahkan 5 pada 10 kubus yang sudah ada."
    },
    smp: {
      judul: "Rumus jumlah kubus",
      ringkasan: "Pasangkan dua tangga untuk menemukan rumus jumlah 1 sampai n.",
      pengantar: "Bayangkan satu tangga berisi n kolom. Buat salinan yang sama, putar setengah putaran, lalu susun di atas tangga pertama hingga membentuk persegi panjang. Kolom terpendek bertemu kolom tertinggi.",
      contoh: "Pada tangga 4 kolom, pasangan tingginya 1 + 4, 2 + 3, 3 + 2, dan 4 + 1. Persegi panjang berisi 4 × 5 kubus. Satu tangga berisi setengahnya. Untuk n kolom, rumusnya n(n + 1) ÷ 2.",
      soal: "Berapa kubus yang diperlukan untuk membangun 12 kolom?",
      pilihan: ["78","72","156"],
      benar: 0,
      pembahasan: "Dua tangga membentuk 12 × 13 = 156 kubus. Jumlah untuk satu tangga adalah 156 ÷ 2 = 78."
    },
    sma: {
      judul: "Batas tinggi tangga",
      ringkasan: "Gunakan pertidaksamaan kuadrat untuk mencari ukuran terbesar dengan stok terbatas.",
      pengantar: "Tangga dengan n kolom membutuhkan n(n + 1)/2 kubus. Jika tersedia B kubus, nilai n harus berupa bilangan bulat positif yang memenuhi n² + n − 2B ≤ 0. Akar positif persamaan batasnya adalah (√(1 + 8B) − 1)/2.",
      contoh: "Untuk 50 kubus, akar positifnya sekitar 9,51. Karena setiap kolom harus lengkap, ambil 9. Periksa kembali, 9 kolom membutuhkan 45 kubus dan 10 kolom membutuhkan 55 kubus.",
      soal: "Berapa kolom lengkap paling banyak dari 200 kubus dan berapa sisanya?",
      pilihan: ["20 kolom, sisa 0","19 kolom, sisa 10","18 kolom, sisa 29"],
      benar: 1,
      pembahasan: "Sembilan belas kolom membutuhkan 19 × 20 ÷ 2 = 190 kubus. Kolom ke-20 perlu 20 kubus, sedangkan sisanya hanya 10."
    },
    kuliah: {
      judul: "Bukti dengan induksi",
      ringkasan: "Buktikan rumus penjumlahan untuk setiap bilangan asli, lalu terapkan pada pola baru.",
      pengantar: "Induksi matematika memerlukan kasus dasar dan langkah induksi. Setelah membuktikan pernyataan untuk n = 1, asumsikan benar untuk n = k sembarang. Tunjukkan bahwa asumsi itu mengakibatkan pernyataan benar untuk k + 1.",
      contoh: "Untuk Sₙ = 1 + 2 + … + n, rumus n(n + 1)/2 benar saat n = 1. Andaikan Sₖ = k(k + 1)/2. Tambahkan k + 1 sehingga Sₖ₊₁ = (k + 1)(k + 2)/2. Bentuknya sesuai rumus dengan n diganti k + 1.",
      soal: "Untuk pola baru Tₙ = 1² + 2² + … + n², andaikan Tₖ = k(k + 1)(2k + 1)/6. Setelah menambah (k + 1)² dan mengeluarkan faktor (k + 1)/6, apa faktor sisanya?",
      pilihan: ["(k + 1)(2k + 1)","(k + 2)(2k + 1)","(k + 2)(2k + 3)"],
      benar: 2,
      pembahasan: "Faktor sisanya k(2k + 1) + 6(k + 1) = 2k² + 7k + 6 = (k + 2)(2k + 3). Ini melengkapi langkah induksi."
    }
  },
  {
    id: "larutan-gula",
    bidang: "kimia",
    judul: "Larutan gula",
    gambar: "ilustrasi/larutan.webp",
    alt: "Dua gelas air dengan satu kubus gula di kiri dan dua di kanan. Warna air hanya ilustrasi.",
    sd: {
      judul: "Gula yang larut dalam air",
      ringkasan: "Kenali apa yang terjadi ketika gula larut dalam air.",
      pengantar: "Butiran gula yang diaduk dalam air makin lama makin kecil hingga tidak terlihat. Gula tetap ada dan tersebar di dalam air. Campuran yang merata seperti ini disebut larutan.",
      contoh: "Bayangkan dua gelas berisi air sama banyak. Gelas kiri mendapat satu kubus gula dan gelas kanan dua kubus gula yang sama besar. Setelah semuanya larut, kedua gelas bisa sama-sama tampak bening.",
      soal: "Gelas mana yang mengandung lebih banyak gula?",
      pilihan: ["Gelas kiri","Gelas kanan","Tidak ada yang mengandung gula"],
      benar: 1,
      pembahasan: "Dua kubus gula masuk ke gelas kanan. Gula tetap ada walaupun butirannya sudah tidak terlihat."
    },
    smp: {
      judul: "Persen massa gula",
      ringkasan: "Bedakan massa air dari massa seluruh larutan saat menghitung persentase gula.",
      pengantar: "Persen massa menyatakan berapa gram gula terdapat dalam setiap 100 gram larutan. Bagi massa gula dengan massa total larutan, lalu kalikan dengan 100%. Anggap tidak ada bahan yang hilang.",
      contoh: "Campurkan 10 g gula dan 90 g air. Massa totalnya 100 g, jadi kadar gulanya 10%. Jika ditambahkan 100 g air, massa larutan menjadi 200 g dan kadar gula turun menjadi 5%.",
      soal: "Sebanyak 15 g gula larut dalam 60 g air. Berapa persen massa gula dalam larutan?",
      pilihan: ["20%","25%","15%"],
      benar: 0,
      pembahasan: "Massa larutan adalah 15 + 60 = 75 g. Persen massa gula adalah 15 ÷ 75 × 100% = 20%."
    },
    sma: {
      judul: "Pengenceran larutan",
      ringkasan: "Tentukan volume larutan awal dari molaritas dan volume akhir yang diinginkan.",
      pengantar: "Molaritas M adalah jumlah mol zat terlarut per liter larutan. Saat hanya air yang ditambahkan, jumlah mol gula tetap. Karena n = MV, berlaku M₁V₁ = M₂V₂ dengan kedua volume dalam satuan yang sama.",
      contoh: "Untuk membuat 200 mL larutan 0,10 M dari larutan 0,50 M, ambil V₁ = 0,10 × 200 ÷ 0,50 = 40 mL larutan awal. Tambahkan air sampai volume total tepat 200 mL.",
      soal: "Larutan 0,80 M sebanyak 25 mL diencerkan menjadi 100 mL. Separuh hasilnya lalu diencerkan menjadi 200 mL. Berapa molaritas akhirnya?",
      pilihan: ["0,10 M","0,20 M","0,05 M"],
      benar: 2,
      pembahasan: "Tahap pertama menghasilkan 0,20 M. Ambil 50 mL larutan ini dan encerkan menjadi 200 mL. Molaritasnya 0,20 × 50 ÷ 200 = 0,05 M."
    },
    kuliah: {
      judul: "Neraca massa dalam tangki",
      ringkasan: "Modelkan perubahan kadar gula ketika air masuk dan larutan mengalir keluar.",
      pengantar: "Tangki berisi V liter larutan yang selalu tercampur merata. Air murni masuk dan larutan keluar dengan debit sama, q liter per menit. Jika massa gula m gram, maka setiap menit gula keluar dengan laju q m/V. Jadi dm/dt = −(q/V)m.",
      contoh: "Dengan memisahkan variabel dan mengintegralkan, diperoleh m(t) = m₀ exp(−qt/V). Untuk V = 100 L dan q = 5 L/menit, setelah 20 menit tersisa exp(−1) atau sekitar 36,8% dari gula semula.",
      soal: "Jika debit masuk dan keluar sama-sama digandakan menjadi 10 L/menit, kapan gula yang tersisa mencapai seperempat massa awal?",
      pilihan: ["10 ln 2 menit","10 ln 4 menit","20 ln 4 menit"],
      benar: 1,
      pembahasan: "Masukkan m/m₀ = 1/4 ke exp(−t/10). Mengambil logaritma natural memberi t = 10 ln 4 atau sekitar 13,9 menit."
    }
  },
  {
    id: "energi-lampu",
    bidang: "energi",
    judul: "Energi lampu",
    gambar: "ilustrasi/lampu.webp",
    alt: "Lampu meja berwarna biru dan kuning sedang menyala.",
    sd: {
      judul: "Lampu di meja belajar",
      ringkasan: "Bandingkan penggunaan energi dari lama sebuah lampu menyala.",
      pengantar: "Lampu mengubah energi listrik menjadi cahaya dan panas. Jika lampu yang sama menyala lebih lama dengan terang tetap, lebih banyak energi listrik yang dipakai.",
      contoh: "Rani menyalakan lampu meja selama 2 jam untuk membaca. Kemarin ia lupa mematikannya dan lampu menyala 1 jam lagi. Lampu itu memakai energi lebih banyak kemarin.",
      soal: "Kapan lampu yang sama memakai energi paling sedikit?",
      pilihan: ["Menyala 30 menit","Menyala 1 jam","Menyala 2 jam"],
      benar: 0,
      pembahasan: "Tiga puluh menit adalah waktu tersingkat. Kita dapat menghemat energi dengan mematikan lampu saat selesai belajar."
    },
    smp: {
      judul: "Watt dan watt-jam",
      ringkasan: "Hitung pemakaian energi beberapa lampu dari daya dan lama menyala.",
      pengantar: "Daya dalam watt (W) menunjukkan seberapa cepat lampu menggunakan energi. Kalikan daya dengan waktu dalam jam untuk mendapatkan energi dalam watt-jam (Wh). Seribu Wh sama dengan 1 kWh.",
      contoh: "Empat lampu masing-masing berdaya 5 W. Daya gabungannya 20 W. Jika semuanya menyala selama 3 jam, energi yang digunakan adalah 20 × 3 = 60 Wh atau 0,06 kWh.",
      soal: "Tiga lampu 10 W menyala 5 jam per hari selama 4 hari. Berapa energi totalnya?",
      pilihan: ["0,15 kWh","0,60 kWh","6 kWh"],
      benar: 1,
      pembahasan: "Daya gabungannya 30 W. Selama 20 jam, energi yang diperlukan 600 Wh atau 0,60 kWh."
    },
    sma: {
      judul: "Membandingkan efikasi lampu",
      ringkasan: "Pilih kombinasi lampu yang mencapai target keluaran cahaya dengan daya terendah.",
      pengantar: "Fluks cahaya diukur dalam lumen (lm). Efikasi cahaya adalah fluks cahaya dibagi daya listrik, dalam lm/W. Untuk mencapai target total lumen, jumlah lampu harus dibulatkan ke atas. Anggap keluaran cahaya tiap lampu dapat dijumlahkan.",
      contoh: "Lampu A menghasilkan 800 lm dengan daya 8 W dan lampu B menghasilkan 1.100 lm dengan daya 10 W. Efikasi B lebih tinggi, yaitu 110 lm/W dibanding 100 lm/W untuk A. Untuk target 1.600 lm, dua A hanya memerlukan 16 W, sedangkan dua B memerlukan 20 W.",
      soal: "Jika targetnya minimal 2.400 lm, kombinasi mana yang memenuhi target dengan daya terkecil?",
      pilihan: ["Dua B","Satu A dan dua B","Tiga A"],
      benar: 2,
      pembahasan: "Dua B hanya menghasilkan 2.200 lm. Satu A dan dua B memakai 28 W. Tiga A tepat menghasilkan 2.400 lm dengan 24 W."
    },
    kuliah: {
      judul: "Model daya lampu redup",
      ringkasan: "Integralkan daya yang berubah sepanjang waktu dan pisahkan konsumsi tetap dari konsumsi variabel.",
      pengantar: "Misalkan daya lampu mengikuti model P(u) = 2 + 8u watt. Tingkat terang u berubah dari 0 (minimum) hingga 1 (maksimum). Komponen 2 W tetap dipakai selama pengendali aktif. Energi adalah integral daya terhadap waktu.",
      contoh: "Dalam dua jam pertama, u(t) = t/2 dengan t dalam jam. Daya naik dari 2 menjadi 10 W. Energi yang dipakai adalah integral dari 2 + 4t pada batas 0 hingga 2, yaitu 12 Wh. Nilai ini juga sama dengan daya rata-rata 6 W dikali 2 jam.",
      soal: "Untuk u(t) = (t/2)² pada interval dua jam yang sama, berapa energi totalnya?",
      pilihan: ["28/3 Wh","16/3 Wh","12 Wh"],
      benar: 0,
      pembahasan: "Daya menjadi 2 + 2t². Evaluasi 2t + 2t³/3 dari 0 sampai 2 menghasilkan 4 + 16/3 = 28/3 Wh. Suku 4 Wh berasal dari konsumsi tetap."
    }
  },
  {
    id: "sel-tumbuhan",
    bidang: "biologi",
    judul: "Sel tumbuhan",
    gambar: "sel-tumbuhan.webp",
    alt: "Irisan sel daun dengan dinding hijau, kloroplas, dan vakuola besar di tengah.",
    simulasi: "biologi/",
    aksi: "Bandingkan sel dalam 3D",
    sd: {
      judul: "Sel tumbuhan",
      ringkasan: "Temukan bagian sel yang menyimpan air dan membantu daun tetap tegak.",
      pengantar: "Satu helai daun tersusun dari banyak sel. Pada model ini, dinding sel membentuk tepi yang tebal. Di dalamnya ada kloroplas berwarna hijau dan vakuola, kantong besar yang menyimpan air.",
      contoh: "Bayangkan daun yang layu. Saat akar menyerap cukup air, vakuola di dalam sel kembali terisi. Sel menjadi lebih kokoh dan daun dapat tegak kembali.",
      soal: "Di mana sel daun menyimpan banyak air?",
      pilihan: ["Inti sel","Vakuola","Dinding sel"],
      benar: 1,
      pembahasan: "Vakuola adalah kantong tempat sel menyimpan banyak air. Dinding sel membantu menopang bentuknya."
    },
    smp: {
      judul: "Kloroplas pada daun dan akar",
      ringkasan: "Cari tahu mengapa banyak sel daun berwarna hijau, sedangkan sel akar umumnya tidak.",
      pengantar: "Sel di daun dan akar dapat mempunyai bagian yang berbeda sesuai dengan tugasnya. Untuk membuat makanan lewat fotosintesis, tumbuhan membutuhkan cahaya yang ditangkap oleh klorofil.",
      contoh: "Klorofil di dalam kloroplas menyerap cahaya untuk fotosintesis. Sel di bagian akar yang tumbuh di dalam tanah biasanya tidak mendapat cahaya dan tidak memiliki kloroplas.",
      soal: "Dua sampel sel berasal dari daun dan akar yang tumbuh di dalam tanah. Sampel P memiliki banyak kloroplas. Dari mana kemungkinan asal P?",
      pilihan: ["Daun","Akar","Keduanya pasti sama"],
      benar: 0,
      pembahasan: "Banyak kloroplas membantu sel menyerap cahaya. Sel di dekat permukaan daun yang mendapat cahaya biasanya memiliki lebih banyak kloroplas."
    },
    sma: {
      judul: "Osmosis dan daun layu",
      ringkasan: "Hubungkan osmosis, tekanan turgor, dan perubahan bentuk daun.",
      pengantar: "Air dapat bergerak melintasi membran sel melalui osmosis. Jika cairan di luar lebih pekat dan tekanannya sama, air cenderung keluar dari sel. Dinding sel menahan pemuaian ketika air masuk.",
      contoh: "Jika air masuk melalui osmosis, vakuola membesar dan isi sel menekan dinding. Tekanan ini disebut turgor. Ketika lebih banyak air keluar daripada masuk, turgor turun sehingga daun dapat layu.",
      soal: "Sel daun segar dimasukkan ke larutan yang jauh lebih pekat dan zat terlarutnya tidak dapat menembus membran. Apa yang terjadi?",
      pilihan: ["Vakuola membesar dan turgor naik","Vakuola mengecil dan turgor turun","Vakuola membesar dan turgor turun"],
      benar: 1,
      pembahasan: "Larutan luar yang lebih pekat menarik air keluar secara osmosis sehingga volume vakuola dan tekanan turgor berkurang."
    },
    kuliah: {
      judul: "Potensial air dalam sel",
      ringkasan: "Telusuri hubungan tonoplas, zat terlarut, dan tekanan turgor.",
      pengantar: "Untuk model sel sederhana, potensial air Ψ adalah jumlah potensial osmotik Ψs dan potensial tekanan Ψp. Air bergerak secara neto dari Ψ lebih tinggi ke Ψ lebih rendah jika membran dapat dilewati air.",
      contoh: "Tonoplas adalah membran vakuola. Dalam model dua kompartemen, jika Ψ di vakuola −0,6 MPa dan Ψ di sitosol −0,4 MPa, air bergerak masuk ke vakuola. Pada kesetimbangan, kedua potensial air sama.",
      soal: "Jika Ψs sel −0,9 MPa dan Ψp sel 0,4 MPa, sementara Ψ luar −0,3 MPa, bagaimana arah aliran neto awal?",
      pilihan: ["Keluar sel","Tidak ada aliran neto","Masuk sel"],
      benar: 2,
      pembahasan: "Di dalam sel Ψ = −0,9 + 0,4 = −0,5 MPa. Di luar nilainya lebih tinggi, yaitu −0,3 MPa, sehingga air masuk."
    }
  },
  {
    id: "rotasi-bumi",
    bidang: "fisika",
    judul: "Rotasi Bumi",
    gambar: "ilustrasi/rotasi.webp",
    alt: "Bumi dengan garis yang mengitari khatulistiwa dan sisi yang terkena cahaya.",
    simulasi: "../simply-tech/orbita.html",
    aksi: "Jelajahi tata surya",
    sd: {
      judul: "Siang dan malam",
      ringkasan: "Cari tahu mengapa tempat yang sama bisa terang pada siang hari dan gelap pada malam hari.",
      pengantar: "Bumi berputar pada porosnya dari barat ke timur. Pada suatu saat, sisi yang menghadap Matahari mengalami siang, sementara sisi yang membelakanginya mengalami malam.",
      contoh: "Anggap sebuah bola sebagai Bumi dan lampu sebagai Matahari. Tandai satu tempat di bola. Saat bola diputar, tanda itu bergantian masuk ke bagian terang dan bagian gelap.",
      soal: "Apa yang menyebabkan pergantian siang dan malam?",
      pilihan: ["Rotasi Bumi","Gerak awan","Perubahan bentuk Bulan"],
      benar: 0,
      pembahasan: "Saat Bumi berputar, suatu tempat bergantian menghadap dan membelakangi Matahari."
    },
    smp: {
      judul: "Bujur dan waktu Matahari",
      ringkasan: "Gunakan putaran Bumi untuk memperkirakan selisih waktu Matahari di dua tempat.",
      pengantar: "Karena Bumi berputar ke arah timur, tempat di sebelah timur melewati tengah hari Matahari lebih dahulu. Waktu Matahari setempat mengikuti posisi Matahari di langit dan bisa berbeda dari jam resmi suatu wilayah.",
      contoh: "Dalam model sederhana, satu hari berlangsung 24 jam. Bumi menempuh sekitar 360° dalam waktu itu, atau 15° tiap jam. Dua lokasi yang terpisah 30° bujur memiliki selisih waktu Matahari sekitar 2 jam.",
      soal: "Saat waktu Matahari di A pukul 09.00, berapa waktu Matahari di B yang terletak 45° lebih timur?",
      pilihan: ["06.00","09.00","12.00"],
      benar: 2,
      pembahasan: "Selisih 45° setara dengan 3 jam. Kota B di timur, jadi waktunya lebih maju."
    },
    sma: {
      judul: "Laju rotasi dan lintang",
      ringkasan: "Bandingkan kecepatan sudut dan laju linear di berbagai lintang.",
      pengantar: "Di Bumi yang dimodelkan sebagai bola berjari-jari R, jarak ke sumbu rotasi adalah R cos φ pada lintang φ. Laju linear v adalah kecepatan sudut ω dikali jarak ke sumbu.",
      contoh: "Semua titik di permukaan ikut berputar dengan kecepatan sudut yang sama. Namun, lintasan di lintang 60° hanya sepanjang cos 60° = 0,5 kali lintasan di khatulistiwa. Dalam waktu yang sama, lajunya pun setengah.",
      soal: "Jika laju linear di khatulistiwa 460 m/s, berapa lajunya pada lintang dengan cos φ = 0,8?",
      pilihan: ["575 m/s","368 m/s","460 m/s"],
      benar: 1,
      pembahasan: "Karena v sebanding dengan cos φ, maka v = 460 × 0,8 = 368 m/s. Kecepatan sudut tidak berubah."
    },
    kuliah: {
      judul: "Hari sideris dan hari Matahari",
      ringkasan: "Gunakan dua kecepatan sudut untuk menghitung panjang hari Matahari.",
      pengantar: "Hari sideris mengukur satu putaran relatif terhadap bintang jauh. Pada planet yang berotasi searah revolusinya, laju sudut relatif Matahari adalah ωrotasi − ωorbit. Untuk periode dengan satuan sama, 1/Tmatahari = 1/Trotasi − 1/Torbit.",
      contoh: "Sesudah Bumi berputar 360° relatif terhadap bintang jauh, Bumi juga telah bergeser di orbitnya. Agar Matahari kembali ke meridian yang sama, diperlukan putaran tambahan sekitar 1° atau kira-kira 4 menit.",
      soal: "Planet rekaan berotasi searah revolusinya dengan periode sideris 20 jam dan periode orbit 100 jam. Berapa panjang hari Mataharinya?",
      pilihan: ["16,7 jam","20 jam","25 jam"],
      benar: 2,
      pembahasan: "Frekuensi relatifnya 1/20 − 1/100 = 4/100 putaran per jam. Periode relatifnya 100/4 = 25 jam."
    }
  },
  {
    id: "volume-balok",
    bidang: "matematika",
    judul: "Volume balok",
    gambar: "ilustrasi/balok.webp",
    alt: "Balok dengan empat kubus pada sisi panjang, tiga pada sisi lebar, dan dua lapisan.",
    simulasi: "matematika/",
    aksi: "Ubah ukuran balok",
    sd: {
      judul: "Volume balok",
      ringkasan: "Hitung kubus kecil dalam satu lapisan, lalu cari jumlah seluruhnya.",
      pengantar: "Volume menyatakan banyaknya ruang yang diisi sebuah benda. Jika panjang, lebar, dan tinggi balok diukur dalam sentimeter, hasil perkaliannya menyatakan volume dalam sentimeter kubik (cm³).",
      contoh: "Ada 4 baris yang masing-masing berisi 3 kubus. Satu lapisan berisi 12 kubus. Dengan dua lapisan, jumlahnya menjadi 12 + 12 = 24 kubus satuan.",
      soal: "Berapa kubus dalam tiga lapisan yang sama?",
      pilihan: ["12","24","36"],
      benar: 2,
      pembahasan: "Satu lapisan memiliki 12 kubus. Tiga lapisan memuat 3 × 12 = 36 kubus."
    },
    smp: {
      judul: "Mencari tinggi balok",
      ringkasan: "Temukan tinggi balok jika luas alas dan volumenya sudah diketahui.",
      pengantar: "Rumus volume V = luas alas × tinggi bisa dibaca terbalik. Jika volume dan luas alas diketahui, tinggi adalah V dibagi luas alas. Periksa satuannya dengan membagi cm³ dengan cm².",
      contoh: "Luas alas 4 cm × 3 cm adalah 12 cm². Jika volume balok 60 cm³, tingginya sama dengan volume dibagi luas alas, yaitu 60 ÷ 12 = 5 cm.",
      soal: "Dengan alas yang sama, berapa tinggi balok bervolume 48 cm³?",
      pilihan: ["4 cm","6 cm","12 cm"],
      benar: 0,
      pembahasan: "Tinggi adalah 48 cm³ ÷ 12 cm² = 4 cm. Jika dikalikan kembali dengan luas alas, volumenya 48 cm³."
    },
    sma: {
      judul: "Skala panjang dan volume",
      ringkasan: "Bandingkan dampak memperbesar satu sisi dan semua sisi balok.",
      pengantar: "Panjang, lebar, dan tinggi berkontribusi sebagai tiga faktor terpisah pada volume balok. Jika masing-masing berubah dengan faktor a, b, dan c, maka faktor perubahan volume adalah abc.",
      contoh: "Balok 4 × 3 × 2 cm memiliki volume 24 cm³. Menggandakan panjang membuat volume menjadi 48 cm³. Menggandakan ketiga ukuran membuat volume menjadi 2³ × 24 = 192 cm³.",
      soal: "Panjang balok dilipatduakan, lebarnya naik 50%, dan tingginya menjadi separuh. Berapa volume barunya dibandingkan semula?",
      pilihan: ["Sama besar","1,5 kali","3 kali"],
      benar: 1,
      pembahasan: "Faktor perubahan volume adalah 2 × 1,5 × 0,5 = 1,5. Perubahan panjang dan tinggi saling meniadakan."
    },
    kuliah: {
      judul: "Diferensial volume",
      ringkasan: "Perkirakan perubahan volume balok ketika dua ukuran berubah bersamaan.",
      pengantar: "Untuk balok berukuran p, ℓ, t dan perubahan kecil, diferensial totalnya dV = ℓt dp + pt dℓ + pℓ dt. Setiap koefisien menyatakan sensitivitas volume terhadap satu ukuran dengan dua ukuran lain tetap.",
      contoh: "Untuk V = pℓt, turunan parsial ∂V/∂p = ℓt. Jika lebar 3 cm dan tinggi 2 cm, tambahan panjang 0,1 cm menambah volume 0,6 cm³. Jika lebar juga berubah, tambahkan kontribusi pt dℓ untuk memperoleh pendekatan orde pertama.",
      soal: "Jika p = 4 cm, ℓ = 3 cm dan t = 2 cm, perkirakan dV saat p bertambah 0,1 cm dan ℓ berkurang 0,1 cm dengan t tetap.",
      pilihan: ["−0,2 cm³","0 cm³","1,4 cm³"],
      benar: 0,
      pembahasan: "dV = 3 × 2 × 0,1 + 4 × 2 × (−0,1) = −0,2 cm³. Hasil ini mengabaikan suku hasil kali dua perubahan kecil."
    }
  },
  {
    id: "wujud-air",
    bidang: "kimia",
    judul: "Tiga wujud air",
    gambar: "ilustrasi/es.webp",
    alt: "Model bongkahan es dengan tetesan air di sekelilingnya.",
    simulasi: "kimia/",
    aksi: "Amati perubahan wujud",
    sd: {
      judul: "Es, air, dan uap",
      ringkasan: "Ikuti perubahan es menjadi air cair dan uap air di sekitar kita.",
      pengantar: "Es batu adalah air yang berwujud padat. Di dalam gelas, air cair mengikuti bentuk tempatnya. Air juga dapat menjadi gas yang disebut uap air. Ketiganya adalah wujud berbeda dari zat yang sama.",
      contoh: "Es yang dibiarkan di meja mencair. Air di permukaan meja bisa menguap perlahan. Uap air tidak terlihat. Kabut putih yang tampak di atas air panas terdiri dari tetesan air kecil.",
      soal: "Apa nama perubahan dari es menjadi air cair?",
      pilihan: ["Menguap","Mencair","Membeku"],
      benar: 1,
      pembahasan: "Perubahan zat padat menjadi cair disebut mencair. Membeku adalah kebalikannya."
    },
    smp: {
      judul: "Gerak molekul air",
      ringkasan: "Hubungkan gerak molekul dengan bentuk es, air cair, dan uap.",
      pengantar: "Model partikel menggambarkan zat sebagai kumpulan bagian yang sangat kecil. Pada air, bagian itu disebut molekul H₂O. Perubahan wujud mengubah jarak dan gerak molekul, sedangkan susunan atom dalam tiap molekul tetap.",
      contoh: "Molekul dalam es bergetar di sekitar posisi tetap. Dalam air cair, molekul berdekatan tetapi dapat bergeser. Dalam gas, molekul bergerak lebih bebas dan menyebar ke seluruh wadah.",
      soal: "Wujud mana yang mengisi seluruh ruang yang tersedia?",
      pilihan: ["Es","Air cair","Uap air"],
      benar: 2,
      pembahasan: "Di dalam gas, molekul tersebar dan bergerak bebas. Karena itu uap air dapat memenuhi seluruh wadah."
    },
    sma: {
      judul: "Mengapa es mengapung",
      ringkasan: "Telusuri peran ikatan hidrogen dalam struktur es dan air cair.",
      pengantar: "Massa jenis ρ adalah massa dibagi volume. Pada massa yang sama, zat yang partikelnya membentuk susunan lebih renggang memiliki volume lebih besar dan massa jenis lebih rendah.",
      contoh: "Pada tekanan biasa, ikatan hidrogen membentuk kisi terbuka dalam es. Akibatnya, massa jenis es lebih kecil daripada air cair di dekat titik beku. Itulah sebabnya es mengapung.",
      soal: "Es bermassa 92 g mencair seluruhnya. Jika massa jenis es 0,92 g/cm³ dan air 1,00 g/cm³, bagaimana perubahan volumenya?",
      pilihan: ["Turun 8 cm³","Naik 8 cm³","Tetap"],
      benar: 0,
      pembahasan: "Massa tetap 92 g. Volume es 92 ÷ 0,92 = 100 cm³ dan volume air 92 ÷ 1 = 92 cm³. Volume turun 8 cm³."
    },
    kuliah: {
      judul: "Kesetimbangan cair dan uap",
      ringkasan: "Tinjau kesetimbangan dinamis antara air cair dan uapnya.",
      pengantar: "Pada suhu tetap, uap air yang setimbang dengan air cair murni memiliki tekanan jenuh tertentu. Dalam pendekatan gas ideal, memperbesar ruang uap secara mendadak menurunkan tekanan parsial uap sebelum sempat terjadi pertukaran massa.",
      contoh: "Dalam wadah tertutup berisi air dan uapnya, molekul terus berpindah antarfase. Saat setimbang, laju penguapan sama dengan laju pengembunan. Jika tekanan uap melampaui tekanan jenuh, lebih banyak molekul kembali ke cairan hingga kesetimbangan tercapai.",
      soal: "Ruang uap dalam sistem setimbang digandakan pada suhu tetap. Jika air cair tetap tersisa, apa yang terjadi setelah pemuaian?",
      pilihan: ["Uap mengembun hingga tekanannya turun lagi","Ada penguapan neto hingga tekanan kembali ke nilai awal","Tekanan akhir tetap separuh tekanan awal"],
      benar: 1,
      pembahasan: "Tekanan awal turun di bawah tekanan jenuh. Air menguap secara neto hingga tekanan jenuh semula tercapai pada suhu yang sama."
    }
  },
  {
    id: "turbin-angin",
    bidang: "energi",
    judul: "Turbin angin",
    gambar: "ilustrasi/angin.webp",
    alt: "Dua turbin angin di atas hamparan rumput Bumi Kecil.",
    simulasi: "turbin.html",
    aksi: "Putar animasi turbin",
    sd: {
      judul: "Dari angin menjadi listrik",
      ringkasan: "Ikuti perjalanan energi dari angin yang bergerak sampai menjadi listrik.",
      pengantar: "Angin yang mengalir melewati bilah membuat rotor berputar. Putaran itu menggerakkan generator yang mengubah energi mekanik menjadi energi listrik.",
      contoh: "Perhatikan tiga bilah pada turbin. Saat angin bertiup, bilah dan pusatnya berputar bersama. Generator di bagian atas menara memanfaatkan putaran itu untuk menghasilkan listrik.",
      soal: "Bagian apa yang menghasilkan listrik dari putaran?",
      pilihan: ["Menara","Bilah","Generator"],
      benar: 2,
      pembahasan: "Bilah menangkap energi angin. Generator mengubah energi putaran menjadi energi listrik."
    },
    smp: {
      judul: "Daya dan energi turbin",
      ringkasan: "Bedakan daya turbin dan energi yang dihasilkan selama beberapa jam.",
      pengantar: "Daya adalah laju perubahan energi. Satu kilowatt-jam (kWh) menyatakan energi yang dihasilkan oleh daya 1 kilowatt selama 1 jam. Untuk daya tetap, energi adalah daya dikali waktu.",
      contoh: "Jika sebuah turbin menghasilkan daya tetap 2 kW selama 3 jam, energi yang dihasilkan adalah 2 kW × 3 jam = 6 kWh.",
      soal: "Berapa energi selama 5 jam dengan daya tetap 2 kW?",
      pilihan: ["10 kWh","7 kWh","10 kW"],
      benar: 0,
      pembahasan: "Kalikan 2 kW dengan 5 jam untuk memperoleh 10 kWh. Satuan kW saja menyatakan daya."
    },
    sma: {
      judul: "Luas sapuan rotor",
      ringkasan: "Selidiki pengaruh panjang bilah terhadap luas sapuan rotor.",
      pengantar: "Bayangkan jejak ujung bilah selama satu putaran penuh. Daerah yang dilalui berbentuk lingkaran. Jika pusat rotor tetap, perubahan panjang jari-jari berpengaruh kuadrat terhadap luas yang menangkap aliran udara.",
      contoh: "Ujung bilah menyapu lingkaran seluas πr². Jika jari-jari rotor menjadi dua kali lipat, luas sapuannya menjadi empat kali lipat. Pada kecepatan angin tetap, daya angin yang melewati area itu juga menjadi empat kali lipat.",
      soal: "Jika jari-jari rotor diperbesar 50%, berapa persen kenaikan luas sapuan?",
      pilihan: ["50%","125%","225%"],
      benar: 1,
      pembahasan: "Rasio jari-jari menjadi 1,5 sehingga luas menjadi 1,5² = 2,25 kali. Kenaikannya 2,25 − 1 = 1,25 atau 125%."
    },
    kuliah: {
      judul: "Daya angin yang berubah",
      ringkasan: "Hitung daya kinetik angin yang melintasi bidang rotor.",
      pengantar: "Daya kinetik aliran udara bergantung pada massa jenis ρ, luas sapuan A, dan kecepatan angin v. Karena daya tidak linear terhadap v, menghitung daya dari kelajuan rata-rata dapat menghasilkan perkiraan yang bias.",
      contoh: "Laju massa udara yang melintasi luas A adalah ρAv. Energi kinetik tiap satuan massa adalah v²/2, sehingga daya angin P = ½ρAv³. Daya keluaran turbin hanya sebagian dari daya ini.",
      soal: "Angin bertiup 4 m/s dan 8 m/s dalam dua selang waktu sama panjang. Jika ρ dan A tetap, berapa rasio daya angin rata-rata terhadap daya pada 6 m/s?",
      pilihan: ["1","3/4","4/3"],
      benar: 2,
      pembahasan: "Faktor ½ρA saling menghilangkan. Rasio daya rata-rata terhadap daya pada laju rata-rata adalah (4³ + 8³)/(2 × 6³) = 288/216 = 4/3."
    }
  },
  {
    id: "sel-hewan",
    bidang: "biologi",
    judul: "Sel hewan",
    gambar: "sel-hewan.webp",
    alt: "Irisan sel hewan dengan inti ungu dan beberapa organel di dalam membran.",
    simulasi: "biologi/",
    aksi: "Jelajahi organel dalam 3D",
    sd: {
      judul: "Bagian sel hewan",
      ringkasan: "Cari inti sel dan kenali bagian yang mengatur keluar masuknya zat.",
      pengantar: "Tubuh kita tersusun dari bagian kecil yang disebut sel. Pada gambar sel hewan, carilah bagian ungu di dekat tengah. Itulah inti sel. Di sekeliling seluruh sel ada lapisan tipis bernama membran.",
      contoh: "Perhatikan batas luar sel. Membran ini bisa dilalui beberapa zat. Di dalam sel, inti menyimpan petunjuk yang membantu sel tumbuh dan bekerja.",
      soal: "Bagian mana yang mengatur keluar masuknya zat?",
      pilihan: ["Membran","Inti","Badan Golgi"],
      benar: 0,
      pembahasan: "Membran membatasi sel dan mengatur zat yang bisa masuk atau keluar."
    },
    smp: {
      judul: "Energi untuk sel otot",
      ringkasan: "Hubungkan aktivitas sel otot dengan banyaknya mitokondria.",
      pengantar: "Saat otot bekerja, sel otot memakai molekul pembawa energi bernama ATP. Dalam kondisi cukup oksigen, mitokondria membantu menghasilkan sebagian besar ATP dari zat makanan.",
      contoh: "Sel otot membutuhkan energi untuk berkontraksi. Di mitokondria, energi dari zat makanan digunakan untuk membentuk ATP. Sel dapat menggunakan ATP untuk melakukan kerja.",
      soal: "Dua sel berukuran sama. Sel A aktif berkontraksi sepanjang hari, sedangkan B jarang berkontraksi. Sel mana yang diperkirakan mempunyai lebih banyak mitokondria?",
      pilihan: ["Sel B","Sel A","Jumlahnya pasti sama"],
      benar: 1,
      pembahasan: "Sel yang membutuhkan banyak ATP untuk bekerja dalam waktu lama umumnya memiliki banyak mitokondria."
    },
    sma: {
      judul: "Jalur sekresi protein",
      ringkasan: "Ikuti perjalanan protein dari tempat pembentukannya hingga keluar sel.",
      pengantar: "Sel penghasil protein untuk diekspor memakai beberapa organel secara berurutan. Protein dikemas dalam kantong kecil bermembran yang disebut vesikel. Vesikel dapat berpindah dan menyatu dengan membran tujuan.",
      contoh: "Protein untuk disekresikan dapat dibuat oleh ribosom pada retikulum endoplasma kasar. Vesikel membawanya ke badan Golgi untuk diproses dan disortir sebelum dikirim ke membran sel.",
      soal: "Jika vesikel dari retikulum endoplasma terbentuk tetapi gagal menyatu dengan Golgi, di mana protein yang dibawanya menumpuk?",
      pilihan: ["Di luar sel","Di dalam inti","Di vesikel sebelum Golgi"],
      benar: 2,
      pembahasan: "Protein sudah keluar dari retikulum endoplasma, tetapi belum dapat masuk ke Golgi. Akibatnya protein terkumpul di vesikel pengangkut."
    },
    kuliah: {
      judul: "Gradien proton dan ATP",
      ringkasan: "Hubungkan struktur membran dalam mitokondria dengan sintesis ATP.",
      pengantar: "Membran dalam mitokondria memisahkan dua ruang dengan konsentrasi proton dan potensial listrik berbeda. Selisih elektrokimia ini dapat mendorong proton melalui ATP sintase. Besarnya gradien dipengaruhi laju pemompaan dan aliran balik.",
      contoh: "Rantai transpor elektron memindahkan proton dari matriks ke ruang antarmembran. Aliran proton kembali ke matriks melalui ATP sintase menyediakan energi untuk membentuk ATP.",
      soal: "Dalam model dengan laju pemompaan tetap, apa akibat bertambahnya kebocoran proton melewati membran tanpa melalui ATP sintase?",
      pilihan: ["Gradien menguat dan produksi ATP naik","Gradien melemah dan produksi ATP turun","Gradien tetap karena jumlah proton total sama"],
      benar: 1,
      pembahasan: "Proton kembali melalui jalur lain sehingga gradien melemah. Dengan pemompaan tetap, lebih sedikit energi tersedia untuk sintesis ATP."
    }
  },
  {
    id: "orbit-planet",
    bidang: "fisika",
    judul: "Orbit planet",
    gambar: "ilustrasi/orbit.webp",
    alt: "Ilustrasi dua planet dan lintasan mereka mengelilingi Matahari. Ukuran dan jarak tidak berskala.",
    simulasi: "../simply-tech/orbita.html",
    aksi: "Bandingkan orbit planet",
    sd: {
      judul: "Setahun mengelilingi Matahari",
      ringkasan: "Bedakan gerak Bumi berputar pada porosnya dan mengelilingi Matahari.",
      pengantar: "Planet bergerak mengelilingi Matahari pada lintasan yang disebut orbit. Gerak mengelilingi Matahari disebut revolusi. Satu putaran penuh menentukan panjang satu tahun bagi planet itu.",
      contoh: "Coba berputar di tempat. Itu menyerupai rotasi. Sekarang berjalanlah mengitari sebuah kursi. Satu putaran mengitari kursi menyerupai satu revolusi.",
      soal: "Bumi menempuh satu revolusi dalam waktu sekitar berapa lama?",
      pilihan: ["Satu hari","Satu tahun","Satu bulan"],
      benar: 1,
      pembahasan: "Satu putaran Bumi mengelilingi Matahari memerlukan sekitar satu tahun. Satu hari berkaitan dengan putaran pada porosnya."
    },
    smp: {
      judul: "Tahun di planet lain",
      ringkasan: "Gunakan lama satu tahun di dua planet untuk membandingkan jumlah orbitnya.",
      pengantar: "Panjang satu tahun adalah waktu yang diperlukan planet untuk menyelesaikan satu orbit. Untuk membandingkan dua planet, nyatakan periode keduanya dalam satuan yang sama.",
      contoh: "Mars mengorbit lebih jauh dari Matahari daripada Bumi. Jalurnya lebih panjang dan kelajuan orbit rata-ratanya lebih kecil, sehingga satu tahun di Mars berlangsung lebih lama.",
      soal: "Planet P mengorbit dalam 8 bulan dan Q dalam 12 bulan. Berapa putaran masing-masing setelah 24 bulan?",
      pilihan: ["P dua dan Q tiga","P tiga dan Q dua","Keduanya dua"],
      benar: 1,
      pembahasan: "Selama 24 bulan, P mengelilingi bintang 24 ÷ 8 = 3 kali dan Q sebanyak 24 ÷ 12 = 2 kali."
    },
    sma: {
      judul: "Hukum ketiga Kepler",
      ringkasan: "Hitung periode revolusi dengan hukum ketiga Kepler.",
      pengantar: "Kuadrat periode orbit planet sebanding dengan pangkat tiga sumbu semimayor orbitnya untuk planet yang mengitari bintang yang sama dengan massa planet yang dapat diabaikan. Sumbu semimayor adalah setengah panjang sumbu terpanjang elips.",
      contoh: "Untuk planet yang mengitari Matahari, jika sumbu semimayor a diukur dalam satuan astronomi dan periode T dalam tahun Bumi, berlaku pendekatan T² = a³. Bila a = 4, maka T = √64 = 8 tahun.",
      soal: "Berapa periode jika a = 9 satuan astronomi?",
      pilihan: ["27 tahun","9 tahun","81 tahun"],
      benar: 0,
      pembahasan: "T² = 9³ = 729. Ambil akar positif karena periode adalah selang waktu, sehingga T = 27 tahun."
    },
    kuliah: {
      judul: "Dinamika orbit lingkaran",
      ringkasan: "Turunkan hubungan antara kelajuan orbit lingkaran dan jari-jarinya.",
      pengantar: "Pada orbit lingkaran, gravitasi menyediakan gaya sentripetal. Gunakan G untuk konstanta gravitasi, M untuk massa pusat, m untuk massa planet dan r untuk jari-jari orbit. Perhatikan besaran mana yang saling menghilangkan.",
      contoh: "Untuk orbit lingkaran di sekitar massa M yang dominan, GMm/r² = mv²/r. Maka v = √(GM/r). Pada jari-jari empat kali lebih besar, kelajuan menjadi setengah.",
      soal: "Bandingkan dua orbit lingkaran. Jika massa pusat kedua 2 kali dan jari-jari orbitnya 8 kali yang pertama, berapa v₂/v₁?",
      pilihan: ["1/4","1/2","2"],
      benar: 1,
      pembahasan: "Kuadrat kelajuan sebanding dengan M/r. Rasio kelajuannya √(2/8) = 1/2. Pembesaran massa dan jari-jari memberi pengaruh berlawanan."
    }
  },
  {
    id: "lapisan-balok",
    bidang: "matematika",
    judul: "Lapisan balok",
    gambar: "ilustrasi/lapisan.webp",
    alt: "Dua lapisan berwarna berbeda yang masing-masing terdiri atas 12 kubus.",
    simulasi: "matematika/",
    aksi: "Susun lapisan balok",
    sd: {
      judul: "Menambah lapisan kubus",
      ringkasan: "Hitung kebutuhan kubus tambahan jika balok dibuat lebih tinggi.",
      pengantar: "Bayangkan balok sebagai tumpukan lapisan yang sama. Jika alasnya tetap, menambah satu lapisan berarti menambahkan sejumlah kubus yang sama setiap kali.",
      contoh: "Satu lapisan memuat 4 × 3 = 12 kubus. Jika dua lapisan sudah berisi 24 kubus, menambahkan satu lapisan membutuhkan 12 kubus lagi.",
      soal: "Berapa kubus tambahan untuk dua lapisan baru?",
      pilihan: ["12","36","24"],
      benar: 2,
      pembahasan: "Tambahkan dua kelompok yang masing-masing berisi 12 kubus, sehingga diperlukan 24 kubus lagi."
    },
    smp: {
      judul: "Perubahan tinggi dan volume",
      ringkasan: "Tentukan tambahan volume ketika tinggi balok bertambah.",
      pengantar: "Untuk balok dengan luas alas tetap, setiap tambahan tinggi menghasilkan volume tambahan yang sebanding. Kalikan luas alas dengan selisih tinggi akhir dan awal.",
      contoh: "Sebuah kotak memiliki alas seluas 15 cm². Setiap kenaikan tinggi 1 cm menambah volume 15 cm³. Jika tinggi bertambah 2 cm, pertambahan volumenya 30 cm³.",
      soal: "Berapa tambahan volume untuk kenaikan tinggi 3 cm?",
      pilihan: ["45 cm³","30 cm³","18 cm³"],
      benar: 0,
      pembahasan: "Luas alas 15 cm² dikali penambahan tinggi 3 cm menghasilkan 45 cm³. Yang ditanyakan hanya bagian tambahan."
    },
    sma: {
      judul: "Fungsi volume bertingkat",
      ringkasan: "Nyatakan volume tumpukan sebagai fungsi banyaknya lapisan.",
      pengantar: "Banyaknya lapisan utuh merupakan bilangan bulat. Jika volume awal V₀ dan tambahan volume tiap lapisan b, maka volume setelah n lapisan baru mengikuti fungsi linear V(n) = V₀ + bn.",
      contoh: "Balok awal bervolume 24 cm³. Setiap lapisan baru menambah 12 cm³. Setelah n lapisan tambahan, volumenya V(n) = 24 + 12n. Untuk n = 2, hasilnya 48 cm³.",
      soal: "Dengan V(n) = 24 + 12n dalam cm³ dan batas 100 cm³, berapa lapisan utuh paling banyak yang boleh ditambahkan?",
      pilihan: ["5","6","7"],
      benar: 1,
      pembahasan: "Selisih terhadap volume awal adalah 100 − 24 = 76 cm³. Enam lapisan menambah 72 cm³, sedangkan tujuh menambah 84 cm³ sehingga melewati batas."
    },
    kuliah: {
      judul: "Integral luas penampang",
      ringkasan: "Hubungkan penjumlahan volume irisan dengan integral luas penampang.",
      pengantar: "Pada balok, luas penampang horizontal A(z) tetap untuk tiap ketinggian z. Untuk benda yang melebar atau menyempit, ganti hasil kali luas dan tinggi dengan integral A(z) terhadap z dari dasar hingga puncak.",
      contoh: "Irisan tipis setebal Δz dengan luas penampang A(z) berkontribusi sekitar A(z)Δz. Untuk luas tetap 12 cm² dan tinggi 5 cm, integral luas dari 0 sampai 5 memberikan 60 cm³.",
      soal: "Benda memiliki luas penampang A(z) = 12 − z² dalam cm² dengan z dalam cm. Berapa volumenya dari z = 0 sampai z = 3?",
      pilihan: ["36 cm³","18 cm³","27 cm³"],
      benar: 2,
      pembahasan: "Antiturunan dari 12 − z² adalah 12z − z³/3. Selisih nilai pada 3 dan 0 adalah 36 − 9 = 27 cm³."
    }
  },
  {
    id: "molekul-air",
    bidang: "kimia",
    judul: "Molekul air",
    gambar: "ilustrasi/molekul.webp",
    alt: "Empat model molekul air. Setiap bola biru terhubung dengan dua bola putih.",
    simulasi: "kimia/",
    aksi: "Jelajahi model molekul",
    sd: {
      judul: "Menyusun molekul air",
      ringkasan: "Hitung bola putih dan biru untuk mengetahui susunan satu molekul air.",
      pengantar: "Rumus H₂O menunjukkan bahwa satu molekul air tersusun dari dua atom hidrogen dan satu atom oksigen. Pada gambar ini, hidrogen berwarna putih dan oksigen berwarna biru.",
      contoh: "Ambil satu kelompok bola. Dua bola putih dan satu bola biru membentuk satu molekul. Jika kita mengambil dua kelompok, ada empat bola putih dan dua bola biru.",
      soal: "Ada berapa atom dalam satu molekul air?",
      pilihan: ["3","2","1"],
      benar: 0,
      pembahasan: "Hitung dua bola putih dan satu bola biru dalam satu kelompok. Jumlahnya tiga atom."
    },
    smp: {
      judul: "Membaca rumus H₂O",
      ringkasan: "Baca rumus H₂O untuk menentukan perbandingan jumlah atom.",
      pengantar: "Huruf H melambangkan hidrogen dan O melambangkan oksigen. Angka kecil di kanan bawah suatu lambang menyatakan banyak atom unsur tersebut di satu molekul.",
      contoh: "Angka kecil 2 berlaku untuk H. Lambang O tanpa angka berarti satu atom oksigen. Jadi, lima molekul air memiliki sepuluh atom hidrogen dan lima atom oksigen.",
      soal: "Berapa atom hidrogen dalam delapan molekul air?",
      pilihan: ["8","16","24"],
      benar: 1,
      pembahasan: "Dalam 8 molekul terdapat 8 × 2 = 16 atom hidrogen. Ada pula 8 atom oksigen."
    },
    sma: {
      judul: "Mengapa air bersifat polar",
      ringkasan: "Jelaskan mengapa molekul air yang berbentuk bengkok bersifat polar.",
      pengantar: "Perbedaan kemampuan atom menarik elektron membuat dua ujung ikatan memiliki muatan parsial berbeda. Untuk menentukan polaritas molekul, perhatikan juga arah setiap dipol ikatan dan bentuk molekul.",
      contoh: "Oksigen menarik elektron ikatan lebih kuat daripada hidrogen. Karena kedua ikatan O–H membentuk sudut, vektor dipolnya tidak saling meniadakan. Sisi oksigen bermuatan parsial negatif.",
      soal: "Bayangkan model H–O–H yang lurus dengan dua ikatan polar sama kuat. Apa yang terjadi pada dipol totalnya?",
      pilihan: ["Dua kali dipol satu ikatan","Sama dengan satu dipol ikatan","Nol karena arahnya berlawanan"],
      benar: 2,
      pembahasan: "Dua vektor yang sama besar dan berlawanan arah menghasilkan resultan nol. Setiap ikatan masih polar, tetapi model molekul lurus itu tidak memiliki dipol total."
    },
    kuliah: {
      judul: "Vektor dipol molekul",
      ringkasan: "Gunakan penjumlahan vektor untuk memodelkan dipol molekul air.",
      pengantar: "Dalam model dua dipol ikatan identik, vektor resultan terletak pada garis bagi sudut ikatan. Uraikan tiap vektor menjadi komponen sejajar dan tegak lurus terhadap garis tersebut untuk menaksir sudut dari besar resultan.",
      contoh: "Anggap kedua ikatan memiliki momen dipol sama besar μ dan membentuk sudut θ. Komponen tegak lurus garis bagi saling meniadakan. Resultan sepanjang garis bagi adalah 2μ cos(θ/2).",
      soal: "Dua vektor dipol ikatan masing-masing memiliki besar μ. Jika besar resultannya √2 μ, berapa sudut antara kedua vektor?",
      pilihan: ["90°","45°","120°"],
      benar: 0,
      pembahasan: "Dari √2 μ = 2μ cos(θ/2) diperoleh cos(θ/2) = √2/2. Maka θ/2 = 45° dan θ = 90°. Angka ini hanya untuk model hipotetis."
    }
  },
  {
    id: "surya-termal",
    bidang: "energi",
    judul: "Panas Matahari",
    gambar: "bangunan/pembangkit-surya.webp",
    alt: "Ilustrasi pembangkit surya termal dengan deretan cermin dan menara penerima.",
    simulasi: "../simply-tech/csp.html",
    aksi: "Jelajahi pembangkit surya",
    sd: {
      judul: "Cermin dan panas Matahari",
      ringkasan: "Ikuti cahaya dari cermin hingga panasnya membantu menghasilkan listrik.",
      pengantar: "Cermin dapat mengubah arah cahaya. Di pembangkit listrik surya jenis menara, banyak cermin mengarahkan cahaya ke satu tempat. Bagian yang menerima cahaya itu menjadi panas.",
      contoh: "Bayangkan banyak cermin menghadap ke satu menara. Setiap cermin memantulkan cahaya ke penerima di puncaknya. Di sanalah energi cahaya berubah menjadi panas.",
      soal: "Apa tugas cermin di pembangkit ini?",
      pilihan: ["Menyimpan uap","Memantulkan cahaya","Memutar turbin"],
      benar: 1,
      pembahasan: "Cermin memantulkan cahaya ke penerima di menara sehingga energi cahaya terkumpul di sana."
    },
    smp: {
      judul: "Perubahan energi di menara surya",
      ringkasan: "Susun urutan perubahan energi di pembangkit surya termal.",
      pengantar: "Pada pembangkit surya termal, panas yang terkumpul di menara digunakan untuk membuat uap. Turbin berputar saat uap melewatinya. Turbin tersambung ke generator yang menghasilkan listrik.",
      contoh: "Cahaya memanaskan fluida di penerima. Kalor digunakan untuk menghasilkan uap. Gerakan uap memutar turbin, lalu generator mengubah energi putaran menjadi listrik.",
      soal: "Urutan perubahan energi manakah yang sesuai dengan pembangkit ini?",
      pilihan: ["Cahaya → listrik → panas → gerak","Gerak → cahaya → panas → listrik","Cahaya → panas → gerak → listrik"],
      benar: 2,
      pembahasan: "Energi cahaya menjadi panas, lalu energi gerak pada turbin, dan akhirnya listrik pada generator."
    },
    sma: {
      judul: "Kalor pada fluida pembawa panas",
      ringkasan: "Hitung energi panas yang tersimpan ketika suhu suatu fluida naik.",
      pengantar: "Kalor jenis c menyatakan energi yang diperlukan untuk menaikkan suhu satu satuan massa zat sebesar satu derajat. Jika tidak terjadi perubahan fase, kalor yang diterima fluida dipengaruhi massa, kalor jenis, dan selisih suhu.",
      contoh: "Tanpa perubahan fase dan dengan kalor jenis tetap, Q = mcΔT. Dalam contoh sederhana, 2 kg fluida dengan kalor jenis 1,5 kJ/(kg·°C) dipanaskan 10 °C. Kalor yang diserap adalah 30 kJ.",
      soal: "Dari 60 kJ energi masuk, 80% diserap oleh 2 kg fluida dengan kalor jenis 1,5 kJ/(kg·°C). Berapa kenaikan suhunya?",
      pilihan: ["16 °C","20 °C","24 °C"],
      benar: 0,
      pembahasan: "Fluida menerima 0,8 × 60 = 48 kJ. Kenaikan suhu adalah 48 ÷ (2 × 1,5) = 16 °C."
    },
    kuliah: {
      judul: "Neraca energi pembangkit",
      ringkasan: "Hitung efisiensi neto untuk dua periode dengan beban dan efisiensi bruto berbeda.",
      pengantar: "Efisiensi listrik neto membandingkan energi listrik yang dapat disalurkan dengan energi termal yang masuk. Hitung keluaran bruto tiap periode, kurangi konsumsi peralatan bantu, lalu jumlahkan energi tiap periode sebelum membentuk rasio.",
      contoh: "Untuk daya termal masuk 100 MW dan efisiensi konversi 35%, daya listrik bruto adalah 35 MW. Jika pompa dan peralatan bantu memakai 3 MW, daya netonya 32 MW.",
      soal: "Selama 2 jam daya termal 100 MW dengan efisiensi bruto 35%. Selama 1 jam berikutnya daya termal 50 MW dengan efisiensi bruto 30%. Jika beban bantu tetap 3 MW, berapa efisiensi neto keseluruhan?",
      pilihan: ["32,5%","30,4%","34%"],
      benar: 1,
      pembahasan: "Listrik neto total (35 − 3) × 2 + (15 − 3) × 1 = 76 MWh. Energi termal total 100 × 2 + 50 × 1 = 250 MWh. Efisiensi neto 76/250 = 30,4%."
    }
  }
];
