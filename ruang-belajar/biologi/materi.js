'use strict';
// Order the explanations from SD through university, keeping one model for all four levels.
const structures = {
  all: { name: 'Semua bagian', title: 'Dua jenis sel', text: [
    'Sel adalah bagian kecil penyusun makhluk hidup. Kedua sel ini memiliki kulit tipis yang disebut membran dan bagian bernama inti. Coba pilih inti sel pada salah satu model.',
    'Sel daun dan sel hewan sama-sama memiliki inti, sitoplasma, membran, dan mitokondria. Pilih bagian yang sama untuk menemukannya pada kedua model.',
    'Keduanya sel eukariotik dengan organel bermembran. Bandingkan struktur yang mendukung fotosintesis pada daun dengan struktur yang digunakan kedua sel untuk respirasi.',
    'Kompartementasi memungkinkan reaksi yang berbeda berlangsung di lingkungan yang berbeda. Bandingkan sistem endomembran dan mitokondria yang dimiliki keduanya dengan plastida serta vakuola sentral pada sel daun.'
  ] },
  differences: { name: 'Perbedaan', title: 'Apa yang berbeda?', text: [
    'Cari lapisan tebal di tepi sel daun, kloroplas hijau, dan kantong besar berisi cairan. Sel hewan ini memiliki batas luar yang lebih lentur.',
    'Pada sel daun, dinding sel, kloroplas, dan vakuola sentral terlihat jelas. Sel hewan tidak memiliki dinding sel atau kloroplas. Sepasang sentriol terlihat di dekat intinya.',
    'Dinding sel dan tekanan isi vakuola membantu daun tetap tegak. Kloroplas menangkap energi cahaya. Pada sel hewan yang dimodelkan, sepasang sentriol merupakan bagian dari sentrosom.',
    'Sel daun tumbuhan berbunga memiliki dinding primer kaya selulosa, plastida fotosintetik, dan vakuola yang dibatasi tonoplas. Pada banyak sel hewan, sentrosom mengandung sepasang sentriol. Organel yang tampak bergantung pada jenis dan tahap perkembangan sel.'
  ] },
  wall: { name: 'Dinding sel', color: '#528154', in: 'plant', text: [
    'Lapisan tebal di luar membran sel daun ini membantu menjaga bentuk dan melindungi sel. Sel hewan tidak punya dinding sel.',
    'Dinding sel tumbuhan banyak mengandung selulosa. Lapisan ini menyokong sel, sedangkan membran di sebelah dalam mengatur pertukaran zat.',
    'Dinding menahan tekanan dari isi sel ketika air masuk. Bersama vakuola yang terisi air, dinding membantu jaringan tumbuhan tetap tegak.',
    'Mikrofibril selulosa dalam matriks polisakarida memperkuat dinding primer. Orientasi serat ikut menentukan arah pemuaian sel ketika ada tekanan turgor.'
  ] },
  chloroplast: { name: 'Kloroplas', color: '#64b45f', in: 'plant', text: [
    'Di bagian hijau ini, sel daun menggunakan cahaya untuk membantu membuat makanan. Sel hewan tidak memiliki kloroplas.',
    'Kloroplas mengandung klorofil yang menyerap cahaya untuk fotosintesis. Kloroplas banyak dijumpai pada sel daun yang terkena cahaya. Tidak semua sel tumbuhan memilikinya.',
    'Di dalam kloroplas, membran tilakoid membentuk tumpukan yang disebut grana. Reaksi terang berlangsung pada membran ini, sedangkan siklus Calvin berlangsung di stroma.',
    'Aliran elektron pada membran tilakoid membentuk gradien proton untuk sintesis ATP serta menghasilkan NADPH. Siklus Calvin menggunakan keduanya untuk mengikat karbon di stroma.'
  ] },
  vacuole: { name: 'Vakuola sentral', color: '#61b9bf', in: 'plant', text: [
    'Kantong besar di tengah sel daun menyimpan air. Saat kantong terisi, sel menjadi lebih kokoh. Sel hewan ini tidak memiliki kantong tengah sebesar itu.',
    'Vakuola sentral menyimpan air dan zat terlarut. Pada sel tumbuhan dewasa, ukurannya dapat mendorong inti dan sitoplasma ke tepi. Sel hewan dapat memiliki kantong kecil.',
    'Air yang masuk ke vakuola melalui osmosis meningkatkan tekanan turgor. Membran vakuola disebut tonoplas dan memisahkan isinya dari sitoplasma.',
    'Pompa proton pada tonoplas menghasilkan gradien yang mendukung transpor zat terlarut. Perbedaan potensial air memengaruhi volume vakuola dan tekanan turgor sel.'
  ] },
  centriole: { name: 'Sentriol', color: '#c49c45', in: 'animal', text: [
    'Dua tabung kecil dekat inti ini menjadi bagian dari pusat pengatur serat di sel hewan. Serat itu membantu sel saat membelah.',
    'Pada model sel hewan ini terdapat sepasang sentriol di dekat inti. Sel daun tumbuhan berbunga umumnya tidak memiliki sentriol, tetapi tetap dapat membelah.',
    'Sepasang sentriol terletak di dalam sentrosom pada banyak sel hewan. Sentrosom membantu mengatur mikrotubulus, termasuk pada pembentukan gelendong pembelahan.',
    'Dinding sentriol tersusun atas sembilan triplet mikrotubulus. Pada sentrosom sel hewan, bahan perisentriolar di sekitarnya berperan penting dalam nukleasi mikrotubulus.'
  ] },
  membrane: { name: 'Membran sel', color: '#cd8460', in: 'both', text: [
    'Sel tumbuhan dan sel hewan sama-sama memiliki selaput tipis yang mengatur apa yang masuk dan keluar. Pada sel daun, carilah selaput ini tepat di dalam dinding sel.',
    'Membran bersifat selektif. Sebagian zat mudah melewatinya, sementara zat lain memerlukan bantuan protein. Dinding sel tumbuhan berada di luarnya.',
    'Lapisan ganda fosfolipid dan protein membran mengatur pertukaran zat melalui difusi, osmosis, serta transpor aktif pada kedua jenis sel.',
    'Inti hidrofobik lapisan ganda menjadi penghalang bagi ion. Kanal, pembawa, dan pompa mengatur fluks melintasi membran sesuai gradien elektrokimia dan ketersediaan energi.'
  ] },
  nucleus: { name: 'Inti sel', color: '#9973ad', in: 'both', text: [
    'Bagian ungu ini menyimpan petunjuk yang dipakai sel untuk tumbuh dan bekerja. Pada sel daun, inti berada di tepi karena bagian tengahnya diisi vakuola.',
    'Inti menyimpan sebagian besar DNA sel. Bulatan lebih gelap di dalam inti adalah nukleolus, tempat awal pembentukan bagian-bagian ribosom.',
    'Selubung inti memisahkan DNA dari sitoplasma. Pori inti memungkinkan pertukaran molekul, termasuk RNA yang akan digunakan untuk membuat protein.',
    'Selubung inti bermembran ganda dan tersambung dengan retikulum endoplasma. Kompleks pori inti menyeleksi lalu lintas makromolekul antara nukleoplasma dan sitosol.'
  ] },
  mitochondrion: { name: 'Mitokondria', color: '#cf7958', in: 'both', text: [
    'Kedua sel memakai mitokondria untuk memperoleh energi yang dapat digunakan dari makanan. Sel tumbuhan juga membutuhkannya, meski daun bisa berfotosintesis.',
    'Mitokondria menjadi tempat sebagian besar tahapan respirasi aerob. Energi dari zat makanan dipindahkan ke ATP yang dapat digunakan oleh sel.',
    'Siklus asam sitrat berlangsung di matriks mitokondria. Lipatan membran dalam yang disebut krista menyediakan tempat bagi rantai transpor elektron dan ATP sintase.',
    'Rantai transpor elektron memompa proton ke ruang antarmembran. Aliran kembali proton melalui ATP sintase menghubungkan gradien elektrokimia dengan produksi ATP.'
  ] },
  golgi: { name: 'Badan Golgi', color: '#e7a152', in: 'both', text: [
    'Tumpukan kantong pipih ini membantu merapikan dan mengirim bahan ke bagian sel yang memerlukannya.',
    'Badan Golgi mengubah, menyortir, dan mengemas protein serta lipid ke dalam vesikel. Sel tumbuhan dan sel hewan memilikinya.',
    'Vesikel dari retikulum endoplasma menuju sisi cis badan Golgi. Muatan yang telah diproses disortir di sisi trans menuju tujuan berikutnya.',
    'Enzim pada sisterna Golgi memodifikasi muatan secara bertahap. Jaringan trans-Golgi menyortir muatan menuju membran plasma atau kompartemen lain, termasuk vakuola pada tumbuhan.'
  ] },
  cytoplasm: { name: 'Sitoplasma', color: '#c8b180', in: 'both', text: [
    'Ruang di antara bagian-bagian sel berisi cairan. Di sinilah banyak pekerjaan kecil sel berlangsung setiap saat.',
    'Sitoplasma mencakup sitosol dan organel di luar inti. Pada sel daun dewasa, vakuola besar menyisakan lapisan sitoplasma yang lebih tipis di tepi.',
    'Banyak reaksi berlangsung dalam sitosol, termasuk glikolisis. Di dalam sitoplasma, sitoskeleton membantu menempatkan dan memindahkan organel.',
    'Sitosol berisi banyak makromolekul yang memengaruhi difusi. Sitoskeleton dan protein motor mendukung transpor terarah yang melengkapi perpindahan melalui difusi.'
  ] }
};

const levels = ['sd', 'smp', 'sma', 'kuliah'];
const levelControl = document.getElementById('level');
const structureList = document.getElementById('structures');
let currentStructure = 'all';
levelControl.value = entryLevel;
for (const [key, part] of Object.entries(structures)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.part = key;
  if (part.color) {
    const swatch = document.createElement('i');
    swatch.className = 'swatch';
    swatch.style.setProperty('--swatch', part.color);
    button.append(swatch);
  }
  button.append(part.name);
  button.addEventListener('click', () => selectStructure(key));
  structureList.append(button);
}
function selectStructure(key) {
  const part = structures[key];
  currentStructure = key;
  document.getElementById('topic-type').textContent = !part.in ? 'Perbandingan' : part.in === 'both' ? 'Ada pada kedua model' : part.in === 'plant' ? 'Khas pada model sel daun' : 'Khas pada model sel hewan';
  document.getElementById('topic').textContent = part.title || part.name;
  document.getElementById('description').textContent = part.text[levels.indexOf(levelControl.value)];
  for (const button of structureList.children) button.setAttribute('aria-pressed', String(button.dataset.part === key));
  for (const type of ['plant', 'animal']) {
    const present = part.in === 'both' || part.in === type;
    const label = document.getElementById(type + '-status');
    if (key === 'all') label.textContent = 'Model irisan';
    else if (key === 'differences') label.textContent = type === 'plant' ? 'Dinding sel, kloroplas, vakuola sentral' : 'Sepasang sentriol';
    else label.textContent = part.name + (present ? ' · ada' : ' · tidak ada pada model ini');
  }
  document.dispatchEvent(new CustomEvent('structurechange', { detail: key }));
}
function updateLevel() {
  const url = new URL(location.href);
  url.searchParams.set('jenjang', levelControl.value);
  history.replaceState(null, '', url);
  document.getElementById('hub-link').href = '../?jenjang=' + levelControl.value;
  selectStructure(currentStructure);
}
levelControl.addEventListener('change', updateLevel);
updateLevel();
