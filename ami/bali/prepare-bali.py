"""Build the public DCU inventory and the local customer-to-DCU attachment."""
import base64
import csv
import gzip
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

from openpyxl import load_workbook


HERE = Path(__file__).resolve().parent
REGIONS = ["Bali Selatan", "Bali Timur", "Bali Utara"]


def identifier(value):
    return str(value if value is not None else "").strip().removesuffix(".0")


def coordinate(value):
    try:
        return float(str(value).strip().replace(",", ".").rstrip("."))
    except ValueError:
        return None


def transformer_hierarchy(sites):
    path = HERE.parent / "Data_ALL_20261129 (DIST BALI ALL TRAFO DIST).xlsx"
    codes = {identifier(site[1]).upper() for site in sites}
    matches = defaultdict(set)
    labels = defaultdict(set)
    wb = load_workbook(path, read_only=True, data_only=True)
    try:
        rows = iter(wb["TRAFO DISTRIBUSI"].values)
        headers = list(next(rows))
        description, up3, ulp, feeder = (headers.index(field) for field in
                                         ("DESCRIPTION", "NAME_SITEID", "NAME_ULP", "PENYULANG"))
        for row in rows:
            # Underscores and spaces both delimit codes. Keep suffixes and leading zeros.
            tokens = re.findall(r"[A-Z0-9]+", str(row[description] or "").upper())
            for code in codes.intersection(tokens):
                group = tuple(" ".join(str(row[i] or "").upper().split()) for i in (up3, ulp, feeder))
                matches[code].add(group)

        rows = iter(wb["MV CABLE"].values)
        headers = list(next(rows))
        feeder, description = (headers.index(field) for field in ("PENYULANG", "DESCRIPTION"))
        for row in rows:
            code = str(row[feeder] or "").strip().upper()
            label = " ".join(str(row[description] or "").upper().split())
            if code and label.startswith("MV CABLE "):
                labels[code].add(label.removeprefix("MV CABLE "))
    finally:
        wb.close()

    groups = sorted({group for candidates in matches.values() for group in candidates})
    indices = {group: index for index, group in enumerate(groups)}
    feeders = {group[2] for group in groups}
    return dict(groups=groups,
                byTransformer={code: sorted(indices[g] for g in candidates)
                               for code, candidates in sorted(matches.items())},
                feederNames={code: next(iter(names)) for code, names in sorted(labels.items())
                             if code in feeders and len(names) == 1})


def main():
    wb = load_workbook(HERE.parent / "DCU_Bali.xlsx", read_only=True, data_only=True)
    rows = iter(wb.active.values)
    cols = {key: i for i, key in enumerate(next(rows))}
    sites = []
    for row in rows:
        sn = identifier(row[cols["SN sekarang"]])
        if not sn:
            continue
        up3 = row[cols["UP3"]].removeprefix("UP3 ").title()
        lat, lon = (coordinate(row[cols[key]]) for key in ("LATITUDE", "LONGITUDE"))
        if lat is None or lon is None or not (-9 <= lat <= -7 and 114 <= lon <= 116):
            lat = lon = None
        sites.append([sn, row[cols["Transformer No"]], row[cols["ULP"]], up3, lat, lon])
    wb.close()
    hierarchy = transformer_hierarchy(sites)
    serials = {s[0] for s in sites}
    transformers = defaultdict(set)
    for sn, transformer, _, region, _, _ in sites:
        if transformer:
            transformers[region, str(transformer).strip().upper()].add(sn)
    counts = [Counter() for _ in REGIONS]
    outcomes = [Counter() for _ in REGIONS]
    attachment = HERE / "Pelanggan-DCU-Bali.csv"
    with attachment.open("w", newline="", encoding="utf-8-sig") as out:
        writer = csv.writer(out)
        writer.writerow(["up3", "customer_id", "transformer_id", "dcu_id", "sn_inventaris", "status"])
        for i, region in enumerate(REGIONS):
            path, = HERE.parent.glob("AMI Coms * " + region + ".xlsx")
            wb = load_workbook(path, read_only=True, data_only=True)
            rows = iter(wb.active.values)
            headers = list(next(rows))
            customer_col, dcu_col, tr_col = (headers.index(k) for k in ("customer_id", "dcu_id", "transformer_id"))
            for row in rows:
                customer = identifier(row[customer_col])
                if not customer:
                    continue
                raw = identifier(row[dcu_col])
                key = raw.lstrip("0") if re.fullmatch(r"[0-9]+", raw) else raw
                sn = raw if raw in serials else key if key in serials else ""
                status = "Cocok" if sn else "Belum diisi" if not key else "Di luar inventaris"
                tr = identifier(row[tr_col])
                candidates = transformers.get((region, tr.upper()), set())
                if status == "Belum diisi" and candidates:
                    if len(candidates) == 1:
                        sn, = candidates
                        status = "Kandidat via trafo"
                    else:
                        status = "Trafo ambigu"
                writer.writerow([region, customer, tr, raw, sn, status])
                outcomes[i][status] += 1
                if sn:
                    counts[i][sn] += 1
            wb.close()
            print(region, dict(outcomes[i]), flush=True)
    data = dict(regions=REGIONS, sites=sites, counts=counts, outcomes=outcomes, hierarchy=hierarchy)
    (HERE / "inventory.js").write_text("const baliInventory = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf8")
    packed = base64.b64encode(gzip.compress(attachment.read_bytes(), mtime=0)).decode("ascii")
    (HERE / "roster-local.js").write_text('window.baliRoster = "' + packed + '";\n', encoding="ascii")


if __name__ == "__main__":
    main()
