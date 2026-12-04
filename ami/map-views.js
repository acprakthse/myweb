'use strict';

function initMapViews(defaultView, loadSummary) {
  let areaMap, areaData, drawnMetric;
  const metricSelect = byId('area-metric');
  const areaPanel = byId('area-view');

  function drawAreas() {
    if (areaPanel.hidden || !areaData || drawnMetric === metricSelect.value) return;
    const [customers, network] = areaData;
    const metric = metricSelect.value;
    const description = {
      customers: number.format(customers.located) + ' pelanggan dalam ' + customers.cells.length +
        ' area berukuran sekitar 1,1 × 1,1 km. ' + number.format(customers.total - customers.located) + ' pelanggan belum memiliki koordinat.',
      stations: 'Jumlah gardu distribusi yang tercatat di setiap area.',
      dcus: 'Jumlah DCU unik yang terkait dengan gardu di setiap area. Satu DCU dapat terhitung di beberapa area.'
    };
    const labels = {customers: 'pelanggan', stations: 'gardu distribusi', dcus: 'DCU terkait gardu'};
    const cells = metric === 'customers' ? customers.cells : network.cells
      .map(([y, x, stations, dcus]) => [y, x, metric === 'stations' ? stations : dcus])
      .filter(cell => cell[2] > 0);
    const levels = metric === 'customers' ? [100, 500] : [5, 20];
    areaMap.setAreas(cells, labels[metric], levels);
    byId('overview-count').textContent = description[metric];
    const legend = ['1–' + (levels[0] - 1), levels[0] + '–' + (levels[1] - 1), levels[1] + ' atau lebih'];
    document.querySelectorAll('.legend b').forEach((b, i) => { b.textContent = legend[i]; });
    drawnMetric = metric;
  }

  async function initAreas() {
    areaMap = makeAreaMap();
    try {
      areaData = await loadSummary();
      const grid = areaData[1];
      byId('network-summary').textContent = number.format(grid.stations) + ' gardu inventaris · ' +
        number.format(grid.matched) + ' pelanggan terhubung ke ' + grid.linkedStations + ' gardu · ' +
        grid.dcus + ' DCU unik. ' + grid.sharedDcus + ' DCU terkait dengan beberapa gardu. ' +
        number.format(grid.unresolved) + ' pelanggan belum memiliki induk yang dapat dipastikan.';
      metricSelect.disabled = false;
      drawAreas();
    } catch {
      byId('overview-count').textContent = 'Ringkasan area gagal dimuat. Muat ulang halaman untuk mencoba kembali.';
    }
  }

  function switchView(view) {
    const exact = view === 'exact';
    byId('exact-button').setAttribute('aria-pressed', String(exact));
    byId('area-button').setAttribute('aria-pressed', String(!exact));
    byId('exact-view').hidden = !exact;
    areaPanel.hidden = exact;
    if (exact) {
      if (!customerMap) customerMap = makeCustomerMap(showDetail);
      customerMap.resize();
    } else if (!areaMap) {
      initAreas();
    } else {
      areaMap.resize();
      drawAreas();
    }
  }
  byId('exact-button').onclick = () => switchView('exact');
  byId('area-button').onclick = () => switchView('area');
  metricSelect.onchange = drawAreas;
  switchView(defaultView);
}

async function loadPublicSummary() {
  return Promise.all(['area-counts.json', 'network-areas.json'].map(async path => {
    const response = await fetch(path);
    if (!response.ok) throw new Error(path);
    return response.json();
  }));
}
