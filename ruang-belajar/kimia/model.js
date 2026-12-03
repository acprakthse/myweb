'use strict';
const canvas = document.getElementById('water');
const ctx = canvas.getContext('2d');
const motion = document.getElementById('motion');
const states = {
  solid: { name: 'Es', notes: [
    'Saat air membeku, molekulnya tersusun teratur. Molekul tetap bergetar di tempatnya.',
    'Es mempertahankan bentuknya. Molekul air bergetar di sekitar posisi tetap dalam susunan yang teratur.',
    'Ikatan hidrogen menstabilkan kisi es yang relatif terbuka. Pada tekanan biasa, es memiliki massa jenis lebih rendah daripada air cair di dekat titik bekunya.',
    'Dalam es biasa, susunan ikatan hidrogen membentuk jaringan tiga dimensi yang terbuka. Gambar ini menyederhanakan jaringan tersebut menjadi bidang datar.'
  ] },
  liquid: { name: 'Air cair', notes: [
    'Molekul tetap berdekatan dan dapat bergeser. Itu sebabnya air dapat mengalir mengikuti bentuk wadah.',
    'Air cair memiliki volume yang hampir tetap. Molekulnya dapat berpindah dan berganti tetangga.',
    'Ikatan hidrogen terus putus dan terbentuk kembali. Air cair tetap kohesif meskipun molekulnya dapat berpindah.',
    'Molekul air memiliki keteraturan lokal yang berubah seiring waktu. Pada kesetimbangan cair–uap, potensial kimia air sama di kedua fase.'
  ] },
  gas: { name: 'Uap air', notes: [
    'Molekul air bergerak bebas dan menyebar ke seluruh wadah. Uap air murni tidak terlihat oleh mata.',
    'Gas mengisi ruang yang tersedia. Jarak antarmolekul umumnya jauh lebih besar daripada di dalam air cair.',
    'Molekul yang menguap tetap berupa H₂O. Penguapan dapat berlangsung dari permukaan air bahkan sebelum air mendidih.',
    'Fase uap memiliki mobilitas translasi yang tinggi. Pada kesetimbangan cair–uap, laju penguapan dan pengembunan sama secara rata-rata.'
  ] }
};
const tank = { x: 90, y: 44, w: 520, h: 308 };
const molecules = Array.from({ length: 40 }, (_, i) => ({ i }));
let state = 'solid', level = entryLevel, clock = 0, frame = 0, last = 0;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
function place() {
  molecules.forEach((p,i) => {
    const col = i % 8, row = Math.floor(i / 8);
    p.baseX = 155 + (Math.floor(col / 2) * 3 + col % 2 + (row % 2) * 1.5) * 32;
    p.baseY = 217 + row * Math.sqrt(3) * 16;
    p.x = tank.x + 20 + (col + .18 * Math.sin(3*i)) * (tank.w - 46) / 7;
    p.y = state === 'gas' ? tank.y + 30 + row * 60 + 11 * Math.cos(i) : 248 + row * 21 + 6 * Math.sin(i);
    const speed = state === 'gas' ? 72 : 18;
    p.dx = Math.cos(i * 2.4 + .27) * speed;
    p.dy = Math.sin(i * 2.4 + .27) * speed;
  });
}
function advance(dt) {
  clock += dt;
  if (state === 'solid') return;
  const top = state === 'liquid' ? 242 : tank.y + 12;
  for (const p of molecules) {
    p.x += p.dx * dt; p.y += p.dy * dt;
    if (p.x < tank.x + 12 || p.x > tank.x + tank.w - 12) p.dx *= -1;
    if (p.y < top || p.y > tank.y + tank.h - 12) p.dy *= -1;
    p.x = Math.min(tank.x + tank.w - 12, Math.max(tank.x + 12, p.x));
    p.y = Math.min(tank.y + tank.h - 12, Math.max(top, p.y));
  }
}
function circle(x,y,r,fill) {
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=fill; ctx.fill();
}
function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#eaf5ef'; ctx.fillRect(tank.x,tank.y,tank.w,tank.h);
  if (state === 'liquid') {
    ctx.fillStyle = '#c3e2de'; ctx.fillRect(tank.x,231,tank.w,tank.y+tank.h-231);
  }
  ctx.lineWidth=3; ctx.strokeStyle='#648d86'; ctx.strokeRect(tank.x,tank.y,tank.w,tank.h);
  for (const p of molecules) {
    const x = state === 'solid' ? p.baseX + Math.sin(clock*5+p.i)*1.5 : p.x;
    const y = state === 'solid' ? p.baseY + Math.cos(clock*5+p.i)*1.5 : p.y;
    ctx.save(); ctx.translate(x,y); ctx.rotate(p.i*.72 + Math.sin(clock+p.i)*.3);
    circle(0,0,8,'#326f83');
    for (const sign of [-1,1]) {
      circle(sign*6.1,4.8,4.25,'#759aa6'); circle(sign*6.1,4.8,3.2,'#fff');
    }
    ctx.restore();
  }
}
function tick(now) {
  advance(last ? Math.min((now-last)/1000,.06) : 0);
  last=now; draw(); frame=requestAnimationFrame(tick);
}
function syncPlayback() {
  cancelAnimationFrame(frame); last=0;
  motion.textContent=playing ? 'Jeda gerak' : 'Putar gerak';
  if (playing && !document.hidden) frame=requestAnimationFrame(tick);
}
function describe() {
  document.getElementById('state-name').textContent=states[state].name;
  const note=states[state].notes[studyLevels.indexOf(level)];
  document.getElementById('observation').textContent=note;
  canvas.setAttribute('aria-label', states[state].name + '. ' + note);
}
for (const button of document.querySelectorAll('[data-state]')) {
  button.addEventListener('click', () => {
    state=button.dataset.state;
    for (const b of document.querySelectorAll('[data-state]')) b.setAttribute('aria-pressed',String(b===button));
    place(); describe(); draw();
  });
}
motion.addEventListener('click', () => { playing=!playing; syncPlayback(); });
document.addEventListener('visibilitychange',syncPlayback);
setupLessonLevel(value => { level=value; describe(); });
place(); draw(); syncPlayback();
