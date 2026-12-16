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
let opener = null;
const lines = document.getElementById('lesson-lines');
const subjectLinks = [...lessons.querySelectorAll('a')];
const branches = subjectLinks.map(() => {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  return lines.appendChild(path);
});

function setExpanded(open) {
  for (const control of document.querySelectorAll('[aria-controls="lesson-menu"]')) {
    const id = control.dataset.school || control.dataset.place;
    const active = id === (level === 'kuliah' ? 'uni' : level) || control === lessonButton;
    control.setAttribute('aria-expanded', String(open && active));
  }
}

function closeLessons(restoreFocus = false) {
  if (lessons.hidden) return;
  lessons.hidden = true;
  lines.setAttribute('hidden', '');
  setExpanded(false);
  if (restoreFocus) {
    const target = opener && opener.getClientRects().length ? opener : worldMenu.querySelector('summary');
    target.focus();
  }
  opener = null;
}

function positionLessons(pin) {
  if (lessons.hidden) return;
  const anchor = pin && !pin.hidden ? pin : null;
  const rect = anchor?.getBoundingClientRect();
  const w = document.documentElement.clientWidth;
  const h = document.getElementById('atlas').clientHeight;
  const x = rect ? rect.left + rect.width / 2 : w / 2;
  const y = rect ? rect.top + rect.height / 2 : h / 2;
  const gap = w <= 360 ? 8 : Math.min(96, Math.max(14, w * 0.065));
  const rightEdge = rect ? rect.right : x;
  const leftEdge = rect ? rect.left : x;
  const rightRoom = w - rightEdge - gap - 8;
  const leftRoom = leftEdge - gap - 8;
  const right = rightRoom >= 132 || rightRoom >= leftRoom;
  const room = right ? rightRoom : leftRoom;
  const side = room >= 108;
  const width = side ? Math.min(172, room) : Math.min(172, w - 16);
  lessons.style.width = width + 'px';
  const height = lessons.offsetHeight;
  const left = side ? (right ? rightEdge + gap : leftEdge - gap - width) : x - width / 2;
  const top = side ? y - height / 2 : (h - y >= height + 24 ? y + 20 : y - height - 20);
  lessons.style.left = Math.max(8, Math.min(left, w - width - 8)) + 'px';
  const headerBottom = document.querySelector('.top').getBoundingClientRect().bottom + 8;
  lessons.style.top = Math.max(8, Math.min(Math.max(headerBottom, top), h - height - 8)) + 'px';
  lines.toggleAttribute('hidden', !anchor);
  if (!anchor) return;
  const origin = side ? (right ? rightEdge : leftEdge) : x;
  for (let i = 0; i < subjectLinks.length; i++) {
    const row = subjectLinks[i].getBoundingClientRect();
    const end = right ? row.left + 2 : row.right - 2;
    const cy = row.top + row.height / 2;
    const mid = (origin + end) / 2;
    branches[i].setAttribute('d', 'M ' + origin + ' ' + y + ' C ' + mid + ' ' + y + ', ' + mid + ' ' + cy + ', ' + end + ' ' + cy);
  }
}

function choosePlace(id, trigger) {
  const school = byId[id].type === 'Pendidikan';
  const toggleOff = school && trigger.getAttribute('aria-expanded') === 'true';
  closeLessons();
  if (compact.matches) worldMenu.open = false;
  if (toggleOff) return;
  if (atlas) atlas.focus(id);
  else showDestination(byId[id]);
  if (school) {
    opener = trigger;
    lessons.hidden = false;
    setExpanded(true);
    positionLessons(document.querySelector('.pin[data-school="' + id + '"]'));
    subjectLinks[0].focus({preventScroll: true});
  } else if (compact.matches && worldMenu.contains(trigger)) {
    worldMenu.querySelector('summary').focus();
  }
}

function showDestination(place) {
  closeLessons();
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
  document.getElementById('lesson-heading').textContent = 'Mata pelajaran ' + levelNames[level];
  lessonButton.textContent = 'Lihat materi ' + levelNames[level];
  energyLink.hidden = place.id !== 'energy';
  const catalog = './katalog.html?jenjang=' + level;
  document.getElementById('catalog-link').href = catalog;
  for (const link of subjectLinks) link.href = catalog + '&bidang=' + link.dataset.bidang;
  energyLink.href = tourLink.href = catalog + '&bidang=energi';
}

worldMenu.open = !compact.matches;
compact.addEventListener('change', () => { worldMenu.open = !compact.matches; });
for (const button of places) {
  if (byId[button.dataset.place].type === 'Pendidikan') {
    button.setAttribute('aria-controls', 'lesson-menu');
    button.setAttribute('aria-expanded', 'false');
  }
  button.addEventListener('click', () => choosePlace(button.dataset.place, button));
}
lessonButton.setAttribute('aria-controls', 'lesson-menu');
lessonButton.setAttribute('aria-expanded', 'false');
lessonButton.addEventListener('click', () => choosePlace(level === 'kuliah' ? 'uni' : level, lessonButton));
document.addEventListener('pointerdown', event => {
  if (!lessons.contains(event.target) && !event.target.closest('[aria-controls="lesson-menu"]')) closeLessons();
  if (compact.matches && !worldMenu.contains(event.target)) worldMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!lessons.hidden) closeLessons(true);
  else if (worldMenu.open) {
    worldMenu.open = false;
    worldMenu.querySelector('summary').focus();
  }
});
window.addEventListener('resize', () => {
  if (!atlas) positionLessons(null);
});
if (matchMedia('(pointer: coarse)').matches) {
  document.getElementById('gestures').textContent = 'Seret untuk memutar · Gunakan dua jari untuk menggeser atau zoom';
}
showDestination(byId[initialPlace]);
try {
  atlas = createAtlas(window.THREE);
} catch (error) {
  console.error('Peta voxel gagal dimuat.', error);
  document.getElementById('atlas-loading').textContent = 'Peta 3D memerlukan WebGL. Buka Jelajahi dunia, lalu pilih jenjang untuk melihat mata pelajaran.';
  for (const button of document.querySelectorAll('.rail button, #north')) button.disabled = true;
}
