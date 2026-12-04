'use strict';

function renderAmiSummary(feederGroups) {
  const feeders = [];
  for (const group of feederGroups.values()) {
    if (group.key === '?') continue;
    const ids = new Set();
    for (const customer of group.rows) {
      const id = customerKey(customer.row[columns.customer_id]);
      if (id) ids.add(id);
    }
    feeders.push({ label: group.label, dcus: group.dcus.size, customers: ids.size });
  }

  function ranking(target, metric, unit) {
    const list = byId(target);
    const top = feeders.filter(f => f[metric] > 0).sort((a, b) =>
      b[metric] - a[metric] || a.label.localeCompare(b.label, 'id')).slice(0, 5);
    list.replaceChildren();
    if (!top.length) {
      list.append(element('li', 'Belum ada ' + unit + ' dengan feeder terpetakan.', 'minor'));
      return;
    }
    for (const [i, feeder] of top.entries()) {
      const row = element('li', undefined, 'rank-row');
      const position = element('span', String(i + 1), 'rank-position');
      position.setAttribute('aria-hidden', 'true');
      const name = element('span', feeder.label, 'rank-name');
      const value = element('strong', number.format(feeder[metric]));
      const track = element('div', undefined, 'rank-track');
      track.setAttribute('aria-hidden', 'true');
      const bar = element('span');
      bar.style.width = (100 * feeder[metric] / top[0][metric]) + '%';
      track.append(bar);
      row.append(position, name, value, track);
      list.append(row);
    }
  }
  ranking('top-dcu', 'dcus', 'DCU');
  ranking('top-ami', 'customers', 'pelanggan');

  const metrics = byId('ami-indicators');
  metrics.replaceChildren();
  const percent = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1 });
  function indicator(label, numerator, denominator, unit, missing) {
    const item = element('div');
    const available = !missing && denominator > 0;
    const value = available ? percent.format(numerator / denominator) : '—';
    const detail = missing || (number.format(numerator) + ' dari ' + number.format(denominator) + ' ' + unit);
    item.append(element('dt', label), element('dd', value, 'indicator-value'), element('dd', detail, 'minor'));
    metrics.append(item);
  }
  const withDcu = customers.reduce((n, c) => n + Number(Boolean(String(c.row[columns.dcu_id] ?? '').trim())), 0);
  indicator('ID DCU terisi', withDcu, customers.length, 'baris AMI',
    columns.dcu_id === undefined ? 'Kolom dcu_id belum tersedia.' : '');
  const missingInventory = network ? '' : 'Inventaris gardu belum dimuat.';
  indicator('Induk gardu terpetakan', network?.matched, customers.length, 'baris AMI', missingInventory);
  indicator('Gardu dengan pelanggan AMI terpetakan', network?.stations.filter(s => s.customers > 0).length,
    network?.stations.length, 'gardu inventaris', missingInventory);
}
