#!/usr/bin/env python3
"""Build docs/data/labels.json: the bilingual Dubai place names the lab draws.

The names come from the public table taza-ae/dubai-area-names (release v1.1.1): official
area names in English and Arabic from Dubai Land Department and Dubai Municipality open
data. The lab keeps the spelling of the register exactly as published, including its
unvocalised forms (for example "الاولى" for "الأولى"), because that is the text a map of
Dubai really has to draw.

    python3 tools/build_labels.py            # download the pinned release and rebuild
    python3 tools/build_labels.py --check    # rebuild in memory and compare with the file
"""
import csv
import hashlib
import io
import json
import pathlib
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://raw.githubusercontent.com/taza-ae/dubai-area-names/v1.1.1/data/"
FILES = {
    "areas.csv": "a99e24501c609a918dd3c5c61debf57026a4626e68bc445fde1e405b83b8b6d9",
    "area-points.csv": None,  # filled on first run, see SHA below
}
POINTS_SHA = "8a6bbeb84650ff7be73080673c8d6a5631191f649b57ef507ca810606e6abab3"

# slug -> what this name is good for as a test
PICK = [
    ("al-barsha-first", "two lam-alef ligatures and a hamza on the line"),
    ("emirates-hills-fourth", "lam-alef inside a word; ain joined to a final heh"),
    ("dubai-investment-park-first", "four words, lam-lam and lam-alef: a label that has to wrap"),
    ("ras-al-khor-industrial-second", "the longest area name in the register"),
    ("jabal-ali-first", "lam with alef-hamza: the ligature with a mark above"),
    ("hadaeq-sheikh-mohammed-bin-rashid", "five words with yeh-hamza in the middle of a word"),
    ("madinat-hind-4", "a European digit after Arabic words: the number must stay on the left"),
    ("al-layan1", "a digit glued to the last letter, no space"),
    ("al-souq-al-kabeer-deira", "a hyphen between two Arabic parts"),
    ("business-bay", "final alef maksura, and an English name that is not a transliteration"),
    ("burj-khalifa", "a short two-word name with teh marbuta"),
    ("hatta", "three letters, the shortest case"),
]


def fetch(name, sha):
    data = urllib.request.urlopen(BASE + name, timeout=60).read()
    got = hashlib.sha256(data).hexdigest()
    if sha and got != sha:
        sys.exit(f"{name}: checksum {got} differs from the pinned {sha}")
    return list(csv.DictReader(io.StringIO(data.decode("utf-8")))), got


def build():
    areas, _ = fetch("areas.csv", FILES["areas.csv"])
    points, sha = fetch("area-points.csv", None if POINTS_SHA.startswith("POINTS") else POINTS_SHA)
    by_slug = {r["slug"]: r for r in areas}
    pt = {r["slug"]: r for r in points}
    out = []
    for slug, why in PICK:
        r = by_slug[slug]
        item = {"slug": slug, "en": r["name_en"], "ar": r["name_ar"], "tests": why}
        if slug in pt:
            item["lon"] = float(pt[slug]["lon"])
            item["lat"] = float(pt[slug]["lat"])
        out.append(item)
    return out, sha


def main():
    out, sha = build()
    text = json.dumps({
        "source": "taza-ae/dubai-area-names v1.1.1 (names: Dubai Land Department and Dubai Municipality open data)",
        "source_url": "https://github.com/taza-ae/dubai-area-names",
        "labels": out,
    }, ensure_ascii=False, indent=1) + "\n"
    path = ROOT / "docs" / "data" / "labels.json"
    if "--check" in sys.argv:
        if path.read_text(encoding="utf-8") != text:
            sys.exit("docs/data/labels.json is out of date: run python3 tools/build_labels.py")
        print("labels.json matches the pinned release")
        return
    path.write_text(text, encoding="utf-8")
    print(f"{len(out)} labels written; area-points.csv sha256 {sha}")


if __name__ == "__main__":
    main()
