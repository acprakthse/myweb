'use strict';

window.addEventListener('hashchange', () => {
  if (new URLSearchParams(location.hash.slice(1)).has('akses')) location.reload();
});

// IndexedDB preserves the non-extractable Web Crypto key across visits.
async function deviceKey(saveKey) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('ami-padalarang', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('access');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('access', saveKey ? 'readwrite' : 'readonly');
      const store = tx.objectStore('access');
      const request = saveKey ? store.put(saveKey, 'map') : store.get('map');
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

async function openHostedMap() {
  const token = new URLSearchParams(location.hash.slice(1)).get('akses');
  let key;
  if (token === null) {
    try { key = await deviceKey(); } catch { /* Private browsing can disable storage. */ }
  }
  if (token === null && !key) {
    initMapViews('area');
    return;
  }
  initMapViews('exact');
  const message = byId('load-message'), choose = byId('choose'), retry = byId('retry-hosted');
  async function load() {
    retry.hidden = choose.hidden = true;
    byId('loader').hidden = false;
    message.textContent = 'Memuat data Padalarang…';
    try {
      if (!key) {
        if (!/^[a-zA-Z0-9_-]{43}$/.test(token)) throw new Error('Tautan akses tidak lengkap.');
        const raw = atob(token.replace(/-/g, '+').replace(/_/g, '/') + '=');
        key = await crypto.subtle.importKey('raw', Uint8Array.from(raw, c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
      }
      const response = await fetch('padalarang.enc', { cache: 'no-cache' });
      if (!response.ok) throw new Error('Data peta gagal diunduh (HTTP ' + response.status + ').');
      const packet = new Uint8Array(await response.arrayBuffer());
      let data;
      try {
        data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: packet.subarray(0, 12) }, key, packet.subarray(12));
      } catch {
        throw new Error('Data tidak dapat dibuka. Gunakan tautan akses Padalarang yang sesuai.');
      }
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
      const [fields, rows, stationRows, lineData] = await new Response(stream).json();
      const segments = lineData ? readJtm(await initSqlJs(), Uint8Array.from(atob(lineData), c => c.charCodeAt(0))) : [];
      setHeaders(fields);
      customers = rows.map(([row, points, parents, feeders]) => customerRecord(row, points, parents, feeders));
      displayData(stationRows, segments);
      if (token !== null) {
        try {
          await deviceKey(key);
          history.replaceState(null, '', location.pathname + location.search);
        } catch { /* Keep the access fragment usable on refresh if storage is disabled. */ }
      }
    } catch (error) {
      message.textContent = error.message;
      retry.hidden = choose.hidden = false;
    }
  }
  retry.onclick = load;
  await load();
}
