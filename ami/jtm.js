'use strict';

// CircularString stores a start, a point on the arc, and an end for each arc.
function linearizeArc(start, middle, end) {
  const [ax, ay] = start;
  const bx = middle[0] - ax, by = middle[1] - ay;
  const cx = end[0] - ax, cy = end[1] - ay;
  const det = 2 * (bx * cy - by * cx);
  if (Math.abs(det) < 1e-10) return [middle, end];
  const dx = ((bx * bx + by * by) * cy - (cx * cx + cy * cy) * by) / det;
  const dy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / det;
  const radius = Math.hypot(dx, dy);
  const from = Math.atan2(-dy, -dx), to = Math.atan2(cy - dy, cx - dx);
  const tau = 2 * Math.PI;
  let sweep = (to - from + tau) % tau;
  if (det < 0) sweep -= tau;
  const steps = Math.max(2, Math.ceil(Math.abs(sweep) / (Math.PI / 36)));
  const result = [];
  for (let i = 1; i < steps; i++) {
    const angle = from + sweep * i / steps;
    result.push([ax + dx + radius * Math.cos(angle), ay + dy + radius * Math.sin(angle)]);
  }
  result.push(end);
  return result;
}

function readJtmPaths(bytes, srid) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  function geometry() {
    const le = view.getUint8(offset++) === 1;
    const type = view.getUint32(offset, le), size = view.getUint32(offset + 4, le);
    offset += 8;
    if (type === 2 || type === 8) {
      const points = [];
      for (let i = 0; i < size; i++, offset += 16) {
        points.push([view.getFloat64(offset, le), view.getFloat64(offset + 8, le)]);
      }
      if (type === 2) return [points];
      const line = points.slice(0, 1);
      for (let i = 2; i < size; i += 2) line.push(...linearizeArc(points[i-2], points[i-1], points[i]));
      return [line];
    }
    // MultiLineString, CompoundCurve, MultiCurve. Each child has its own WKB header.
    if (![5, 9, 11].includes(type)) throw new Error('Tipe geometri JTM tidak didukung (' + type + ').');
    const parts = [];
    for (let i = 0; i < size; i++) parts.push(...geometry());
    return parts;
  }
  return geometry().filter(path => path.length > 1).map(path => path.map(([x, y]) =>
    srid === 3857 ? L.CRS.EPSG3857.unproject(L.point(x, y)) : L.latLng(y, x)));
}

function readJtm(SQL, bytes) {
  const db = new SQL.Database(new Uint8Array(bytes));
  try {
    const srid = db.exec("SELECT srid FROM geometry_columns WHERE lower(f_table_name) = 'jtm'")[0]?.values[0][0];
    if (![4326, 3857].includes(srid)) throw new Error('Sistem koordinat JTM tidak dikenali.');
    const segments = [];
    db.each('SELECT globalid_1, nama_jurus, GEOMETRY FROM jtm WHERE GEOMETRY IS NOT NULL', row => {
      const paths = readJtmPaths(row.GEOMETRY, srid);
      if (paths.length) segments.push({ id: row.globalid_1, name: String(row.nama_jurus || ''), paths, stations: [] });
    });
    return segments;
  } finally { db.close(); }
}

function linkJtm(stations, segments) {
  const byName = new Map(), byId = new Map();
  const normId = id => String(id ?? '').trim().replace(/[{}]/g, '').toUpperCase();
  for (const segment of segments) {
    byId.set(normId(segment.id), segment);
    const names = segment.name.toUpperCase().replace(/\s+/g, ' ').match(/\b(?:GD|GH|KP) [A-Z0-9_]+(?:[.-][A-Z0-9_]+)*/g) || [];
    for (const name of new Set(names)) {
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name).push(segment);
    }
  }
  for (const station of stations) {
    const direct = byId.get(normId(station.jtmId));
    station.jtmConfirmed = !!direct;
    station.segments = direct ? [direct] : byName.get(station.name.toUpperCase()) || [];
    for (const segment of station.segments) segment.stations.push(station);
  }
}

function stationJtmInfo(station) {
  const box = element('div', undefined, 'jtm-info');
  const segments = station.segments || [];
  box.append(element('strong', station.jtmConfirmed ? 'Induk JTM berdasarkan ID' : 'Kandidat JTM dari nama segmen'));
  if (!segments.length) box.append(element('div', 'Belum ditemukan.'));
  for (const segment of segments) box.append(element('div', segment.name));
  return box;
}

function installJtm(segments) {
  const notice = byId('jtm-status');
  notice.hidden = !segments.length;
  if (segments.length && network) {
    linkJtm(network.stations, segments);
    const confirmed = network.stations.filter(s => s.jtmConfirmed).length;
    const candidates = network.stations.filter(s => !s.jtmConfirmed && s.segments.length).length;
    notice.textContent = 'Induk JTM: ' + confirmed + ' gardu cocok lewat ID, ' + candidates +
      ' gardu tercantum pada nama segmen, ' + (network.stations.length - confirmed - candidates) +
      ' belum terpetakan. Klik gardu untuk menyorot segmen terkait.';
  } else if (segments.length) {
    notice.textContent = 'Untuk melihat relasi gardu ke JTM, sertakan berkas SQLite gardu saat membuka data.';
  }
  customerMap.setJtm(segments);
}
