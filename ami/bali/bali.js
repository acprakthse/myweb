'use strict';
const el = id => document.getElementById(id);
const fmt = n => n.toLocaleString('id-ID');
const { sites, regions } = baliInventory;
const sitesBySN = new Map(), byTrafo = new Map();
for (const site of sites) {
  const [sn, tr, , region] = site;
  if (!sitesBySN.has(sn)) sitesBySN.set(sn, []);
  sitesBySN.get(sn).push(site);
  if (!tr) continue;
  const key = region + '/' + String(tr).trim().toUpperCase();
  if (!byTrafo.has(key)) byTrafo.set(key, new Set());
  byTrafo.get(key).add(sn);
}
const outcomes = baliInventory.outcomes.slice(), counts = baliInventory.counts.slice();
const directory = new Map();
let filtered = [], page = 0, areaMode = false, bounds, visible = [];
const pageSize = 50;
const map = L.map('map', { preferCanvas: true, minZoom: 3, maxZoom: 19 }).setView([-8.4,115.1],9);
const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
const markers = L.layerGroup().addTo(map);
L.control.scale({imperial:false}).addTo(map);
const node = (tag, text) => Object.assign(document.createElement(tag), { textContent:text });
for (const r of regions) el('region').add(new Option(r,r));
function regionList() { return el('region').value ? [el('region').value] : regions; }
function relation(region, tr, dcu) {
  const key = /^\d+$/.test(dcu) ? dcu.replace(/^0+/, '') : dcu;
  if (sitesBySN.has(dcu)) return [dcu, 'Cocok'];
  if (key) return sitesBySN.has(key) ? [key, 'Cocok'] : ['', 'Di luar inventaris'];
  const candidates = byTrafo.get(region + '/' + tr.toUpperCase());
  if (candidates?.size === 1) return [candidates.values().next().value, 'Kandidat via trafo'];
  return ['', candidates?.size ? 'Trafo ambigu' : 'Belum diisi'];
}
function drawSummary() {
  const body = el('summary'); body.replaceChildren();
  let total = 0, known = 0;
  for (const region of regionList()) {
    const c = outcomes[regions.indexOf(region)], n = Object.values(c).reduce((a,b)=>a+b,0);
    total += n; known += c.Cocok || 0;
    const row = body.insertRow();
    for (const v of [region,fmt(n),fmt(c.Cocok || 0),fmt(c['Kandidat via trafo'] || 0),
      fmt(n-(c.Cocok || 0)-(c['Kandidat via trafo'] || 0))]) row.insertCell().textContent = v;
  }
  el('customer-count').textContent = fmt(total); el('match-count').textContent = fmt(known);
}
function candidatesFor(sn) {
  return regionList().reduce((sum,region)=>sum+(counts[regions.indexOf(region)][sn] || 0),0);
}
function fit() {
  if (bounds?.isValid()) map.fitBounds(bounds,{padding:[18,18],maxZoom:16,animate:false});
}
function chooseSerial(sn) {
  el('site-search').value = '';
  // A customer can belong to a DCU whose inventory region differs.
  if (!sitesBySN.get(sn)?.some(s => regionList().includes(s[3]))) el('region').value = '';
  updateSites(sn);
}
function renderMap() {
  markers.clearLayers(); map.closePopup();
  const located = visible.filter(s => s[4] !== null && s[5] !== null);
  bounds = L.latLngBounds([]);
  const grid = new Map();
  for (const [sn, tr, ulp, region, lat, lon] of located) {
    bounds.extend([lat,lon]);
    if (areaMode) {
      const y=Math.floor(lat*100), x=Math.floor(lon*100), id=y+','+x;
      if (!grid.has(id)) grid.set(id,{y,x,n:0});
      grid.get(id).n++;
    } else {
      const marker = L.circleMarker([lat,lon],{radius:4,color:'#002941',weight:1,fillColor:'#fd6e6e',fillOpacity:.92});
      marker.bindPopup(() => {
        const box = node('div',''); box.className='popup';
        box.append(node('strong','DCU '+sn),node('span',region+' · '+ulp),node('span','Trafo '+(tr || '—')),
          node('span',lat+', '+lon),node('span',fmt(candidatesFor(sn))+' baris pelanggan terkait (termasuk kandidat).'));
        if (sitesBySN.get(sn).length>1) box.append(node('small','Nomor seri ini tercatat pada beberapa entri inventaris.'));
        const select=node('button','Pilih DCU ini');select.onclick=()=>chooseSerial(sn);box.append(select);return box;
      }).addTo(markers);
    }
  }
  for (const {x,y,n} of grid.values()) {
    const b=[[y/100,x/100],[(y+1)/100,(x+1)/100]];
    bounds.extend(b[0]);bounds.extend(b[1]);
    L.rectangle(b,{color:'#002941',weight:.7,fillOpacity:.68,fillColor:n<5?'#b6dfed':n<20?'#fd6e6e':'#002941'})
      .bindPopup(fmt(n)+' titik inventaris DCU di area ini').addTo(markers);
  }
  el('dcu-count').textContent=fmt(new Set(visible.map(s=>s[0])).size);
  el('point-count').textContent=fmt(located.length);
  el('extent').textContent=areaMode?fmt(grid.size)+' area':fmt(located.length)+' titik DCU';
  const missing=visible.length-located.length;
  el('map-note').textContent=!visible.length?'Tidak ada DCU yang sesuai dengan filter.':
    (areaMode?'Jumlah titik DCU per petak sekitar 1,1 km. Biru muda 1–4, koral 5–19, biru tua 20 atau lebih. ':
      'Klik titik untuk melihat nomor seri, trafo, dan pelanggan terkait. ')+
    (missing?fmt(missing)+' entri inventaris belum memiliki koordinat.':'');
  el('fit').disabled=!located.length;fit();
}
function updateSites(selected = el('serial').value) {
  const region=el('region').value, q=el('site-search').value.trim().toUpperCase();
  const pool=sites.filter(s=>(!region || s[3]===region) && (!q || [s[0],s[1],s[2]].some(v=>String(v).toUpperCase().includes(q))));
  const seen=new Set(), options=document.createDocumentFragment();
  options.append(new Option('Semua DCU dalam hasil',''));
  for (const [sn,tr] of pool) if (!seen.has(sn)) {
    seen.add(sn);options.append(new Option(sn+' · '+(tr || '—'),sn));
  }
  el('serial').replaceChildren(options);el('serial').value=seen.has(selected)?selected:'';
  visible=el('serial').value?pool.filter(s=>s[0]===selected):pool;
  drawSummary();renderMap();filterRows();
}
function setMode(area) {
  areaMode=area;el('actual').setAttribute('aria-pressed',String(!area));el('area').setAttribute('aria-pressed',String(area));
  el('layer-label').textContent=area?'Area DCU':'Titik DCU';renderMap();
}
function filterRows() {
  const q=el('customer-search').value.trim().toLowerCase(), status=el('status').value, sn=el('serial').value;
  filtered=[];
  for (const region of regionList()) for (const row of directory.get(region) || []) {
    if ((!sn || row[4]===sn) && (!status || row[5]===status) &&
        (!q || [row[1],row[3],row[4]].some(v=>v.toLowerCase().includes(q)))) filtered.push(row);
  }
  page=0;renderRows();
}
function renderRows() {
  const body=el('roster');body.replaceChildren();
  const from=page*pageSize, end=Math.min(filtered.length,from+pageSize);
  for (const [region,id,tr,dcu,sn,status] of filtered.slice(from,end)) {
    const row=body.insertRow();
    for (const v of [id,region,tr || '—',dcu || '—']) row.insertCell().textContent=v;
    const cell=row.insertCell();
    if (sn) { const link=node('button',sn);link.className='text-btn';link.onclick=()=>{chooseSerial(sn);el('map').scrollIntoView();};cell.append(link); }
    else cell.textContent='—';
    row.insertCell().textContent=status;
  }
  if (!filtered.length) {const c=body.insertRow().insertCell();c.colSpan=6;c.textContent='Tidak ada baris pelanggan yang sesuai.';}
  el('prev').disabled=!page;el('next').disabled=end>=filtered.length;el('download').disabled=!filtered.length;
  el('range').textContent=filtered.length?fmt(from+1)+'–'+fmt(end)+' dari '+fmt(filtered.length)+' baris':'0 baris';
}

function parseAttachment(text) {
  const rows=[], fields=[];let field='', quoted=false, header;
  function finish() {
    fields.push(field);field='';
    if (!header) {
      header=['up3','customer_id','transformer_id','dcu_id'].map(k=>fields.indexOf(k));
      if (header.includes(-1)) throw new Error('Kolom lampiran CSV tidak sesuai.');
    } else if (fields.length>1) {
      const entry=header.map(i=>(fields[i] || '').trim());
      if (!regions.includes(entry[0])) throw new Error('UP3 pada lampiran tidak dikenali.');
      if (entry[1]) rows.push(entry);
    }
    fields.length=0;
  }
  text=text.replace(/^\uFEFF/,'');
  for (let i=0;i<text.length;i++) {
    const c=text[i];
    if (c==='"') {
      if (quoted && text[i+1]==='"') {field+='"';i++;} else quoted=!quoted;
    } else if (!quoted && c===',') {fields.push(field);field='';}
    else if (!quoted && c==='\n') finish();
    else if (quoted || c!=='\r') field+=c;
  }
  if (quoted) throw new Error('Tanda petik dalam CSV belum ditutup.');
  if (field || fields.length) finish();
  return rows;
}
function install(rows) {
  const groups=new Map();
  for (const [reg,id,tr,dcu] of rows) {
    if (!groups.has(reg)) groups.set(reg,{rows:[],counts:{},outcomes:{}});
    const group=groups.get(reg), [sn,status]=relation(reg,tr,dcu);
    group.rows.push([reg,id,tr,dcu,sn,status]);
    group.outcomes[status]=(group.outcomes[status] || 0)+1;
    if (sn) group.counts[sn]=(group.counts[sn] || 0)+1;
  }
  if (!groups.size) throw new Error('Berkas tidak memuat baris pelanggan.');
  for (const [reg,g] of groups) {
    directory.set(reg,g.rows);counts[regions.indexOf(reg)]=g.counts;outcomes[regions.indexOf(reg)]=g.outcomes;
  }
  el('directory').hidden=false;el('import-box').open=false;
  el('message').textContent='Lampiran aktif: '+[...directory.keys()].join(', ')+'.';
  drawSummary();filterRows();
}
function script(url) {
  return new Promise((ok,fail)=>{const s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=()=>fail(new Error('Gagal membaca '+url));document.head.append(s);});
}
async function excel(file) {
  const region=regions.find(r=>file.name.toLowerCase().includes(r.toLowerCase()));
  if (!region) throw new Error('Gunakan nama berkas AMI Coms yang mencantumkan wilayah Bali.');
  if (location.protocol==='file:') {
    if (!window.XLSX) await script('../vendor/xlsx.mini.min.js');
    if (typeof readBaliCustomers==='undefined') await script('read-excel.js');
    return readBaliCustomers(await file.arrayBuffer(),region);
  }
  const worker=new Worker('read-excel.js');
  try {
    return await new Promise((ok,fail)=>{
      worker.onmessage=e=>e.data.error?fail(new Error(e.data.error)):ok(e.data.rows);
      worker.onerror=e=>fail(new Error(e.message));worker.postMessage({file,region});
    });
  } finally {worker.terminate();}
}
el('files').onchange=async event=>{
  const files=[...event.target.files];event.target.value='';if(!files.length)return;
  el('files').disabled=true;
  try {
    for (const file of files) {
      el('message').textContent='Membaca '+file.name+'…';
      install(/\.csv$/i.test(file.name)?parseAttachment(await file.text()):await excel(file));
    }
  } catch(e) {el('message').textContent='Berkas gagal dimuat. '+e.message;el('import-box').open=true;}
  finally {el('files').disabled=false;}
};
el('download').onclick=()=>{
  const escape=v=>'"'+String(v).replaceAll('"','""')+'"';
  const parts=['\uFEFFup3,customer_id,transformer_id,dcu_id,sn_inventaris,status\r\n'];
  for (let i=0;i<filtered.length;i+=4096)
    parts.push(filtered.slice(i,i+4096).map(row=>row.map(escape).join(',')).join('\r\n')+'\r\n');
  const url=URL.createObjectURL(new Blob(parts,{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Pelanggan-DCU-Bali.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
el('actual').onclick=()=>setMode(false);el('area').onclick=()=>setMode(true);
el('osm').onchange=e=>e.target.checked?tiles.addTo(map):map.removeLayer(tiles);
el('show-sites').onchange=e=>e.target.checked?markers.addTo(map):map.removeLayer(markers);
el('region').onchange=()=>updateSites('');el('serial').onchange=()=>updateSites();
let searchTimer;
el('site-search').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>updateSites(''),150);};
el('customer-search').oninput=filterRows;el('status').onchange=filterRows;
el('prev').onclick=()=>{page--;renderRows();};el('next').onclick=()=>{page++;renderRows();};el('fit').onclick=fit;
updateSites();
if (location.protocol==='file:') {
  (async()=>{
    el('files').disabled=true;
    try {
      await script('roster-local.js');
      const bytes=Uint8Array.from(atob(window.baliRoster),c=>c.charCodeAt(0));delete window.baliRoster;
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      install(parseAttachment(await new Response(stream).text()));
    } catch {el('message').textContent='Pilih lampiran CSV atau berkas AMI Coms untuk membuka daftar pelanggan.';}
    finally {el('files').disabled=false;}
  })();
}
