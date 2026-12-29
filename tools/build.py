"""Create the shared local dictionary and portable web edition. No runtime download."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import struct
import lexica
import english

root = Path(__file__).resolve().parents[1]
site = root / "site"
out = root / "dist"
out.mkdir(exist_ok=True)
rev = "e958a5bbc17327884dacfcfe8ec5df789a30eaa4"
pins = {
    "DICTLINE.GEN": "8f6c0fc84d12859abc863eac84ddd49b7e039503855ca34c1d44a6e78abf7569",
    "INFLECTS.LAT": "dd0f019669719d820f690a6199286f6f54addfb06e959a7592699f8c7e6d2a9b",
    "README.md": "7383c8ef30f30286d2dbff58fb88ef659a48c6aadd16108e10368f8a03f0dbdc",
}

def source(name):
    cache = Path(os.getenv("WW_CACHE", out / "source"))
    cache.mkdir(exist_ok=True, parents=True)
    path = cache / name
    data = path.read_bytes() if path.exists() else subprocess.check_output([
        "curl", "-fsSL", "--retry", "3", "--max-time", "100",
        f"https://raw.githubusercontent.com/mk270/whitakers-words/{rev}/{name}"])
    if hashlib.sha256(data).hexdigest() != pins[name]:
        raise ValueError(f"Unexpected source bytes in {name}")
    if not path.exists():
        path.write_bytes(data)
    return data.decode("ascii").splitlines()

rows = []
for line, raw in enumerate(source("DICTLINE.GEN"), 1):
    stems = [raw[i:i+19].strip() for i in range(0, 76, 19)]
    info = raw[76:100].split()
    if not info or not raw[110:].strip():
        raise ValueError(f"Invalid dictionary line {line}")
    rows.append([stems, info, raw[110:].strip(), raw[106]])

rules = []
for line, raw in enumerate(source("INFLECTS.LAT"), 1):
    fields = raw.partition("--")[0].split()
    if not fields or fields[0] not in ("N", "V", "ADJ"):
        continue
    # Deliberately narrow subset. Common endings, six noun cases, positive
    # adjectives and selected indicative and infinitive forms of regular verbs.
    # Third-declension i-stems also allow -es in the accusative plural.
    i_stem_plural = line == 343 and fields[:6] == ["N", "3", "3", "ACC", "P", "C"]
    if (fields[-2:] != ["X", "A"] and not i_stem_plural) or fields[3] == "LOC":
        continue
    part, group, variant = fields[:3]
    end = {"N": 6, "ADJ": 7, "V": 8}[part]
    if part == "V":
        indicative = fields[4:6] == ["ACTIVE", "IND"]
        infinitive = fields[3:6] == ["PRES", "ACTIVE", "INF"] and (group, variant) != ("3", "3")
        if group not in ("0", "1", "2", "3") or not (indicative or infinitive):
            continue
    if part == "ADJ" and fields[6] != "POS":
        continue
    slot, size = map(int, fields[end:end+2])
    suffix = fields[end+2] if size else ""
    if len(suffix) != size or slot not in range(1, 5):
        raise ValueError(f"Invalid ending on line {line}")
    rules.append([part, group, variant, fields[3:end], slot-1, suffix, line])

notice = "\n".join(source("README.md")).split("Licensing\n=========")[-1].strip()
pack = dict(rev=rev, rows=rows, rules=rules, notice=notice, license=(root / "LICENSE").read_text(encoding="utf8"), sha256=pins)
encoded = json.dumps(pack, ensure_ascii=True, separators=(",", ":")).replace("<", r"\u003c")
(site / "words.js").write_bytes(("globalThis.wwData=" + encoded + ";\n").encode())
print(f"{len(rows)} dictionary rows, {len(rules)} inflection rules")

lexica.generate(site, Path(os.getenv("WW_CACHE", out / "source")))
english_notice = english.generate(site, Path(os.getenv("WW_CACHE", out / "source")))
html = (site / "index.html").read_text(encoding="utf8")
for file in ["words.js", "engine.js", "references.js", "languages.js", "english-data.js", "support.js", "learning.js", "app.js"]:
    code = (site / file).read_text(encoding="utf8")
    html = html.replace(f'<script src="{file}"></script>', "<script>" + code + "</script>")
css = (site / "app.css").read_text(encoding="utf8")
html = html.replace('<link rel="stylesheet" href="app.css">', "<style>" + css + "</style>")
html = html.replace('<link rel="manifest" href="manifest.webmanifest">', "")
html = html.replace('<html lang="en">', '<html lang="en" data-portable="true">')
(out / "Open-WW.html").write_bytes(html.encode())

icons = root / "desktop/src-tauri/icons"
png = (icons / "icon.png").read_bytes()
(site / "icon.png").write_bytes(png)
# Single 512 px PNG representation for the macOS bundle.
(icons / "icon.icns").write_bytes(struct.pack(">4sI4sI", b"icns", len(png)+16, b"ic09", len(png)+8) + png)
files = ["index.html", "app.css", "words.js", "engine.js", "references.js", "languages.js", "english-data.js", "support.js", "learning.js", "app.js",
         "manifest.webmanifest", "icon.png", "icon-192.png", "download.html", "download.js"]
template = (root / "tools/sw.js").read_bytes()
digest = hashlib.sha256(template)
for name in files:
    digest.update(name.encode())
    digest.update((site / name).read_bytes())
worker = template.decode().replace("__REVISION__", digest.hexdigest()).replace("__FILES__", json.dumps(files))
(site / "sw.js").write_bytes(worker.encode())

# The native viewer and the independently runnable site are separate files.
(out / "blank").mkdir(exist_ok=True)
(out / "blank/index.html").write_text("<!doctype html><title>Local reader</title>", encoding="utf8")
licenses = [
    "Open WW study site (study/): GPL-2.0-only",
    "Local web document viewer (reader.rs): MIT",
    (root / "desktop/src-tauri/LICENSE-MIT").read_text(encoding="utf8"),
    (root / "LICENSE").read_text(encoding="utf8"),
    notice, lexica.notice, english_notice,
]
(out / "LICENSES.txt").write_bytes("\n\n".join(licenses).encode())
