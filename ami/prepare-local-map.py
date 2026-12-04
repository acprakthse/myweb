"""Regenerate the file:// preview after updating the Padalarang sources."""
import base64
import argparse
import gzip
import json
import math
import os
import sqlite3
from collections import defaultdict
from contextlib import closing
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from openpyxl import load_workbook


def write_hosted_map(folder, compressed, shortcut):
    """Reuse the private Windows shortcut's key for subsequent data refreshes."""
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM

    destination = folder / "padalarang.enc"
    shortcut = shortcut.resolve()
    if shortcut.is_relative_to(folder.parent) or shortcut.suffix.lower() != ".url":
        raise ValueError("Simpan pintasan .url di luar repositori website.")
    if shortcut.exists():
        url = next(line[4:] for line in shortcut.read_text().splitlines() if line.startswith("URL="))
        token, = parse_qs(urlsplit(url).fragment)["akses"]
        key = base64.urlsafe_b64decode(token + "=")
        if len(key) != 32:
            raise ValueError("Kunci pintasan tidak sesuai.")
    else:
        if destination.exists():
            raise FileNotFoundError("Gunakan pintasan akses asli untuk memperbarui data terenkripsi.")
        key = AESGCM.generate_key(bit_length=256)
        token = base64.urlsafe_b64encode(key).decode("ascii").rstrip("=")
        with shortcut.open("x", encoding="ascii") as out:
            out.write("[InternetShortcut]\nURL=https://www.ardiancandra.com/ami/#akses=" + token + "\n")
    nonce = os.urandom(12)
    destination.write_bytes(nonce + AESGCM(key).encrypt(nonce, compressed, None))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--access-shortcut", type=Path, help="Generate the hosted encrypted snapshot and private .url shortcut.")
    args = parser.parse_args()
    folder = Path(__file__).resolve().parent
    database = folder / "All Pelanggan Padalarang.sqlite"
    locations = {}
    parents = defaultdict(set)
    feeders = defaultdict(set)
    with closing(sqlite3.connect(database.as_uri() + "?mode=ro", uri=True)) as db:
        for customer_id, lat, lon, parent, feeder in db.execute(
            "SELECT DISTINCT idpel, latitude, longitude, nomor_gardu, penyulang_1 FROM app_qgis__pelanggan"
        ):
            if customer_id is None:
                continue
            key = str(customer_id).removesuffix(".0").strip()
            if parent and parent.strip():
                parents[key].add(parent.strip().upper())
            if feeder and feeder.strip():
                feeders[key].add(feeder.strip().upper())
            points = locations.setdefault(key, [])
            if (isinstance(lat, (int, float)) and isinstance(lon, (int, float))
                    and -90 <= lat <= 90 and -180 <= lon <= 180 and (lat or lon)):
                if [lat, lon] not in points:
                    points.append([lat, lon])

    equipment = folder / "All Gardu Padalarang.sqlite"
    with closing(sqlite3.connect(equipment.as_uri() + "?mode=ro", uri=True)) as db:
        stations = db.execute("SELECT id_gardu, name_gardu, lat, long, id_jtm, id_penyulang, penyulang FROM blokgardu ORDER BY name_gardu").fetchall()

    workbook = load_workbook(folder / "AMI ODA Padalarang.xlsx", read_only=True, data_only=True)
    try:
        source = iter(workbook.worksheets[0].values)
        headers = list(next(source))
        id_column = headers.index("customer_id")
        rows = []
        for row in source:
            if any(value is not None for value in row):
                key = str(row[id_column]).strip().removesuffix(".0")
                rows.append([row, locations.get(key), sorted(parents.get(key, ())), sorted(feeders.get(key, ()))])
    finally:
        workbook.close()

    jtm_file = folder / "All JTM Padalarang.sqlite"
    jtm = base64.b64encode(jtm_file.read_bytes()).decode("ascii") if jtm_file.exists() else None
    payload = json.dumps([headers, rows, stations, jtm], ensure_ascii=False, separators=(",", ":")).encode()
    compressed = gzip.compress(payload, mtime=0)
    encoded = base64.b64encode(compressed).decode("ascii")
    if args.access_shortcut:
        write_hosted_map(folder, compressed, args.access_shortcut)

    # Public map: only cell counts. DCUs can occur in several cells.
    by_name = defaultdict(list)
    cells = {}
    for idx, (_, name, lat, lon, *_) in enumerate(stations):
        cell = (math.floor(lat * 100), math.floor(lon * 100))
        by_name[name.strip().upper()].append((idx, cell))
        cells.setdefault(cell, [0, set()])[0] += 1
    linked_stations, dcu_stations = set(), defaultdict(set)
    dcu_index = headers.index("dcu_id")
    matched = 0
    for row, _, names, _feeders in rows:
        if len(names) != 1 or len(by_name[names[0]]) != 1:
            continue
        idx, cell = by_name[names[0]][0]
        matched += 1
        linked_stations.add(idx)
        dcu = str(row[dcu_index] or "").strip()
        if dcu:
            dcu_stations[dcu].add(idx)
            cells[cell][1].add(dcu)
    summary = dict(stations=len(stations), linkedStations=len(linked_stations), dcus=len(dcu_stations),
                   sharedDcus=sum(len(s) > 1 for s in dcu_stations.values()),
                   matched=matched, unresolved=len(rows)-matched,
                   cells=[[y, x, count, len(dcus)] for (y, x), (count, dcus) in sorted(cells.items())])
    (folder / "network-areas.json").write_text(json.dumps(summary, separators=(",", ":")) + "\n", encoding="utf8")
    # Plain scripts work both over HTTP and from file:// without a data import.
    customer_areas = json.loads((folder / "area-counts.json").read_text(encoding="utf8"))
    area_data = json.dumps([customer_areas, summary], separators=(",", ":"))
    (folder / "area-summary.js").write_text('const padalarangAreas = ' + area_data + ';\n', encoding="ascii")
    (folder / "padalarang-local.js").write_text('window.padalarangLocal = "' + encoded + '";\n', encoding="ascii")


if __name__ == "__main__":
    main()
