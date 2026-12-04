'use strict';

// Only return the identifiers needed for the attachment. The full workbook
// can be released after each UP3 file, including on smaller devices.
function readBaliCustomers(buffer, region) {
  const book = XLSX.read(buffer, { dense: true, sheets: 0, cellText: false, cellNF: false });
  const sheet = book.Sheets[book.SheetNames[0]];
  const data = sheet['!data'];
  const value = cell => String(cell?.v ?? '').trim();
  const header = data[0].map(value);
  const columns = ['customer_id', 'transformer_id', 'dcu_id'].map(name => header.indexOf(name));
  if (columns.includes(-1)) throw new Error('Kolom customer_id, transformer_id, atau dcu_id tidak ditemukan.');
  const rows = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i]) continue;
    const [id, tr, dcu] = columns.map(col => value(data[i][col]));
    if (id) rows.push([region, id, tr, dcu]);
  }
  return rows;
}

if (typeof importScripts === 'function') {
  self.onmessage = async event => {
    try {
      importScripts('../vendor/xlsx.mini.min.js');
      const { file, region } = event.data;
      self.postMessage({ rows: readBaliCustomers(await file.arrayBuffer(), region) });
    } catch (error) { self.postMessage({ error: error.message }); }
  };
}
