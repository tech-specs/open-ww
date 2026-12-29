"""Build one offline English sense index without extracting or executing archive files."""
import hashlib
import io
import json
import re
import subprocess
import tarfile

archive_name = "WordNet-3.0.tar.gz"
digest = "640db279c949a88f61f851dd54ebbb22d003f8b90b85267042ef85a3781d3a52"
url = "https://wordnetcode.princeton.edu/3.0/" + archive_name


def generate(site, cache):
    archive = cache / archive_name
    raw = archive.read_bytes() if archive.exists() else subprocess.check_output([
        "curl", "-fsSL", "--max-time", "180", "--retry", "3", url])
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("Unexpected WordNet archive")
    if not archive.exists():
        archive.write_bytes(raw)

    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as source:
        def read(name):
            member = source.getmember("WordNet-3.0/" + name)
            if not member.isfile():
                raise ValueError("Expected a regular WordNet file")
            return source.extractfile(member).read().decode("ascii")

        notice = read("LICENSE")
        senses, index, exceptions = [], {}, {}
        for part in ("noun", "verb", "adj", "adv"):
            for line in read("dict/data." + part).splitlines():
                if not line[:1].isdigit():
                    continue
                data, gloss = line.split("|", 1)
                fields = data.split()
                words = [re.sub(r"\((?:a|p|ip)\)$", "", w).replace("_", " ")
                         for w in fields[4:4+2*int(fields[3], 16):2]]
                for word in dict.fromkeys(w.lower() for w in words):
                    index.setdefault(word, []).append(len(senses))
                senses.append([fields[2] + fields[0], words, gloss.strip()])
            for line in read("dict/" + part + ".exc").splitlines():
                inflected, *roots = line.lower().split()
                exceptions.setdefault(inflected, []).extend(root.replace("_", " ") for root in roots)

        if len(senses) != 117659:
            raise ValueError(f"Unexpected sense count {len(senses)}")
        data = dict(senses=senses, words=sorted(index.items()), exceptions=exceptions, notice=notice)
        encoded = json.dumps(data, separators=(",", ":")).replace("<", r"\u003c")
        (site / "english-data.js").write_bytes(("globalThis.wwEnglish=" + encoded + ";\n").encode())
        print(len(index), "English forms,", len(senses), "senses")
        return notice
