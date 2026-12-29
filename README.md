# Open WW · Ancient language study desk

Look up a word, compare possible meanings, and build a reading draft. Open WW is an offline study desk inspired by William Whitaker’s WORDS. It runs locally without an account or subscription.

## New in the 0.3 preview

Use **Target language** to choose Latin, Attic Greek or Biblical Hebrew. Select **Alphabet and lexicon** in Greek or Hebrew to browse by letter, search a prefix and read source articles. Try **λόγου** or **מלך**. No special keyboard is required.

[Try the five-step language guide](docs/language-guide.md) · [Read the roadmap](docs/roadmap.md) · [Review dictionary sources and licenses](docs/data-provenance.md#greek-and-hebrew-reference-editions)

This branch contains the next version. The 0.2 packages below predate the new dictionaries. To try a successful preview build while signed in to GitHub, open the [desktop build runs](https://github.com/tech-specs/open-ww/actions/workflows/desktop-ci.yml), select the run for this change, and download **Open-WW-portable** from **Artifacts**. Unzip it and open **Open-WW.html**. Preview artifacts expire after seven days.

### New Compose and English explorer (development)

In Compose, enable or hide English hints and reading aids. Open **Find a word from English**, enter a word, and choose an English sense. The full WordNet 3.0 index contains 147,306 indexed forms and 117,659 synsets; the editorial cross-language links are deliberately small and unreviewed. Unlinked senses abstain. Literal gloss matches are not translations. Select a candidate, review the original dictionary source and edit the word or optional note before adding. See [linguistic methods](docs/linguistic-methodology.md).

## Published 0.2 beta

1. Download **[Open-WW.html](https://github.com/tech-specs/open-ww/releases/download/v0.2.0-beta.1/Open-WW.html)** or choose a [desktop package](https://github.com/tech-specs/open-ww/releases/tag/v0.2.0-beta.1). Use the HTML file if unsure. Start with **Quick tour** and adjust **Preferences** as needed.
2. Double-click the HTML file and open it in a recent desktop browser with JavaScript enabled. Keep the file on your computer. Lookup, composition and practice work offline. External references need a connection.
3. Try **puellae**. Four readings share this spelling. Compare **puellā**, then open **Explore declension** and choose a form.
4. In **Compose**, select a word. Use **Earlier**, **Later**, or **Edit word**. Choose **Add sentence** to continue. **Practice** offers short recall rounds. **Preferences** changes text size, guidance, spacing and distractions.
5. Choose **Save a copy** to keep an editable JSON file. Use **Open a copy** to restore it. **Export text** gives just the words and line breaks. Local saving depends on browser settings and file location.

If the page stays on the loading message, confirm you opened the complete download, not a source file or a preview inside another app. If saving pauses, save a JSON copy before closing. On a shared device, clear local work in **Sources** when finished and manage downloaded files separately.

## Troubleshooting

- **My download is a ZIP.** Return to the release and choose Open-WW.html. The automatic source archives are for developers.
- **An unfamiliar script appears as squares.** Install a system font that covers that script. Your original text stays in the JSON file.
- **I need to restore a draft.** Select Compose, then Open a copy. Choose the JSON backup. Plain text exports do not store notes or language labels.
- **My device is shared.** Back up the draft, close other tabs and clear local work under Sources. Remove any downloaded files separately.

## Scope

Latin uses 39,335 original dictionary rows, 401 selected inflection rules and four teaching tables. Counts include continuation rows. Results are candidates and can be incomplete or incorrect. Check context and sources. Historical definitions may include sensitive vocabulary. English search looks inside definitions. The editor accepts text in [13 language profiles](docs/roadmap.md) with different levels of support.

The 0.3 preview includes 117,214 LSJ records across Greek varieties and 8,021 Hebrew and proper-name records from Strong’s. The new tables cover selected examples. Neither dictionary supplies an automatic parser for every word.

The browser file is the first choice for this preview. [Native packages](docs/desktop-distribution.md) are beta builds without verified publisher signatures or Apple notarization. Do not disable security warnings. Windows requires WebView2, Linux needs WebKitGTK 4.1, and the Mac image targets Apple silicon.

## Build from source

Use Python 3.10+, curl and Node 22+ in the repository root. Run these commands in a POSIX shell. The first build fetches 90 checksum-pinned data files, including the WordNet archive. Subsequent builds reuse the local cache. The 0.2 source archive lacks the new reference files. CI assembles review-only checksummed candidates; no automatic publication occurs. On Windows, use Git Bash with Python available as python3, or run the build with py -3 and use node --test for unit tests.

```sh
python3 tools/build.py
node --test tests/*.test.mjs
```

Open `dist/Open-WW.html`. For the hosted edition run `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` and visit [the local app](http://127.0.0.1:8000/). Wait for “Offline copy ready” before going offline. Deploy only the built site directory over HTTPS. Do not expose your source cache.

[Implementation status](docs/project-status.md) · [Plan and language priorities](docs/roadmap.md) · [Data and notices](docs/data-provenance.md) · [Accessibility](docs/learning-and-accessibility.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [Study app license](LICENSE) · [Native reader license](desktop/src-tauri/LICENSE-MIT)
