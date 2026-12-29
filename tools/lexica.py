"""Build separately attributed reference data. Never pass upstream markup to the UI."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib
import json
import subprocess
import unicodedata
import xml.etree.ElementTree as ET

greek = "helmadik/LSJLogeion/a0bfef90534bc9f94b82679acad3591dec201209"
hebrew = "openscriptures/strongs/0acd2f251c2d35ff8db2dece4e0593979d3ac223/hebrew"
def source_url(repo,kind):
    author, project, path = repo.split("/",2)
    return f"https://github.com/{author}/{project}/{kind}/{path}/"

notice = f"""Greek reference data · H. G. Liddell, R. Scott, revised by H. S. Jones with R. McKenzie, A Greek-English Lexicon (Oxford, Clarendon Press, 1940). Perseus Digital Library, Tufts University, http://www.perseus.tufts.edu/ and Helma Dik / Logeion, University of Chicago.
{source_url(greek,'tree')}
Open WW adaptation (plain text, excerpts and index) licensed separately under CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/
Hebrew reference data · James Strong, A Concise Dictionary of the Words in the Hebrew Bible (1894), edited by David Troidl and David Instone-Brewer, Open Scriptures. Public domain. Selected fields and index by Open WW.
{source_url(hebrew,'blob')}StrongHebrewG.xml"""

def clean(text):
    return " ".join(text.split())

def text(node):
    return clean("".join(node.itertext()))

def key(head):
    chars = unicodedata.normalize("NFD", head.lower())
    return "".join(c for c in chars if not unicodedata.category(c).startswith("M")).replace("ς", "σ").strip()

def anchors(path, marker):
    with path.open(encoding="utf-8") as lines:
        for number, line in enumerate(lines, 1):
            if marker in line:
                yield f"{path.name}#L{number}"

def greek_rows(path):
    for entry, anchor in zip(ET.parse(path).iter("div2"), anchors(path, "<div2 "), strict=True):
        head = text(entry.find("head"))
        excerpt = []
        for part in entry.iter("i"):
            phrase = text(part)
            if phrase and phrase not in excerpt:
                excerpt.append(phrase)
            if len(excerpt) == 3:
                break
        for sense in entry.iter("sense"):
            if sense.get("n"):
                sense.text = " · " + sense.get("n") + " " + (sense.text or "")
        body = text(entry)
        yield [key(head), head, entry.attrib["orig_id"], anchor, " · ".join(excerpt)[:160], body]

def hebrew_rows(path):
    entries = ET.parse(path).findall('.//{*}div[@type="entry"]')
    for entry, anchor in zip(entries, anchors(path, '<div type="entry"'), strict=True):
        word = entry.find("{*}w")
        lang = word.attrib["{http://www.w3.org/XML/1998/namespace}lang"]
        if lang == "arc":
            continue
        head = word.attrib["lemma"]
        notes = []
        for kind in ("explanation", "translation", "exegesis"):
            node = entry.find(f'{{*}}note[@type="{kind}"]')
            if node is None:
                continue
            for ref in node.iter():
                if ref.get("src") and not ref.text:
                    ref.text = ref.get("lemma") or ref.get("src")
            if text(node):
                notes.append(text(node))
        yield [key(head), head, word.attrib["ID"], anchor, "Proper name" if lang=="x-pn" else "", " · ".join(notes)]

def generate(site, cache):
    pins = json.loads(Path(__file__).with_name("lexica.json").read_text())
    def fetch(name):
        path = cache / name
        repo = hebrew if name == "StrongHebrewG.xml" else greek
        data = path.read_bytes() if path.exists() else subprocess.check_output([
            "curl", "-fsSL", "--retry", "3", "--max-time", "100",
            f"https://raw.githubusercontent.com/{repo}/{name}"])
        if hashlib.sha256(data).hexdigest() != pins[name]:
            raise ValueError(f"Unexpected reference data in {name}")
        if not path.exists():
            path.write_bytes(data)
        return path

    with ThreadPoolExecutor(6) as pool:
        paths = list(pool.map(fetch, pins))
    data = {"grc": [], "hbo": [], "notice": notice,
            "greekUrl": source_url(greek,"blob"), "hebrewUrl": source_url(hebrew,"blob")}
    for path in paths:
        if path.name.startswith("greatscott"):
            data["grc"].extend(greek_rows(path))
        else:
            data["hbo"].extend(hebrew_rows(path))
    for lang, count in (("grc", 117214), ("hbo", 8021)):
        rows = data[lang]
        if len(rows) != count or any(not r[0] or not r[5] for r in rows):
            raise ValueError(f"Check {lang} import ({len(rows)} rows)")
        rows.sort(key=lambda r: r[0].encode("utf-16-be"))
        print(lang, count, "reference records")
    encoded = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    (site / "references.js").write_bytes(("globalThis.wwRefs=" + encoded + ";\n").encode())
