'use strict';
if (window.self !== window.top && new URLSearchParams(location.search).get('semat') === '1') {
  document.documentElement.classList.add('semat');
}
const studyLevels = ['sd', 'smp', 'sma', 'kuliah'];
const requestedLevel = new URLSearchParams(location.search).get('jenjang');
const entryLevel = studyLevels.includes(requestedLevel) ? requestedLevel : 'sd';

function setupLessonLevel(update) {
  const select = document.getElementById('level');
  select.value = entryLevel;
  function sync() {
    const url = new URL(location.href);
    url.searchParams.set('jenjang', select.value);
    history.replaceState(null, '', url);
    for (const link of document.querySelectorAll('#hub-link, [data-level-link]')) {
      const destination = new URL(link.href);
      destination.searchParams.set('jenjang', select.value);
      link.href = destination.href;
    }
    update?.(select.value);
  }
  select.addEventListener('change', sync);
  sync();
}

if (document.querySelector('#level[data-navigation-only]')) setupLessonLevel();

const levelPicker = document.querySelector('.level-picker');
if (levelPicker) {
  const tasks = {
    energi: [
      'Ikuti perjalanan cahaya matahari hingga menjadi listrik.',
      'Telusuri perubahan energi pada cermin, menara, dan turbin.',
      'Hubungkan penyimpanan kalor dengan produksi uap dan kerja turbin.',
      'Telusuri perpindahan kalor dan dua sirkuit fluida pada pembangkit CSP.'
    ],
    biologi: [
      'Amati perbedaan sel tumbuhan dan sel hewan dalam 3D.',
      'Hubungkan bagian sel tumbuhan dan sel hewan dengan tugasnya.',
      'Bandingkan organel untuk memahami fotosintesis dan respirasi.',
      'Pelajari kompartemen sel, transpor membran, dan aliran energi.'
    ],
    fisika: [
      'Jelajahi planet dan amati geraknya mengelilingi Matahari.',
      'Bandingkan rotasi dan revolusi planet di tata surya.',
      'Amati kaitan jarak orbit dengan lama revolusi planet.',
      'Telusuri gerak orbit planet dalam model tata surya.'
    ],
    kimia: [
      'Amati air dalam bentuk es, cairan, dan uap.',
      'Bandingkan susunan dan gerak molekul dalam tiga wujud air.',
      'Hubungkan perubahan wujud air dengan gaya antarmolekul.',
      'Tinjau mobilitas molekul dan keseimbangan antarfase air.'
    ],
    matematika: [
      'Hitung berapa kubus satuan yang mengisi sebuah balok.',
      'Ubah panjang, lebar, dan tinggi untuk menghitung volume.',
      'Bandingkan pengaruh skala panjang terhadap volume balok.',
      'Amati perubahan volume ketika satu dimensi balok berubah.'
    ]
  };
  function updateCatalog() {
    const level = levelPicker.querySelector('input:checked').value;
    const url = new URL(location.href);
    url.searchParams.set('jenjang', level);
    history.replaceState(null, '', url);
    for (const link of document.querySelectorAll('[data-theme]')) {
      link.querySelector('p').textContent = tasks[link.dataset.theme][studyLevels.indexOf(level)];
      if (['biologi', 'kimia', 'matematika'].includes(link.dataset.theme)) {
        link.href = './' + link.dataset.theme + '/?jenjang=' + level;
      }
    }
  }
  levelPicker.querySelector('input[value="' + entryLevel + '"]').checked = true;
  levelPicker.addEventListener('change', updateCatalog);
  window.addEventListener('pageshow', updateCatalog);
  updateCatalog();
}
