'use strict';

function readGardu(SQL, bytes) {
  const db = new SQL.Database(new Uint8Array(bytes));
  try {
    const columns = db.exec('PRAGMA table_info(blokgardu)')[0]?.values || [];
    const names = new Set(columns.map(col => col[1].toLowerCase()));
    const extra = ['id_jtm', 'id_penyulang', 'penyulang'].map(key => names.has(key) ? key : 'NULL');
    return db.exec('SELECT id_gardu, name_gardu, lat, long, ' + extra.join(', ') + ' FROM blokgardu ORDER BY name_gardu')[0]?.values || [];
  } finally { db.close(); }
}

function readCustomerGIS(SQL, bytes) {
  const db = new SQL.Database(new Uint8Array(bytes));
  const records = new Map();
  try {
    const cols = db.exec('PRAGMA table_info(app_qgis__pelanggan)')[0]?.values || [];
    const feeder = cols.some(col => col[1].toLowerCase() === 'penyulang_1') ? 'penyulang_1' : 'NULL AS penyulang_1';
    db.each('SELECT DISTINCT idpel, latitude, longitude, nomor_gardu, ' + feeder + ' FROM app_qgis__pelanggan', row => {
      const key = customerKey(row.idpel);
      if (!key) return;
      if (!records.has(key)) records.set(key, { points: [], parents: [], feeders: [] });
      const { points, parents, feeders } = records.get(key);
      const code = String(row.penyulang_1 ?? '').trim().toUpperCase();
      if (code && !feeders.includes(code)) feeders.push(code);
      const name = String(row.nomor_gardu ?? '').trim().toUpperCase();
      if (name && !parents.includes(name)) parents.push(name);
      const lat = row.latitude, lon = row.longitude;
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 &&
          Math.abs(lon) <= 180 && (lat || lon) && !points.some(p => p[0] === lat && p[1] === lon)) {
        points.push([lat, lon]);
      }
    });
    return records;
  } finally { db.close(); }
}

function buildNetwork(stationRows, rows, dcuColumn) {
  const stations = [], names = new Map(), dcus = new Map();
  for (const [id, rawName, lat, lon, jtmId, feederId, feederName] of stationRows) {
    const name = String(rawName ?? '').trim();
    const station = { id, name, jtmId, feederId, feederName, coords: null, customers: 0, dcus: new Map() };
    if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 &&
        Math.abs(lon) <= 180 && (lat || lon)) station.coords = [lat, lon];
    const key = name.toUpperCase();
    if (!names.has(key)) names.set(key, []);
    names.get(key).push(station);
    stations.push(station);
  }
  let matched = 0;
  for (const customer of rows) {
    const refs = customer.parents;
    const matches = refs.length === 1 ? names.get(refs[0]) : null;
    const station = matches?.length === 1 ? matches[0] : null;
    customer.station = station;
    customer.dcu = String(customer.row[dcuColumn] ?? '').trim();
    if (customer.dcu) {
      if (!dcus.has(customer.dcu)) dcus.set(customer.dcu, new Set());
      if (station) dcus.get(customer.dcu).add(station);
    }
    if (!station) continue;
    matched++;
    station.customers++;
    if (customer.dcu) station.dcus.set(customer.dcu, (station.dcus.get(customer.dcu) || 0) + 1);
  }
  return { stations, dcus, matched };
}

let network = null;
function updateDcuOptions() {
  const station = network.stations.find(s => s.id === byId('station-filter').value);
  const select = byId('dcu-filter'), previous = select.value;
  select.replaceChildren(new Option('Semua DCU', ''));
  const ids = station ? station.dcus.keys() : activeGroup ? activeGroup.dcus : network.dcus.keys();
  for (const id of Array.from(ids).sort()) {
    select.add(new Option(station ? id + ' · ' + number.format(station.dcus.get(id)) + ' pelanggan' : id, id));
  }
  if ([...select.options].some(o => o.value === previous)) select.value = previous;
}

function installNetwork(stationRows) {
  activeGroup = null;
  network = stationRows ? buildNetwork(stationRows, customers, columns.dcu_id) : null;
  byId('network-tools').hidden = !network;
  byId('station-switch').hidden = !network;
  byId('network-status').hidden = !network;
  if (!network) {
    byId('station-filter').replaceChildren();
    byId('dcu-filter').replaceChildren();
    customerMap.showStations([]);
    return;
  }
  const select = byId('station-filter');
  select.replaceChildren(new Option('Semua gardu', ''), new Option('Induk belum terpetakan', '?'));
  for (const s of network.stations) select.add(new Option(s.name + ' · ' + number.format(s.customers) + ' pelanggan', s.id));
  byId('dcu-filter').replaceChildren();
  updateDcuOptions();
  select.onchange = () => { updateDcuOptions(); applyFilter(); };
  byId('dcu-filter').onchange = applyFilter;
}

function updateNetworkMap(rows) {
  if (!network) return;
  const station = byId('station-filter').value, dcu = byId('dcu-filter').value;
  const hasFilter = station || dcu || byId('query').value.trim() || byId('filter').value !== 'all';
  const visible = new Set(rows.map(c => c.station).filter(Boolean));
  const pool = activeGroup ? [...activeGroup.stations] : network.stations;
  const stations = hasFilter ? pool.filter(s => visible.has(s) || s.id === station) : pool;
  customerMap.showStations(stations);
  const message = activeGroup ? [activeGroup.label, number.format(stations.length) + ' gardu ditampilkan',
    number.format(rows.length) + ' baris pelanggan sesuai filter'] :
    [number.format(network.matched) + ' pelanggan memiliki induk gardu terpetakan',
      number.format(customers.length - network.matched) + ' belum terpetakan'];
  if (dcu) message.push('DCU ' + dcu + ' terkait dengan ' + network.dcus.get(dcu).size + ' gardu di seluruh data');
  byId('network-status').textContent = message.join(' · ') + '.';
}
