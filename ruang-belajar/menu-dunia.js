'use strict';

const levelNames = {sd: 'SD', smp: 'SMP', sma: 'SMA', kuliah: 'Kuliah'};
const queryLevel = new URLSearchParams(location.search).get('jenjang');
let level = Object.hasOwn(levelNames, queryLevel) ? queryLevel : 'sd';
const initialPlace = level === 'kuliah' ? 'uni' : level;
const compact = matchMedia('(max-width: 760px), (max-height: 600px)');
const worldMenu = document.getElementById('world-menu');
const lessons = document.getElementById('lesson-menu');
const places = document.querySelectorAll('[data-place]');
const lessonButton = document.getElementById('legend-lessons');
const energyLink = document.getElementById('legend-energy');
const tourLink = document.getElementById('tour-link');
let atlas = null;

function showDestination(place) {
  const school = place.type === 'Pendidikan';
  if (school) {
    level = place.id === 'uni' ? 'kuliah' : place.id;
    const url = new URL(location.href);
    if (url.searchParams.has('jenjang') || level !== 'sd') {
      url.searchParams.set('jenjang', level);
      history.replaceState(history.state, '', url);
    }
  }
  for (const button of places) {
    const id = button.dataset.place;
    button.setAttribute('aria-pressed', String(id === place.id));
    button.classList.toggle('ancestor', school && id === 'edu');
    button.classList.toggle('chosen', id === (level === 'kuliah' ? 'uni' : level));
  }
  document.getElementById('place-index').textContent = place.type;
  document.getElementById('loc-name').textContent = place.name;
  document.getElementById('loc-info').textContent = place.info;
  document.getElementById('lesson-heading').textContent = 'Materi untuk ' + levelNames[level];
  lessonButton.textContent = 'Lihat materi ' + levelNames[level];
  energyLink.hidden = place.id !== 'energy';
  for (const link of lessons.querySelectorAll('[data-lesson]')) {
    link.href = link.dataset.lesson + '?jenjang=' + level;
  }
  tourLink.href = './turbin.html?jenjang=' + level;
}

worldMenu.open = !compact.matches;
compact.addEventListener('change', () => { worldMenu.open = !compact.matches; });
for (const button of places) {
  button.addEventListener('click', () => {
    const id = button.dataset.place;
    if (atlas) atlas.focus(id);
    else showDestination(byId[id]);
    if (compact.matches) {
      worldMenu.open = false;
      worldMenu.querySelector('summary').focus();
    }
  });
}
for (const [menu, other] of [[worldMenu, lessons], [lessons, worldMenu]]) {
  menu.querySelector('summary').addEventListener('click', () => {
    if (!menu.open && compact.matches) other.open = false;
  });
}
lessonButton.addEventListener('click', () => {
  if (compact.matches) worldMenu.open = false;
  lessons.open = true;
  lessons.querySelector('nav a').focus();
});
document.addEventListener('pointerdown', event => {
  if (!lessons.contains(event.target) && event.target !== lessonButton) lessons.open = false;
  if (compact.matches && !worldMenu.contains(event.target)) worldMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const menu = lessons.open ? lessons : worldMenu.open ? worldMenu : null;
  if (menu) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
if (matchMedia('(pointer: coarse)').matches) {
  document.getElementById('gestures').textContent = 'Seret untuk memutar · Gunakan dua jari untuk menggeser atau zoom';
}
showDestination(byId[initialPlace]);
try {
  atlas = createAtlas(window.THREE);
} catch (error) {
  console.error('Peta voxel gagal dimuat.', error);
  document.getElementById('atlas-loading').textContent = 'Peta 3D memerlukan WebGL. Pilih jenjang dan buka Materi belajar untuk melanjutkan.';
  for (const button of document.querySelectorAll('.rail button, #north')) button.disabled = true;
}
