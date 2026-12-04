'use strict';

// Keep one sorted point index for both canvas tiles and click selection.
// Coordinates at zoom zero scale by 2 ** zoom in Leaflet's Web Mercator CRS.
class CustomerTiles extends L.GridLayer {
  setCustomers(customers) {
    this.points = [];
    this.bounds = L.latLngBounds([]);
    for (const customer of customers) {
      for (const coords of customer.points || []) {
        const { x, y } = L.CRS.EPSG3857.latLngToPoint(L.latLng(coords), 0);
        this.points.push({ x, y, customer, coords });
        this.bounds.extend(coords);
      }
    }
    this.points.sort((a, b) => a.x - b.x);
    return this.redraw();
  }

  visit(left, top, right, bottom, callback) {
    let lo = 0, hi = this.points.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (this.points[mid].x < left) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < this.points.length; i++) {
      const point = this.points[i];
      if (point.x > right) break;
      if (point.y >= top && point.y <= bottom) callback(point);
    }
  }

  createTile(coords) {
    const canvas = document.createElement('canvas');
    const size = this.getTileSize().x;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * density);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / size, canvas.height / size);
    const scale = 2 ** coords.z, x = coords.x * size, y = coords.y * size;
    const radius = coords.z < 14 ? 1.5 : coords.z < 17 ? 2.6 : 4;
    const pad = radius + 1;
    ctx.fillStyle = '#FD6E6E';
    ctx.strokeStyle = '#002941';
    ctx.lineWidth = .9;
    this.visit((x - pad) / scale, (y - pad) / scale, (x + size + pad) / scale,
      (y + size + pad) / scale, point => {
        const px = point.x * scale - x, py = point.y * scale - y;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, 2 * Math.PI);
        ctx.fill();
        if (coords.z >= 15) ctx.stroke();
      });
    return canvas;
  }

  nearest(latlng, zoom) {
    const { x, y } = L.CRS.EPSG3857.latLngToPoint(latlng, 0);
    const radius = 8 / 2 ** zoom;
    let best = radius ** 2, hits = [];
    this.visit(x - radius, y - radius, x + radius, y + radius, point => {
      const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (distance > best) return;
      if (distance < best) hits = [];
      best = distance;
      hits.push(point);
    });
    return hits;
  }
}

function makeBaseMap(id, toggle, notice) {
  const map = L.map(id, { minZoom: 2, maxZoom: 20, zoomSnap: .25, fadeAnimation: false });
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxNativeZoom: 19, maxZoom: 20, noWrap: true,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  });
  osm.addTo(map);
  map.setView([-6.82, 107.45], 12);
  L.control.scale({ imperial: false }).addTo(map);
  const osmNotice = byId(notice);
  const updateOsmNotice = () => {
    osmNotice.hidden = !map.hasLayer(osm) || !osm.getContainer()?.querySelector('.osm-failed');
  };
  osm.on('tileerror', e => { e.tile.classList.add('osm-failed'); updateOsmNotice(); });
  osm.on('load', updateOsmNotice);
  byId(toggle).onchange = e => {
    if (e.target.checked) osm.addTo(map);
    else map.removeLayer(osm);
    updateOsmNotice();
  };
  return map;
}

function makeCustomerMap(onDetail) {
  const map = makeBaseMap('map', 'osm-layer', 'osm-notice');
  let fitPending = false;
  const tiles = new CustomerTiles({ noWrap: true, pane: 'overlayPane', keepBuffer: 1 });
  const stations = L.featureGroup();
  map.createPane('jtmPane').style.zIndex = 380;
  const jtm = L.featureGroup();
  const normalLine = { color: '#226c88', weight: 3, opacity: .85 };
  const highlightedLine = { color: '#b94437', weight: 5, opacity: 1 };
  let highlighted = [], jtmBounds = L.latLngBounds([]);
  function highlightStation(station) {
    for (const segment of highlighted) segment.line.setStyle(normalLine);
    highlighted = station?.segments || [];
    for (const segment of highlighted) segment.line.setStyle(highlightedLine).bringToFront();
  }
  byId('jtm-layer').onchange = event => {
    if (event.target.checked) jtm.addTo(map);
    else map.removeLayer(jtm);
  };
  const connections = L.layerGroup().addTo(map);
  let stationBounds = L.latLngBounds([]);
  byId('station-layer').onchange = e => {
    if (e.target.checked) stations.addTo(map);
    else { map.removeLayer(stations); connections.clearLayers(); }
  };
  map.on('popupclose', () => connections.clearLayers());
  tiles.setCustomers([]);
  tiles.addTo(map);

  byId('customer-layer').onchange = e => {
    if (e.target.checked) tiles.addTo(map);
    else { map.closePopup(); map.removeLayer(tiles); }
  };
  function fit() {
    fitPending = !map.getContainer().clientWidth;
    if (fitPending) return;
    const bounds = L.latLngBounds([]);
    bounds.extend(tiles.bounds);
    if (map.hasLayer(stations)) bounds.extend(stationBounds);
    if (map.hasLayer(jtm) && !byId('query').value && byId('filter').value === 'all' &&
        !byId('station-filter').value && !byId('dcu-filter').value) bounds.extend(jtmBounds);
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 18, animate: false });
  }
  byId('fit-map').onclick = fit;

  function popup(hits) {
    if (!hits.length) return;
    const content = element('div', undefined, 'point-details');
    for (const { customer } of hits) {
      const name = customer.row[columns.name];
      const id = customer.row[columns.customer_id];
      const detail = element('button', id || 'Detail pelanggan', 'id');
      detail.onclick = () => onDetail(customer);
      content.append(element('strong', name || 'Pelanggan AMI'), detail);
      if (network) {
        content.append(element('span', 'Gardu: ' + (customer.station?.name || 'Induk belum terpetakan')),
          element('span', 'DCU (AMI): ' + (customer.dcu || 'Tidak tercatat')));
      }
    }
    content.append(element('div', hits[0].coords.join(', '), 'minor'));
    L.popup({ maxHeight: 200 }).setLatLng(hits[0].coords).setContent(content).openOn(map);
    connections.clearLayers();
    if (map.hasLayer(stations)) {
      for (const { customer, coords } of hits) {
        if (customer.station?.coords) L.polyline([coords, customer.station.coords], {
          color: '#002941', dashArray: '5 5', weight: 2, interactive: false
        }).addTo(connections);
      }
    }
  }
  map.on('click', e => {
    if (map.hasLayer(tiles)) popup(tiles.nearest(e.latlng, map.getZoom()));
  });
  return {
    setJtm(segments) {
      map.removeLayer(jtm);
      jtm.clearLayers();
      highlighted = [];
      byId('jtm-switch').hidden = !segments.length;
      for (const segment of segments) {
        const line = L.polyline(segment.paths, { ...normalLine, pane: 'jtmPane', bubblingMouseEvents: false });
        line.bindPopup(() => {
          const box = element('div', undefined, 'point-details');
          box.append(element('strong', segment.name || 'Segmen JTM'));
          for (const station of segment.stations) {
            box.append(element('span', station.name + (station.jtmConfirmed ? ' · cocok ID' : ' · kandidat dari nama')));
          }
          return box;
        });
        segment.line = line.addTo(jtm);
      }
      jtmBounds = jtm.getBounds();
      byId('jtm-label').textContent = 'JTM (' + number.format(segments.length) + ' segmen)';
      if (segments.length && byId('jtm-layer').checked) jtm.addTo(map);
    },
    scopeJtm(segments) {
      jtm.clearLayers();
      for (const seg of segments) jtm.addLayer(seg.line);
      jtmBounds = jtm.getBounds();
      byId('jtm-label').textContent = 'JTM (' + number.format(jtm.getLayers().length) + ' segmen)';
    },
    showStations(list) {
      highlightStation(list.find(s => s.id === byId('station-filter').value));
      stations.clearLayers();
      connections.clearLayers();
      stationBounds = L.latLngBounds([]);
      for (const s of list) {
        if (!s.coords) continue;
        stationBounds.extend(s.coords);
        const marker = L.circleMarker(s.coords, { radius: s.dcus.size ? 6 : 4, weight: 2,
          color: '#002941', fillColor: s.dcus.size ? '#B6DFED' : '#fff', fillOpacity: 1,
          bubblingMouseEvents: false });
        marker.bindTooltip(element('span', s.name));
        marker.on('click', () => {
          highlightStation(s);
          const content = element('div', undefined, 'point-details');
          content.append(element('strong', s.name), element('span', s.id),
            element('span', number.format(s.customers) + ' pelanggan AMI · ' + s.dcus.size + ' DCU terkait'));
          if (s.feederGroup) content.append(element('span', 'Feeder: ' + s.feederGroup.label));
          for (const [id, count] of s.dcus) content.append(element('span', id + ' · ' + number.format(count) + ' pelanggan'));
          if (s.segments) content.append(stationJtmInfo(s));
          const choose = element('button', 'Tampilkan pelanggan gardu');
          choose.onclick = () => {
            byId('station-filter').value = s.id;
            byId('dcu-filter').value = '';
            byId('query').value = '';
            byId('filter').value = 'all';
            updateDcuOptions();
            applyFilter();
          };
          content.append(choose);
          L.popup({ maxHeight: 200 }).setLatLng(s.coords).setContent(content).openOn(map);
        });
        marker.addTo(stations);
      }
      if (byId('station-layer').checked) stations.addTo(map);
    },
    resize() { map.invalidateSize({ pan: false }); if (fitPending) fit(); },
    setCustomers(rows) {
      map.closePopup();
      tiles.setCustomers(rows);
      const count = tiles.points.length;
      byId('point-count').textContent = number.format(count) + ' titik';
      byId('fit-map').disabled = !count && !stationBounds.isValid() && !jtmBounds.isValid();
      byId('empty-map').hidden = !!count;
      fit();
    },
    focus(customer, coords) {
      byId('customer-layer').checked = true;
      tiles.addTo(map);
      byId('map-panel').scrollIntoView({ block: 'start' });
      map.setView(coords, 18, { animate: false });
      popup([{ customer, coords }]);
    }
  };
}

function makeAreaMap() {
  const map = makeBaseMap('area-map', 'area-osm', 'area-osm-notice');
  let areas = L.featureGroup();
  byId('area-layer').onchange = e => {
    if (e.target.checked) areas.addTo(map);
    else map.removeLayer(areas);
  };
  function fit() {
    const bounds = areas.getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 18, animate: false });
  }
  byId('area-fit').onclick = fit;
  return {
    resize() { map.invalidateSize({ pan: false }); },
    setAreas(cells, label = 'pelanggan', breaks = [100, 500]) {
      map.removeLayer(areas);
      areas = L.featureGroup();
      for (const [y, x, count] of cells) {
        const bounds = [[y / 100, x / 100], [(y + 1) / 100, (x + 1) / 100]];
        const fillColor = count < breaks[0] ? '#B6DFED' : count < breaks[1] ? '#FD6E6E' : '#002941';
        const cell = L.rectangle(bounds, { color: '#002941', weight: .8, fillOpacity: .68, fillColor });
        const description = number.format(count) + ' ' + label + ' di area ini';
        cell.bindTooltip(description).bindPopup(description).addTo(areas);
      }
      if (byId('area-layer').checked) areas.addTo(map);
      byId('area-count').textContent = number.format(cells.length) + ' area';
      byId('area-fit').disabled = !cells.length;
      fit();
    },
  };
}
