'use strict';
const el = id => document.getElementById(id);
const fmt = n => n.toLocaleString('id-ID');
const percent = new Intl.NumberFormat('id-ID',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
const ratio = (count, total) => total ? percent.format(count / total) : '—';
const feederCollator = new Intl.Collator('id',{numeric:true});
let coverageSortKey = 'ratio', coverageDirection = -1;
const { sites, regions, hierarchy } = baliInventory;
const levels = ['region', 'ulp', 'feeder'];
const levelNames = ['UP3', 'ULP', 'penyulang'];
const noMatch = 'Kode trafo tidak ditemukan', ambiguous = 'Kelompok ambigu', incomplete = 'Belum tercantum';
const classification = new Map();
function classify(transformer) {
  const key = String(transformer || '').trim().toUpperCase();
  const choices = (hierarchy.byTransformer[key] || []).map(index => hierarchy.groups[index]);
  const status = !choices.length ? noMatch : choices.length > 1 ? ambiguous :
    choices[0].every(Boolean) ? 'Cocok' : 'Kelompok belum lengkap';
  let diverged = false;
  const path = levels.map((_, i) => {
    if (!choices.length) return noMatch;
    if (!choices.every(group => group[i] === choices[0][i])) diverged = true;
    return diverged ? ambiguous : choices[0][i] || incomplete;
  });
  return {path, choices, status};
}
function feederLabel(code) {
  const name = hierarchy.feederNames[code];
  return name ? name + ' · ' + code : code;
}
const sitesBySN = new Map(), byTrafo = new Map();
for (const site of sites) {
  const [sn, tr, , region] = site;
  if (!classification.has(tr)) classification.set(tr, classify(tr));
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
for (const r of regions) el('customer-region').add(new Option(r,r));
function regionList() { return el('customer-region').value ? [el('customer-region').value] : regions; }
function groupLabel(depth, value) { return depth === 2 ? feederLabel(value) : value; }
function sortGroups(depth, values) {
  return [...values].sort((a,b) => groupLabel(depth,a).localeCompare(groupLabel(depth,b),'id'));
}
function populateLevels() {
  let pool = hierarchy.groups.filter(path => path.every(Boolean)).concat(
    [...classification.values()].filter(group => group.status !== 'Cocok').map(group => group.path));
  levels.forEach((id, depth) => {
    const select = el(id), previous = select.value;
    const enabled = !depth || !!el(levels[depth - 1]).value;
    const values = enabled ? new Set(pool.map(path => path[depth])) : new Set();
    select.replaceChildren(new Option(['Seluruh Bali','Semua ULP','Semua penyulang'][depth],''));
    for (const value of sortGroups(depth,values)) select.add(new Option(groupLabel(depth,value),value));
    select.disabled = !enabled;
    if (values.has(previous)) {
      select.value = previous;
      pool = pool.filter(path => path[depth] === previous);
    }
  });
  drawCoverage();
}
function setLevel(depth, value) {
  el(levels[depth]).value = value;
  for (const id of levels.slice(depth + 1)) el(id).value = '';
  populateLevels();
  updateSites('');
}
function describeGroup(site) {
  const {path, choices, status} = classification.get(site[1]);
  if (!choices.length) return noMatch;
  if (choices.length > 1) return 'Kelompok ambigu (' + choices.map(group =>
    group.map((value,i) => groupLabel(i,value || incomplete)).join(' / ')).join(' atau ') + ')';
  return path.map((value,i) => groupLabel(i,value)).join(' / ') + (status === 'Cocok' ? '' : ' · ' + status);
}
function compareCoverage([codeA, a], [codeB, b]) {
  const byName = feederCollator.compare(feederLabel(codeA),feederLabel(codeB));
  if (coverageSortKey === 'name') return coverageDirection * byName;
  let difference;
  if (coverageSortKey === 'ratio' || coverageSortKey === 'coverage') {
    const metric = coverageSortKey === 'ratio' ? 'dcus' : 'equipped';
    difference = a[metric] * b.transformers - b[metric] * a.transformers;
  } else {
    difference = a[coverageSortKey] - b[coverageSortKey];
  }
  return coverageDirection * difference || byName;
}
function drawCoverage() {
  const selected = levels.map(id => el(id).value);
  const search = el('coverage-search').value.trim().toUpperCase();
  const buckets = new Map();
  let dcus = 0, transformers = 0, equipped = 0;
  hierarchy.groups.forEach((path,index) => {
    const code = path[2];
    if (!code || selected.some((value,i) => value && value !== path[i]) ||
        (search && !feederLabel(code).toUpperCase().includes(search))) return;
    const count = hierarchy.coverage[index];
    if (!buckets.has(code)) buckets.set(code,{dcus:0, transformers:0, equipped:0});
    const bucket = buckets.get(code);
    bucket.dcus += count.dcus; bucket.transformers += count.transformers; bucket.equipped += count.equipped;
    dcus += count.dcus; transformers += count.transformers; equipped += count.equipped;
  });
  const active = [...buckets.values()].filter(bucket => bucket.dcus > 0).length;
  const scope = selected.map((value,i) => groupLabel(i,value)).filter(Boolean).join(' / ') || 'Seluruh Bali';
  el('coverage-scope').textContent = scope + ' · ' + fmt(buckets.size) + ' penyulang' + (search ? ' sesuai pencarian' : '');
  el('coverage-ratio').textContent = ratio(dcus,transformers);
  el('coverage-dcus').textContent = fmt(dcus);
  el('coverage-transformers').textContent = fmt(transformers);
  el('coverage-equipped').textContent = fmt(equipped) + ' (' + ratio(equipped,transformers) + ')';
  el('coverage-feeders').textContent = fmt(active) + ' dari ' + fmt(buckets.size);
  const body = el('coverage-rows');
  const rows = document.createDocumentFragment();
  for (const [code,bucket] of [...buckets].sort(compareCoverage)) {
    const row = document.createElement('tr'), cell = row.insertCell();
    const name = hierarchy.feederNames[code];
    cell.textContent = name || code;
    if (name) cell.append(node('small',code));
    for (const value of [fmt(bucket.dcus),fmt(bucket.transformers),ratio(bucket.dcus,bucket.transformers),
      fmt(bucket.equipped),ratio(bucket.equipped,bucket.transformers)]) row.insertCell().textContent = value;
    rows.append(row);
  }
  body.replaceChildren(rows);
  if (!buckets.size) {
    const cell = body.insertRow().insertCell(); cell.colSpan = 6; cell.textContent = 'Tidak ada penyulang distribusi yang sesuai.';
  }
}
function drawCommunication() {
  const conditions = Object.entries(baliInventory.communication);
  const totals = new Map();
  const rowTotals = new Map();
  let total = 0;
  for (const [condition, counts] of conditions) {
    let subtotal = 0;
    for (const [medium, count] of Object.entries(counts)) {
      totals.set(medium,(totals.get(medium) || 0) + count);
      subtotal += count;
    }
    rowTotals.set(condition,subtotal);
    total += subtotal;
  }
  const media = [...totals.keys()].sort((a,b) => totals.get(b) - totals.get(a) || a.localeCompare(b,'id'));
  const columns = el('media-columns');
  for (const label of ['Kondisi lapangan',...media,'Total DCU']) {
    const th = node('th',label); th.scope = 'col'; columns.append(th);
  }
  conditions.sort(([a],[b]) => rowTotals.get(b) - rowTotals.get(a) || a.localeCompare(b,'id'));
  const body = el('media-rows');
  for (const [condition, counts] of conditions) {
    const row = body.insertRow(), th = node('th',condition);
    th.scope = 'row'; row.append(th);
    for (const medium of media) row.insertCell().textContent = fmt(counts[medium] || 0);
    row.insertCell().textContent = fmt(rowTotals.get(condition));
  }
  const footer = el('media-total'), th = node('th','Total DCU unik');
  th.scope = 'row'; footer.append(th);
  for (const medium of media) {
    const count = totals.get(medium);
    footer.insertCell().textContent = fmt(count) + ' (' + ratio(count,total) + ')';
  }
  footer.insertCell().textContent = fmt(total);
}
function drawGroupSummary() {
  const depth = el('ulp').value ? 2 : el('region').value ? 1 : 0;
  const label = levelNames[depth], buckets = new Map(), statuses = new Map();
  for (const site of visible) {
    const {path, status} = classification.get(site[1]), key = path[depth];
    if (!buckets.has(key)) buckets.set(key,{sns:new Set(), entries:0, points:0});
    const bucket = buckets.get(key);
    bucket.sns.add(site[0]); bucket.entries++;
    if (site[4] !== null && site[5] !== null) bucket.points++;
    statuses.set(status,(statuses.get(status) || 0) + 1);
  }
  const matched = statuses.get('Cocok') || 0;
  el('group-count').textContent = fmt(matched);
  el('review-count').textContent = fmt(visible.length - matched);
  el('group-title').textContent = 'DCU per ' + label;
  el('group-column').textContent = depth === 2 ? 'Penyulang' : label;
  const body = el('group-summary'); body.replaceChildren();
  for (const key of sortGroups(depth,buckets.keys())) {
    const bucket = buckets.get(key), row = body.insertRow(), cell = row.insertCell();
    if (el(levels[depth]).value === key) cell.textContent = groupLabel(depth,key);
    else {
      const button = node('button',groupLabel(depth,key));
      button.className = 'text-btn'; button.onclick = () => setLevel(depth,key); cell.append(button);
    }
    for (const count of [bucket.sns.size,bucket.entries,bucket.points]) row.insertCell().textContent = fmt(count);
  }
  if (!buckets.size) {
    const cell = body.insertRow().insertCell(); cell.colSpan = 4; cell.textContent = 'Tidak ada entri inventaris dalam hasil ini.';
  }
  const details = [...statuses].filter(([status]) => status !== 'Cocok').map(([status,n]) => fmt(n)+' '+status.toLowerCase());
  el('join-note').textContent = 'Kelompok berasal dari pencocokan nomor trafo DCU dengan kode pada deskripsi trafo distribusi.' +
    (details.length ? ' Perlu diperiksa dalam hasil ini: ' + details.join(', ') + '.' : '');
}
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
  const path = levels.map(id => el(id).value);
  if (!sitesBySN.get(sn)?.some(site => path.every((value,i) => !value || classification.get(site[1]).path[i] === value))) {
    for (const id of levels) el(id).value = '';
    populateLevels();
  }
  updateSites(sn);
}
function renderMap() {
  markers.clearLayers(); map.closePopup();
  const located = visible.filter(s => s[4] !== null && s[5] !== null);
  bounds = L.latLngBounds([]);
  const grid = new Map();
  for (const site of located) {
    const [sn, tr, , , lat, lon] = site;
    bounds.extend([lat,lon]);
    if (areaMode) {
      const y=Math.floor(lat*100), x=Math.floor(lon*100), id=y+','+x;
      if (!grid.has(id)) grid.set(id,{y,x,n:0});
      grid.get(id).n++;
    } else {
      const marker = L.circleMarker([lat,lon],{radius:4,color:'#002941',weight:1,fillColor:'#fd6e6e',fillOpacity:.92});
      marker.bindPopup(() => {
        const box = node('div',''); box.className='popup';
        box.append(node('strong','DCU '+sn),node('span','Trafo '+(tr || '—')),node('span',describeGroup(site)),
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
  if (el('serial').value) for (const site of visible) {
    el('map-note').append(node('div','Trafo '+(site[1] || '—')+' · '+describeGroup(site)));
  }
  el('fit').disabled=!located.length;fit();
}
function updateSites(selected = el('serial').value) {
  const path = levels.map(id => el(id).value), q = el('site-search').value.trim().toUpperCase();
  const pool = sites.filter(site => {
    const group = classification.get(site[1]).path;
    return path.every((value,i) => !value || value === group[i]) &&
      (!q || [site[0],site[1],...group,feederLabel(group[2])].some(v => String(v).toUpperCase().includes(q)));
  });
  const seen=new Set(), options=document.createDocumentFragment();
  options.append(new Option('Semua DCU dalam hasil',''));
  for (const [sn,tr] of pool) if (!seen.has(sn)) {
    seen.add(sn);options.append(new Option(sn+' · '+(tr || '—'),sn));
  }
  el('serial').replaceChildren(options);el('serial').value=seen.has(selected)?selected:'';
  visible=el('serial').value?pool.filter(s=>s[0]===selected):pool;
  drawGroupSummary();renderMap();filterRows();
}
function setMode(area) {
  areaMode=area;el('actual').setAttribute('aria-pressed',String(!area));el('area').setAttribute('aria-pressed',String(area));
  el('layer-label').textContent=area?'Area DCU':'Titik DCU';renderMap();
}
function filterRows() {
  const q=el('customer-search').value.trim().toLowerCase(), status=el('status').value;
  const scoped = levels.some(id => el(id).value) || el('serial').value || el('site-search').value.trim();
  const serials = scoped ? new Set(visible.map(site => site[0])) : null;
  filtered=[];
  for (const region of regionList()) for (const row of directory.get(region) || []) {
    if ((!serials || serials.has(row[4])) && (!status || row[5]===status) &&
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
levels.forEach((id,depth) => { el(id).onchange = () => setLevel(depth,el(id).value); });
el('customer-region').onchange=()=>{drawSummary();filterRows();map.closePopup();};
el('serial').onchange=()=>updateSites();
let searchTimer;
el('site-search').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>updateSites(''),150);};
el('coverage-search').oninput=drawCoverage;
const sortButtons = document.querySelectorAll('.coverage-table [data-sort]');
for (const button of sortButtons) button.onclick = () => {
  const key = button.dataset.sort;
  coverageDirection = key === coverageSortKey ? -coverageDirection : key === 'name' ? 1 : -1;
  coverageSortKey = key;
  for (const item of sortButtons) {
    const selected = item === button;
    if (selected) item.parentElement.setAttribute('aria-sort',coverageDirection === 1 ? 'ascending' : 'descending');
    else item.parentElement.removeAttribute('aria-sort');
    item.querySelector('span').textContent = selected ? (coverageDirection === 1 ? '↑' : '↓') : '↕';
  }
  drawCoverage();
  button.closest('.scroll').scrollTop = 0;
};
el('customer-search').oninput=filterRows;el('status').onchange=filterRows;
el('prev').onclick=()=>{page--;renderRows();};el('next').onclick=()=>{page++;renderRows();};el('fit').onclick=fit;
const withoutFeeder = hierarchy.coverage.reduce((sum,c,i) => sum + (hierarchy.groups[i][2] ? 0 : c.transformers),0);
const excludedSNs = sitesBySN.size - hierarchy.coverage.reduce((sum,c) => sum + c.dcus,0);
el('coverage-exclusions').textContent = 'Inventaris seluruh Bali mencakup semua status aset. Perhitungan per penyulang mengecualikan ' +
  fmt(withoutFeeder) + ' trafo tanpa penyulang dan ' + fmt(excludedSNs) + ' SN DCU yang kelompok penyulangnya belum pasti.';
populateLevels();drawSummary();updateSites();drawCommunication();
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
