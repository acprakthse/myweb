'use strict';
const canvas = document.getElementById('block');
const ctx = canvas.getContext('2d');
const dimensions = ['length','width','height'].map(id => document.getElementById(id));
let level = entryLevel;
function draw() {
  const [p,l,t] = dimensions.map(input => Number(input.value));
  const volume=p*l*t;
  for (const input of dimensions) document.getElementById(input.id+'-value').textContent=input.value+' cm';
  document.getElementById('result').textContent=p+' × '+l+' × '+t+' = '+volume+' cm³';
  const notes={
    sd: 'Ada '+(p*l)+' kubus satuan di setiap lapisan. Dengan '+t+' lapisan, jumlah seluruhnya '+volume+' kubus.',
    smp: 'Luas alasnya '+(p*l)+' cm². Kalikan luas alas dengan tinggi '+t+' cm untuk memperoleh volume '+volume+' cm³.',
    sma: 'Jika hanya panjangnya digandakan, volumenya menjadi '+(2*volume)+' cm³. Jika ketiga dimensi digandakan, volumenya menjadi '+(8*volume)+' cm³.',
    kuliah: 'Dengan lebar dan tinggi tetap, laju perubahan volume terhadap panjang adalah ∂V/∂p = l × t = '+(l*t)+' cm². Tambahan 1 cm pada panjang menambah volume '+(l*t)+' cm³.'
  };
  document.getElementById('observation').textContent=notes[level];
  canvas.setAttribute('aria-label','Balok '+p+' kali '+l+' kali '+t+' sentimeter, dengan volume '+volume+' sentimeter kubik.');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const step=Math.min(47,515/((p+l)*.86),290/((p+l)*.38+t));
  const ox=350-(p-l)*step*.86/2, oy=190+step*(t-(p+l)*.38)/2;
  function project(x,y,z) { return [ox+(x-y)*step*.86,oy+((x+y)*.38-z)*step]; }
  function tile(vertices,fill) {
    ctx.beginPath();
    vertices.forEach((v,i)=>{const [x,y]=project(...v); if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);});
    ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle='#3d6d63';ctx.lineWidth=1.25;ctx.stroke();
  }
  for (let x=0;x<p;x++) for (let z=0;z<t;z++)
    tile([[x,l,z],[x+1,l,z],[x+1,l,z+1],[x,l,z+1]],'#82ae98');
  for (let y=0;y<l;y++) for (let z=0;z<t;z++)
    tile([[p,y,z],[p,y+1,z],[p,y+1,z+1],[p,y,z+1]],'#5e9285');
  for (let x=0;x<p;x++) for (let y=0;y<l;y++)
    tile([[x,y,t],[x+1,y,t],[x+1,y+1,t],[x,y+1,t]],'#c8dcab');
  ctx.font='600 17px system-ui';ctx.fillStyle='#234e45';ctx.textAlign='center';
  const lengthPos=project(p/2,l,0),widthPos=project(p,l/2,0),heightPos=project(p,0,t/2);
  ctx.fillText(p+' cm',lengthPos[0]-15,lengthPos[1]+25);
  ctx.fillText(l+' cm',widthPos[0]+15,widthPos[1]+25);
  ctx.fillText(t+' cm',heightPos[0]+32,heightPos[1]);
}
for (const input of dimensions) input.addEventListener('input',draw);
setupLessonLevel(value=>{ level=value; draw(); });
