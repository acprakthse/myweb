'use strict';
 const locs=[
  {id:'all',name:'Seluruh dunia',type:'Peta dunia',x:0,z:0,y:1,d:101,ang:.51,el:.59,info:'Lima kawasan terhubung oleh jalan, jalur hijau, dan sungai.'},
  {id:'city',name:'Perkotaan',type:'Kawasan',x:-23,z:-12,y:4,d:40,ang:.48,el:.47,info:'Bus melewati deretan pertokoan, apartemen, dan halte di pusat kota.'},
  {id:'rural',name:'Pedesaan',type:'Kawasan',x:-25,z:15,y:1.8,d:38,ang:.50,el:.54,info:'Rumah beratap genting berbatasan dengan sawah, kebun, dan lumbung panen.'},
  {id:'future',name:'Kota futuristik',type:'Kawasan',x:22,z:-16,y:5,d:45,ang:.45,el:.46,info:'LRT melintas di depan menara bertingkat dan berhenti di stasiun layang.'},
  {id:'energy',name:'Energi terbarukan',type:'Kawasan',x:25,z:16,y:4,d:38,ang:.45,el:.46,info:'Turbin angin dan deretan panel surya memasok listrik ke gardu kawasan.'},
  {id:'edu',name:'Pendidikan',type:'Kawasan',x:-1,z:3,y:1.6,d:38,ang:.24,el:.63,info:'Pilih jenjang untuk melihat sekolah, seragam, dan kegiatan pelajarnya.'},
  {id:'sd',name:'Sekolah dasar',short:'SD',type:'Pendidikan',x:-6,z:13,y:1.3,d:19.5,ang:.28,el:.36,info:'Murid berseragam putih-merah bermain bola di halaman sekolah.'},
  {id:'smp',name:'SMP',type:'Pendidikan',x:5,z:12,y:1.5,d:20.5,ang:.26,el:.40,info:'Siswa berseragam putih-biru menggiring bola dan berjalan di sekitar lapangan basket.'},
  {id:'sma',name:'SMA',type:'Pendidikan',x:-6,z:-.3,y:1.8,d:22.5,ang:.28,el:.38,info:'Siswa putih-abu membawa buku menuju ruang kelas dan laboratorium.'},
  {id:'uni',name:'Kampus',type:'Pendidikan',x:5,z:-1,y:2.1,d:23.5,ang:.30,el:.37,info:'Mahasiswa mengetik di laptop dan berbincang di pelataran perpustakaan.'}
 ];
 const byId=Object.fromEntries(locs.map(l=>[l.id,l]));
function createAtlas(T){
 const canvas=document.getElementById('atlas-canvas'),stage=canvas.parentElement;
 const palette={sky:'#B6DFED',navy:'#002941',coral:'#FD6E6E',grass:'#A7BE88',leaf:'#749B74',pine:'#457A65',bark:'#946C4B',sand:'#E4CE9E',cream:'#FAE5BE',pave:'#DBD6B9',road:'#79868B',white:'#FFF1D6',glass:'#7ABBC8',roof:'#C56F53',soil:'#AF8558',yellow:'#F1BC64'};
 const C=palette,scene=new T.Scene();scene.background=new T.Color(C.sky);scene.fog=new T.Fog(C.sky,87,183);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 const camera=new T.PerspectiveCamera(38,1,.15,280);
 scene.add(new T.HemisphereLight('#fff8df','#c7c9ae',2.15));
 const sun=new T.DirectionalLight('#fff3d8',2.15);sun.position.set(-44,68,37);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-66,right:66,top:55,bottom:-55,near:.5,far:160});sun.shadow.normalBias=.055;sun.shadow.bias=-.0003;scene.add(sun,sun.target);
 const boxGeo=new T.BoxGeometry(1,1,1),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D(),tint=new T.Color();
 function batch(){
   const records=[];
   return {box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){records.push([x,y,z,w,h,d,c,rx,ry,rz]);},
   finish(){const m=new T.InstancedMesh(boxGeo,mat,records.length);
     records.forEach(([x,y,z,w,h,d,c,rx,ry,rz],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,tint.set(c));});
     m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();return m;}};
 }
 const land=batch(),b=land.box,positive=(n,m)=>(n%m+m)%m;
 const rand=(i,j=0)=>{const n=Math.sin(i*41.587+j*91.31)*14567.372;return n-Math.floor(n);};
 // A single ground plane continues beyond the districts and disappears into the same blue as the sky.
 const ground=new T.Mesh(new T.PlaneGeometry(1100,1100),new T.MeshLambertMaterial({color:C.grass}));
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 for(let j=0;j<42;j++){
   const a=j*Math.PI*2/42,r=78+rand(j)*28,x=Math.cos(a)*r,z=Math.sin(a)*r,h=2+rand(j,4)*11,w=9+rand(j,1)*18;
   for(let k=0;k<3;k++)b(x+k*.6,h*(k+.5)/3,z,w*(1-.23*k),h/3,w*.72*(1-.23*k),['#91B88E','#96BC94','#9EC29D'][k]);
 }
 function slab(x,z,w,d,c,y=.06,h=.12){b(x,y,z,w,h,d,c);}
 function tree(x,z,s=1,style=0){
   b(x,1.18*s,z,.44*s,2.36*s,.45*s,C.bark);
   if(style===1){for(let j=0;j<3;j++)b(x,(2+j*.74)*s,z,(2.15-.54*j)*s,1.10*s,(2.18-.54*j)*s,[C.pine,'#578A70','#75A480'][j]);}
   else{b(x,2.53*s,z,2.35*s,1.58*s,2.04*s,C.leaf);b(x+.08*s,3.39*s,z-.15*s,1.82*s,.70*s,1.62*s,'#9AB881');b(x-.83*s,2.63*s,z+.14*s,.98*s,.98*s,1.32*s,'#81A778');}
 }
 function bush(x,z,s=1){b(x,.44*s,z,1.45*s,.84*s,1.03*s,C.leaf);b(x-.14*s,.92*s,z,.95*s,.28*s,.71*s,'#95B67F');}
 function bench(x,z){for(const q of [-.55,.55])b(x+q,.36,z,.12,.55,.46,C.navy);b(x,.64,z,1.55,.16,.53,C.bark);b(x,.98,z-.24,1.55,.29,.12,C.bark);}
 function roadX(x,z,len,w=3.8){slab(x,z,len,w+.9,C.pave,.095,.16);slab(x,z,len,w,C.road,.19,.055);for(let n=-len/2+1.4;n<len/2-1;n+=3.6)slab(x+n,z,1.55,.10,C.white,.23,.035);}
 function roadZ(x,z,len,w=3.8){slab(x,z,w+.9,len,C.pave,.095,.16);slab(x,z,w,len,C.road,.19,.055);for(let n=-len/2+1.4;n<len/2-1;n+=3.6)slab(x,z+n,.10,1.55,C.white,.23,.035);}
 roadX(0,-5.8,210);roadZ(-13.1,0,178);roadZ(12.5,0,168);roadX(0,7.1,77,2.8);
 for(const x of [-13.1,12.5])for(const z of [-5.8,7.1]){
    slab(x,z,3.85,z<0?3.85:2.85,C.road,.265,.045);
    for(let k=0;k<6;k++){slab(x-1.48+k*.57,z+2.49,.28,.93,C.white,.25,.04);slab(x+2.60,z-1.35+k*.52,1.14,.25,C.white,.25,.04);}
 }
 for(let x=-34;x<=34;x+=8){b(x,1.76,-3.53,.12,3.08,.12,C.navy);b(x,3.28,-3.74,.16,.14,.56,C.navy);b(x,3.23,-4.03,.27,.11,.33,C.white);}
 // The river is continuous. Its graded banks are generated only once.
 for(let j=-32;j<=32;j++){const z=j*3,center=46+4.6*Math.sin(z*.07)+1.15*Math.sin(z*.18);slab(center,z,9,3.03,'#C9C59B',.04,.15);slab(center,z,7.6,3.06,'#75B9C1',.135,.08);
   if(j%2===0)slab(center+Math.sin(j)*2,z,1.25,.12,'#A9DADB',.183,.02);}
 roadX(46,-5.8,15,3.8);for(const z of [-8.03,-3.57]){b(46,1.02,z,15,.14,.14,C.cream);for(let i=0;i<8;i++)b(39.1+i*1.9,.57,z,.15,.99,.15,C.navy);}
 function house(x,z,w,d,h,wall,roof){
   b(x,h/2+.15,z,w,h,d,wall);for(let k=0;k<4;k++)b(x,h+.29+k*.33,z,w+.52,.38,d+.46-k*d*.207,roof);
   b(x+w*.30,h+1.46,z-.42,.48,1.08,.49,C.bark);
   b(x+.13,.97,z+d/2+.04,.78,1.65,.11,C.bark);
   for(const dx of [-w*.30,w*.31]){b(x+dx,1.56,z+d/2+.08,.88,.86,.12,C.cream);b(x+dx,1.56,z+d/2+.15,.68,.66,.04,C.glass);}
 }
 function tower(x,z,w,d,h,wall,glass){
   b(x,h/2+.18,z,w,h,d,wall);b(x,.23,z,w+.72,.46,d+.72,C.pave);
   for(let y=1.3;y<h-.45;y+=1.55){
     for(let xx=-w/2+.83;xx<w/2-.35;xx+=1.32)b(x+xx,y,z+d/2+.025,.78,.86,.10,glass);
     for(let zz=-d/2+.82;zz<d/2-.36;zz+=1.35)b(x+w/2+.025,y,z+zz,.10,.85,.81,glass);
     if(y>2)b(x,y-.60,z,w+.10,.12,d+.12,C.cream);
   }
   b(x,h+.24,z,w+.29,.30,d+.29,C.white);b(x-.53,h+.67,z-.46,w*.48,.73,d*.42,C.glass);
 }
 slab(-24,-15,18,15,C.pave);
 tower(-30,-18,5,5.6,10.6,'#DDD2B5','#76A5AE');tower(-23.9,-20,4.8,4.4,13,'#A7C7C5','#6594A2');
 tower(-17.4,-17,4.75,4.5,8.1,'#E9BEA1','#7196A1');tower(-29,-10.1,5.9,3.3,3.5,C.cream,C.glass);tower(-21.4,-10.1,5.8,3.2,4.8,'#E7CAAD',C.glass);
 for(const x of [-29,-21.4])for(let j=0;j<8;j++)b(x-2.47+j*.70,2.28,-8.12,.70,.19,1.01,j%2?C.white:C.coral,-.12);
 for(const z of [-7.95,-3.35]){b(-26,1.47,z,3.9,.16,.98,C.glass);for(const a of [-1.7,1.7])b(-26+a,.81,z,.10,1.45,.11,C.navy);}
 function bus(x,z){const g=batch();g.box(0,.81,0,4.4,1.18,1.41,C.coral);g.box(0,1.44,0,4.08,.18,1.37,C.white);
   for(let j=0;j<5;j++)for(const side of [-1,1])g.box(-1.59+j*.79,1.12,side*.713,.62,.44,.047,C.navy);
   for(const a of [-1.35,1.35])for(const q of [-.68,.68])g.box(a,.43,q,.55,.57,.2,C.navy);
   const m=g.finish();m.position.set(x,.13,z);scene.add(m);return m;}
 const shuttle=bus(-20,-4.87);shuttle.castShadow=false;
 // Village plots, rice seedlings, a barn, porch fences and bales.
 for(const [x,z,w,d,c] of [[-29,15,9.2,6.7,'#ADC578'],[-20,19,7.2,6.9,'#D8BB75'],[-30,23,9.1,5.3,'#C5AB6A']]){
   slab(x,z,w+.55,d+.55,C.soil,.09,.18);slab(x,z,w,d,c,.19,.12);
   for(let k=0;k<7;k++)b(x-w/2+.52+k*(w-1)/6,.33,z,.19,.16,d-.40,k%2?'#A7A65E':'#CBBE70');
 }
 house(-27,8.9,4.4,3.6,2.4,C.cream,C.roof);house(-18.7,13.2,4.2,3.4,2.7,'#E6BD8C','#A75F4D');
 house(-32.6,7.8,4.2,3.5,2.4,'#C68663','#886150');
 for(let j=0;j<9;j++){b(-33+j*1.5,.67,18.9,.16,1.15,.17,C.cream);}b(-27,.79,18.9,12.4,.13,.12,C.cream);
 for(let j=0;j<4;j++)b(-17.4+j%2*.8,.51,21+Math.floor(j/2)*.68,.83,.71,.68,C.yellow);
 // The future quarter uses glass ribbons, stepped silhouettes and an elevated footbridge.
 slab(23,-16,19,17,'#D1DDCE');
 for(const [x,z,w,h] of [[18,-16,4.6,10],[27,-19,4.8,13.2],[30,-11.5,3.2,6]]){
    for(let k=0;k<5;k++){const ww=w-k*.30,xx=x+.17*k,yy=.28+(k+.5)*h/5;
      b(xx,yy,z,ww,h/5,ww*.88,C.glass);b(xx,yy+h/10-.13,z,ww+.59,.32,ww*.88+.56,k===3?C.coral:C.white);
      for(const side of [-1,1])b(xx+side*(ww*.5-.13),yy,z+.03,.24,h/5,ww*.88+.10,C.white);}
    b(x+.8,h+1.1,z,.19,1.9,.20,C.navy);b(x+.8,h+2.07,z,.31,.31,.31,C.coral);
 }
 b(22.53,6.69,-17.50,7.5,.30,1.48,C.white,0,.32);b(22.53,7.19,-17.50,7.5,.76,1.20,C.glass,0,.32);b(22.53,7.72,-17.50,7.6,.22,1.57,C.white,0,.32);
 for(let i=0;i<5;i++){b(19.1+i*.66,1.1+i*.24,-12,.35,2.05+i*.47,.48,C.coral);b(19.1+i*.66,2.22+i*.47,-12,.63,.24,.52,C.coral);}
 // Elevated LRT line along the front of the future quarter, clear of the road below.
 const trackZ = -8.65, deckY = 3.8;
 b(25,deckY,trackZ,33,.36,1.52,'#CDD2C6');
 for (const side of [-1,1]) {
   b(25,4.02,trackZ+side*.42,33,.10,.09,C.navy);
   b(25,3.91,trackZ+side*.73,33,.32,.11,C.white);
 }
 for (const x of [9,16,22,28,34,41]) {
   b(x,1.85,trackZ,.48,3.7,.56,'#A8B5AB');
   b(x,3.48,trackZ,.8,.35,1.48,C.pave);
 }
 // The platform is on the far side so the train stays visible from the plaza.
 b(25.5,4.08,-10.12,8.4,.32,1.55,C.white);
 b(25.5,4.26,-9.42,8.35,.045,.12,C.yellow);
 for (const x of [22,25.5,29]) b(x,4.97,-10.66,.12,1.62,.12,C.navy);
 b(25.5,5.85,-10.15,8.65,.19,1.87,'#69A9A6');
 for (let i=0;i<18;i++) {
   const height=(18-i)*.235;
   b(29.78+i*.23,height/2,-10.3,.23,height,.85,C.pave);
 }
 const cars = batch();
 for (const center of [-1.67,1.67]) {
   cars.box(center,.24,0,3.18,.33,1.02,C.navy);
   cars.box(center,.68,0,3.18,.83,1.12,C.white);
   cars.box(center,1.14,0,3.1,.14,1.15,'#73B9B5');
   cars.box(center,1.27,0,1.05,.16,.52,'#86A4AA');
   for (const side of [-1,1]) {
     cars.box(center,.48,side*.566,3.17,.15,.04,C.coral);
     for (let j=0;j<5;j++) cars.box(center-1.22+j*.61,.87,side*.568,.47,.34,.04,C.navy);
     for (const offset of [-.92,.92]) cars.box(center+offset,.23,side*.45,.49,.30,.21,C.navy);
   }
   const cab = center + Math.sign(center)*1.597;
   cars.box(cab,.90,0,.045,.38,.91,C.navy);
   for (const side of [-1,1]) cars.box(cab,.58,side*.36,.055,.11,.18,C.yellow);
 }
 cars.box(0,.66,0,.22,.63,.84,'#48616A');
 const train = cars.finish();
 train.name = 'LRT';
 train.castShadow = false;
 scene.add(train);
 function moveTrain(time) {
   const stops = [12.35,25.5,37.65,25.5];
   const segment=(time+4)/8;
   const index=Math.floor(segment)%stops.length;
   const progress=Math.min(1,(segment%1)*8/6);
   const easing=progress*progress*(3-2*progress);
   train.position.set(stops[index]+(stops[(index+1)%stops.length]-stops[index])*easing,4.06,trackZ);
 }
 moveTrain(0);
 const rotors=[];
 function turbine(x,z,s){
   const h=8.6*s;b(x,.17,z,1.8*s,.34,1.8*s,C.pave);
   for(let i=0;i<5;i++){const w=(.75-.084*i)*s;b(x,h*(i+.5)/5,z,w,h/5,w,C.white);}
   b(x,h,z-.13*s,.84*s,.76*s,1.53*s,C.white);
   const rotor=batch();rotor.box(0,0,0,.65*s,.65*s,.54*s,C.white);
   for(let j=0;j<3;j++){const a=j*2*Math.PI/3;
    for(let k=0;k<10;k++){const r=(k+.8)*.35*s,off=(k<5?-.12:0)*s;
      rotor.box(off*Math.cos(a)-r*Math.sin(a),off*Math.sin(a)+r*Math.cos(a),0,(k<6?.42:.26)*s,.38*s,.18*s,k===8?C.coral:C.white,0,0,a);}}
   const model=rotor.finish();model.castShadow=false;model.position.set(x,h,z+.78*s);scene.add(model);rotors.push(model);
 }
 turbine(20,13,1.03);turbine(29,19,1.16);turbine(36,11,.91);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
   const x=17.4+i*3.7,z=20.5+j*3.4;b(x,.73,z,.18,1.38,.18,C.navy);b(x,1.4,z,3.14,.14,2.26,C.white,.34);
   for(let u=0;u<3;u++)for(let v=0;v<2;v++){const dz=(v-.5)*1.02;
    b(x+(u-1)*.97,1.51-dz*Math.sin(.34),z+dz*Math.cos(.34),.90,.09,.96,'#426E88',.34);}
 }
 b(32,1.16,22.8,3.75,2.1,2.65,'#B3C4BA');for(let n=0;n<10;n++)b(30.5+n*.33,1.13,24.18,.15,1.48,.18,C.glass);
 for(const [x,z] of [[30.9,22.7],[33.1,22.7]]){b(x,2.62,z,.26,.85,.24,C.navy);b(x,3.08,z,.51,.16,.50,C.white);}
 // Four different schoolyards, scaled so learners are visible at their own destinations.
 function school(x,z,w,d,floors,roof,walls){
   slab(x,z+1.5,w+1.4,d+4.5,C.pave);
   const h=floors*1.85+.33;b(x,h/2+.18,z,w,h,d,walls);
   for(let k=0;k<floors;k++){
     for(let j=0;j<5;j++)b(x-w*.39+j*w*.194,1.33+k*1.85,z+d/2+.045,.80,.80,.12,C.glass);
     b(x,2.00+k*1.85,z,w+.20,.16,d+.20,C.white);
   }
   b(x,h+.27,z,w+.41,.4,d+.39,roof);
   b(x,1.01,z+d*.5+.08,.87,1.70,.12,C.navy);b(x,2.00,z+d*.5+.38,1.79,.18,1.08,roof);
 }
 school(-5.7,11.1,6.7,3.2,1,C.roof,C.cream);school(5.1,10.1,6.5,3.0,2,'#80A29C','#D7DDC4');
 school(-6,-2.5,7.1,3.4,2,C.glass,'#EDCFAB');school(5.2,-2.25,7.0,3.8,2,C.navy,'#D9D6BF');
 for(let j=0;j<4;j++)b(3.05+j*1.42,1.48,.03,.26,2.66,.32,C.white);b(5.15,2.91,.14,5.58,.27,.94,C.white);
 for(const [x,z] of [[-9.6,12.5],[-9.9,-.4]]){b(x,2.30,z,.09,4.6,.09,C.white);b(x+.42,4.29,z,.83,.27,.08,C.coral);b(x+.42,4.02,z,.83,.27,.08,C.white);}
 slab(5.3,14.48,6.4,3.12,'#CDA887',.22,.14);for(const q of [-1,1]){slab(5.3,14.48+q*1.34,5.92,.07,C.white,.301,.025);slab(5.3+q*2.93,14.48,.07,2.72,C.white,.301,.025);}
 b(8.55,1.49,14.5,.15,2.6,.15,C.navy);b(8.47,2.78,14.51,.15,.72,.95,C.white);b(8.07,2.53,14.51,.61,.09,.39,C.coral);
 for(const x of [3.2,7.2]){bench(x,1.8);b(x,.87,2.49,1.62,.14,.73,C.bark);b(x,.56,2.49,.20,.61,.24,C.navy);b(x+.11,1.09,2.53,.46,.29,.06,C.navy,-.14);b(x+.11,.97,2.63,.48,.04,.30,C.glass);}
 const animatePeople = createSchoolActivities(T, scene, boxGeo, mat, C, batch);
 const labels=[];
 function sign(name,x,y,z,w){
   const cv=document.createElement('canvas');cv.width=256;cv.height=64;const ctx=cv.getContext('2d');
   ctx.fillStyle=C.navy;ctx.fillRect(0,0,256,64);ctx.fillStyle=C.white;ctx.font='bold 44px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,128,34,245);
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);scene.add(m);labels.push(m);
 }
 sign('LRT',25.5,5.76,-9.19,1.95);
 sign('SD',-5.7,2.63,12.92,1.66);sign('SMP',5.1,4.51,11.82,1.80);sign('SMA',-6,4.51,-.57,1.8);sign('KAMPUS',5.2,4.51,-.13,2.63);
 for(let i=0;i<76;i++){const a=i*.397,r=39+rand(i,21)*20,x=Math.cos(a)*r,z=Math.sin(a)*(r*.75+5);
   if(Math.abs(z+5.8)<3.7||Math.abs(x+13.1)<3.4||Math.abs(x-12.5)<3.4||Math.abs(x-46-4.6*Math.sin(z*.07))<5.4)continue;
   tree(x,z,.65+rand(i,1)*.67,i%3===0?1:0);}
 for(const [x,z] of [[-32,-13],[-17.8,-9.3],[-16,3],[-32,13],[-22,10],[-10,3.8],[-1,3.6],[8.8,4],[9,16.8],[-9,16.8],[15,-12],[24,-14],[33,-17],[18,9.4],[12,-24]]){
   tree(x,z,.75+rand(x,z)*.35,0);}
 for(let i=0;i<11;i++){bush(-33+i*1.62,-22.6,.73);bush(15.8+i*1.66,-24,.74);}
 // Peripheral orchards and small clumps of wildflowers soften the transition to the open terrain.
 for(const [x,z] of [[-30,-30],[-37,-29],[-20,-32],[19,-33],[28,-34],[-23,33],[23,38]]){
   house(x,z,3.9,3.1,2.1,C.cream,rand(x,z)>.5?C.roof:'#8D9F89');
   tree(x+3.8,z+1.7,.75,1);
 }
 for(let i=0;i<120;i++){
   const x=rand(i,7)*88-44,z=rand(i,9)*68-34;
   if(Math.abs(z+5.8)<3.4||Math.abs(z-7.1)<2.8||Math.abs(x-12.5)<3||Math.abs(x+13.1)<3||Math.abs(x)<10&&Math.abs(z)<18)continue;
   if(x< -15&&z<26&&z> -25||x>14&&x<38&&z<25&&z> -25)continue;
   for(let k=0;k<3;k++){const dx=x+k*.32,dz=z+rand(i,k)*.5;b(dx,.17,dz,.13,.31,.14,C.leaf);if(k%2===0)b(dx,.34,dz,.22,.14,.20,i%3?C.white:C.yellow);}
 }
 const base=land.finish();scene.add(base);renderer.shadowMap.needsUpdate=true;


const pins=document.getElementById('pins');
 let selected='all',zoomFactor=1,ratio=1,dirty=true,frame=0,elapsed=0,last=0,lastPin=-1;
 let view={x:0,y:1,z:0,ang:.51,el:.59,d:101},aim={...view};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,markers=new Map(),proj=new T.Vector3();
 function cap(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
 let flight = null;
 function takeCameraControl() {
   if (!flight) return;
   aim = {...view};
   flight = null;
 }
 function focus(id,snap=false){
   const l=byId[id];if(!l)return;selected=id;
   aim={x:l.x,y:l.y,z:l.z,ang:l.ang,el:l.el,d:l.d*(id==='all'||id==='edu'?zoomFactor:Math.min(1.20,zoomFactor))};
   // Take the shorter way around north after a user has orbited several turns.
   aim.ang=view.ang+Math.atan2(Math.sin(aim.ang-view.ang),Math.cos(aim.ang-view.ang));
   flight = null;
   if(snap||reduced) view={...aim};
   else if(l.type==='Pendidikan') {
     const travel = Math.hypot(aim.x-view.x, aim.z-view.z, aim.d-view.d);
     flight = {start: {...view}, time: performance.now(), duration: 850+Math.min(450,travel*9)};
   }
   showDestination(l);
   dirty=true;lastPin=-1;request();
 }
 for(const l of locs){
   if(l.id==='all'||l.id==='energy')continue;
   const mark=document.createElement('button');mark.type='button';mark.className='pin';mark.innerHTML='<i></i>'+(l.short||l.name);
   mark.setAttribute('aria-label','Kunjungi '+l.name);
   if(l.type==='Pendidikan'){
     mark.dataset.school=l.id;
     mark.setAttribute('aria-label','Mata pelajaran '+(l.short||l.name));
     mark.setAttribute('aria-controls','lesson-menu');
     mark.setAttribute('aria-expanded','false');
   }
   mark.onclick=()=>choosePlace(l.id,mark);pins.append(mark);markers.set(l.id,mark);
 }
 function zoom(step){takeCameraControl();aim.d=cap(aim.d*step,5.5,140*zoomFactor);dirty=true;request();}
 document.getElementById('near').onclick=()=>zoom(.79);document.getElementById('far').onclick=()=>zoom(1.26);
 document.getElementById('home-view').onclick=()=>focus('all');
 document.getElementById('north').onclick=()=>{takeCameraControl();aim.ang=view.ang+Math.atan2(-Math.sin(view.ang),Math.cos(view.ang));dirty=true;request();};
 function orbit(dx,dy){takeCameraControl();aim.ang-=dx*.007;aim.el=cap(aim.el+dy*.006,.16,1.29);dirty=true;request();}
 function pan(dx,dy){
   takeCameraControl();
   const scale=aim.d*.00165,c=Math.cos(aim.ang),s=Math.sin(aim.ang);
   aim.x=cap(aim.x+(-dx*c-dy*s)*scale,-45,45);aim.z=cap(aim.z+(dx*s-dy*c)*scale,-30,30);
   dirty=true;request();
 }
 const touch=new Map();let panMode=false;
 function pair(){const [a,b]=[...touch.values()];return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])};}
 canvas.addEventListener('pointerdown',e=>{if(e.button>2)return;e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
   touch.set(e.pointerId,[e.clientX,e.clientY]);panMode=e.shiftKey||e.button===2||e.button===1;canvas.classList.add('dragging');});
 canvas.addEventListener('pointermove',e=>{
   const old=touch.get(e.pointerId);if(!old)return;const duo=touch.size===2?pair():null;
   touch.set(e.pointerId,[e.clientX,e.clientY]);
   if(duo){const n=pair();if(n.d>2&&duo.d>2)zoom(duo.d/n.d);pan(n.x-duo.x,n.y-duo.y);}
   else if(touch.size===1){const dx=e.clientX-old[0],dy=e.clientY-old[1];if(panMode)pan(dx,dy);else orbit(dx,dy);}
 });
 function release(e){touch.delete(e.pointerId);if(!touch.size)canvas.classList.remove('dragging');}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{e.preventDefault();const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);zoom(Math.exp(cap(d,-240,240)*.00175));},{passive:false});
 canvas.addEventListener('keydown',e=>{const key=e.key;
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(key))return;e.preventDefault();
   if(key==='Home')focus('all');else if(key==='+'||key==='=')zoom(.82);else if(key==='-')zoom(1.20);
   else{const dx=key==='ArrowLeft'?-16:key==='ArrowRight'?16:0,dy=key==='ArrowUp'?-12:key==='ArrowDown'?12:0;if(e.shiftKey)pan(dx,dy);else orbit(dx,dy);}
 });
 function resize(){
   const w=stage.clientWidth,h=stage.clientHeight;ratio=w/h;const k=cap(1.20/ratio,1,1.56);camera.fov=38+12*cap((1.12-ratio)/.54,0,1);
   if(zoomFactor!==k){
     const wideView=selected==='all'||selected==='edu';
     const scale=wideView?k/zoomFactor:Math.min(1.20,k)/Math.min(1.20,zoomFactor);
     aim.d=cap(aim.d*scale,5.5,140*k);
     zoomFactor=k;
   }
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5,Math.sqrt(1600000/(w*h))));
   renderer.setSize(w,h,false);camera.aspect=ratio;camera.updateProjectionMatrix();dirty=true;lastPin=-1;request();
 }
 function placePins(){
   const group=selected==='edu'||byId[selected].type==='Pendidikan',w=stage.clientWidth,h=stage.clientHeight,used=[];
   // Reserve the selected school?s position before resolving label collisions.
   const ordered = markers.has(selected) ? [selected, ...[...markers.keys()].filter(id => id !== selected)] : markers.keys();
   for(const id of ordered){
     const el=markers.get(id);
     const l=byId[id],school=l.type==='Pendidikan',visible=selected==='all'?!school:group?school:false;
     if(!visible){el.hidden=true;continue;}
     proj.set(l.x,l.y+(school?2.1:id==='future'?8:id==='city'?7:id==='energy'?6:3.5),l.z).project(camera);
     const x=(proj.x*.5+.5)*w,y=(-proj.y*.5+.5)*h,half=school?(id==='uni'?39:30):(l.name.length*3.6+13);
     // Avoid colliding labels on phones and keep the control rail available.
     if(proj.z>1||proj.z< -1||x<half+4||x+half>w-(y>h-165?55:5)||y<24||y>h-29||used.some(p=>Math.abs(p.x-x)<p.half+half+4&&Math.abs(p.y-y)<27)){el.hidden=true;continue;}
     used.push({x,y,half});el.hidden=false;el.style.left=x+'px';el.style.top=y+'px';
   }
   if(!lessons.hidden) positionLessons(markers.get(selected));
 }
 function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
 function tick(now){
   frame=0;if(document.hidden)return;
   if(now-last<1000/32&&!dirty){request();return;}
   const dt=Math.min(.08,(now-last)/1000||.033);last=now;const smooth=reduced?1:1-Math.exp(-dt*12);
   let moving=false;
   if(flight){
     const t=cap((now-flight.time)/flight.duration,0,1);
     const blend=t*t*t*(10+t*(-15+6*t));
     for(const key of Object.keys(view)) view[key]=flight.start[key]+(aim[key]-flight.start[key])*blend;
     moving=true;
     if(t===1) flight=null;
   } else for(const k of Object.keys(view)){const diff=aim[k]-view[k];if(Math.abs(diff)>.0008){view[k]+=diff*smooth;moving=true;}else view[k]=aim[k];}
   const r=view.d*Math.cos(view.el);camera.position.set(view.x+r*Math.sin(view.ang),view.y+view.d*Math.sin(view.el),view.z+r*Math.cos(view.ang));
   camera.lookAt(view.x,view.y,view.z);camera.updateMatrixWorld();
   scene.fog.near=Math.max(50,view.d*.94);scene.fog.far=Math.max(143,view.d+83);
   if(!reduced){elapsed+=dt;animatePeople(elapsed);moveTrain(elapsed);rotors.forEach((rot,i)=>rot.rotation.z=elapsed*(.73+i*.07)+i*1.37);shuttle.position.x=-23+6.1*Math.sin(elapsed*.17);}
   renderer.render(scene,camera);
   if(dirty||moving||lastPin<0){placePins();lastPin=now;document.getElementById('needle').style.transform='rotate('+(-view.ang)+'rad)';}
   dirty=false;if(moving||!reduced)request();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else{last=performance.now();request();}});
 new ResizeObserver(resize).observe(stage);resize();focus(initialPlace,true);
 document.getElementById('atlas-loading').hidden=true;
 return {renderer,camera,scene,focus,get selected(){return selected;},get distance(){return view.d;}};
}
