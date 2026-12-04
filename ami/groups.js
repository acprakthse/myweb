'use strict';

let activeGroup = null;

function installGroups(segments) {
  const feederGroups = new Map(), segmentGroups = new Map(), aliases = new Map();
  function group(index, key, label) {
    if (!index.has(key)) index.set(key, { key, label, stations: new Set(), rows: new Set(), dcus: new Set(), segments: new Set() });
    return index.get(key);
  }
  const unknown = index => group(index, '?', 'Belum terpetakan');
  const clean = value => String(value ?? '').trim().toUpperCase();
  const shortName = name => clean(name).replace(/^MVCABLE\s+/, '');
  for (const seg of segments) group(segmentGroups, seg.id, seg.name || seg.id).segments.add(seg);
  for (const station of network?.stations || []) {
    const id = clean(station.feederId), name = clean(station.feederName);
    const f = id || name ? group(feederGroups, id ? 'id/' + id : 'nama/' + shortName(name),
      [name, id].filter(Boolean).join(' · ')) : unknown(feederGroups);
    f.stations.add(station);
    station.feederGroup = f;
    if (name) {
      const code = shortName(name);
      if (!aliases.has(code)) aliases.set(code, new Set());
      aliases.get(code).add(f);
    }
    for (const seg of station.segments || []) {
      f.segments.add(seg);
      segmentGroups.get(seg.id).stations.add(station);
    }
    if (segments.length && !station.segments?.length) unknown(segmentGroups).stations.add(station);
  }
  function addCustomer(g, c) {
    g.rows.add(c);
    const dcu = String(c.row[columns.dcu_id] ?? '').trim();
    if (dcu) g.dcus.add(dcu);
  }
  for (const c of customers) {
    let f = c.station?.feederGroup;
    if ((!f || f.key === '?') && c.feeders.length === 1) {
      const name = shortName(c.feeders[0]), matches = aliases.get(name);
      if (!matches) f = group(feederGroups, 'nama/' + name, name);
      else if (matches.size === 1) f = matches.values().next().value;
    }
    c.feederGroup = f || unknown(feederGroups);
    addCustomer(c.feederGroup, c);
    if (segments.length) {
      if (c.station?.segments?.length) {
        for (const seg of c.station.segments) addCustomer(segmentGroups.get(seg.id), c);
      } else addCustomer(unknown(segmentGroups), c);
    }
  }

  const mode = byId('group-mode'), choice = byId('group-filter'), recap = byId('group-recap');
  let options = [];
  activeGroup = null;
  mode.value = '';
  mode.querySelector('[value="jtm"]').disabled = !segments.length;
  byId('group-tools').hidden = false;
  function selectGroup() {
    activeGroup = options.find(g => g.key === choice.value) || null;
    if (network) {
      const select = byId('station-filter');
      select.replaceChildren(new Option('Semua gardu', ''));
      if (!activeGroup || [...activeGroup.rows].some(c => !c.station)) select.add(new Option('Induk belum terpetakan', '?'));
      for (const s of activeGroup?.stations || network.stations) {
        select.add(new Option(s.name + ' · ' + number.format(s.customers) + ' pelanggan', s.id));
      }
      byId('dcu-filter').value = '';
      updateDcuOptions();
    }
    customerMap.scopeJtm(activeGroup?.segments || segments);
    applyFilter();
  }
  function renderRecap() {
    const body = byId('group-body');
    body.replaceChildren();
    if (!recap.open || !mode.value) return;
    for (const g of options) {
      const row = body.insertRow(), button = element('button', g.label, 'id');
      button.onclick = () => { choice.value = g.key; selectGroup(); };
      row.insertCell().append(button);
      for (const n of [g.stations.size, g.rows.size, g.dcus.size]) row.insertCell().textContent = number.format(n);
    }
  }
  function setMode() {
    const index = mode.value === 'jtm' ? segmentGroups : feederGroups;
    options = [...index.values()].sort((a,b) => a.key === '?' ? 1 : b.key === '?' ? -1 : a.label.localeCompare(b.label, 'id'));
    choice.replaceChildren(new Option('Semua kelompok', ''));
    if (mode.value) for (const g of options) choice.add(new Option(g.label + ' · ' + number.format(g.rows.size) + ' pelanggan', g.key));
    byId('group-choice').hidden = recap.hidden = byId('group-note').hidden = !mode.value;
    byId('group-note').textContent = mode.value === 'jtm'
      ? 'Kelompok JTM mengikuti relasi gardu ke segmen. Kandidat dari nama segmen dapat muncul di beberapa kelompok.'
      : 'Feeder mengikuti inventaris gardu. Jika penyulang gardu belum diketahui, digunakan penyulang_1 pelanggan yang tunggal.';
    renderRecap();
  }
  mode.onchange = () => { setMode(); selectGroup(); };
  choice.onchange = selectGroup;
  recap.ontoggle = renderRecap;
  setMode();
  return feederGroups;
}
