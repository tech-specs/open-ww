# Open WW · Latin study desk

Look up a Latin form, compare possible meanings, and build a reading draft. Open WW 0.2 is a **preview** inspired by William Whitaker’s WORDS. It runs locally without an account or subscription.

## Start here

1. Save **Open-WW.html** from the preview delivery. For repository reviewers, a successful [package workflow](https://github.com/tech-specs/open-ww/actions/workflows/desktop-ci.yml) also provides **Open-WW-portable** under Artifacts for seven days. Unzip that download first. The source code ZIP requires a build.
2. Double-click the HTML file and open it in a recent desktop browser with JavaScript enabled. Keep the file on your computer. Lookup, composition and practice work offline. External references need a connection.
3. Try **puellae**. Four readings share this spelling. Compare **puellā**, then open **Explore declension** and choose a form.
4. In **Compose**, select a word. Use **Earlier**, **Later**, or **Edit word**. Choose **Add sentence** to continue. **Practice** offers short recall rounds. **Preferences** changes text size, guidance, spacing and distractions.
5. Choose **Save a copy** to keep an editable JSON file. Use **Open a copy** to restore it. **Export text** gives just the words and line breaks. Local saving depends on browser settings and file location.

If the page stays on the loading message, confirm you opened the complete download, not a source file or a preview inside another app. If saving pauses, save a JSON copy before closing. On a shared device, clear local work in **Sources** when finished and manage downloaded files separately.

## Scope

Latin uses 39,335 original dictionary rows, 400 selected inflection rules and four teaching tables. Counts include continuation rows. Results are candidates and can be incomplete or incorrect. Check context and sources. Historical definitions may include sensitive vocabulary. English search looks inside definitions. The editor accepts text in [13 language profiles](docs/roadmap.md) with different levels of support.

The browser file is the first choice for this preview. [Native packages](docs/desktop-distribution.md) are engineering targets pending platform verification. No public installer release is implied.

## Build from source

Use Python 3.10+, curl and Node 22+ in the repository root. Run these commands in a POSIX shell. The first build fetches three checksum-pinned source files. On Windows, use Git Bash with Python available as python3, or run the build with py -3 and use node --test for unit tests.

```sh
python3 tools/build.py
node --test tests/*.test.mjs
```

Open `dist/Open-WW.html`. For the hosted edition run `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` and visit [the local app](http://127.0.0.1:8000/). Wait for “Offline copy ready” before going offline. Deploy only the built site directory over HTTPS. Do not expose your source cache.

[Implementation status](docs/project-status.md) · [Plan and language priorities](docs/roadmap.md) · [Data and notices](docs/data-provenance.md) · [Accessibility](docs/learning-and-accessibility.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [GPL v2](LICENSE)
