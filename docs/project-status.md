# 0.3 preview status

## Delivered in source

- Shared browser and desktop UI in [site](../site). The [build](../tools/build.py) also produces a self-contained HTML file and a revisioned offline cache for HTTPS and localhost.
- [Local Latin engine](../site/engine.js) with prefix suggestions, English definition substring search, spelling and quantity modes and candidate tables. The results view displays at most 20 records. The word inspector previews two. No language model, remote lookup or sentence grading.
- [Greek and Hebrew lookup](../site/languages.js) uses indexed lexica, a limited set of teaching tables and an alphabet browser. [Try both languages](language-guide.md). See the [attribution record](data-provenance.md#greek-and-hebrew-reference-editions).
- [Editor](../site/app.js) with language-tagged words, notes, reordering within a sentence, paragraph preview, undo, redo and local persistence. JSON schema 1 stores the title and ordered sentences, each with a note and words. A word carries form, language code and note. Limits are 100 sentences, 100 words per sentence, 500 words overall and 500,000 UTF-8 bytes. Text limits in UTF-16 code units are 100 for a title or ordinary word, 256 for Greek (grc) and Hebrew (hbo) words, 300 for a word note and 500 for a sentence note.
- [Practice](../site/learning.js) uses illustrative records. Draft practice selects matching examples by exact displayed spelling after NFC, trim and case folding, including Greek accents and Hebrew points. Dictionary fold is not used. It never uses custom notes as answer keys.
- [Desktop](desktop-distribution.md) packaging targets, dependency lock, CI and tagged draft workflow. This branch does not deploy a live site.

## Verification

Run the [build and unit tests](../README.md#build-from-source) first. To reproduce the browser checks in a disposable Python environment on Linux, with npm available, run the following.

```sh
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium
npm install --prefix /tmp/wwqa --ignore-scripts axe-core@4.10.3
WW_AXE=/tmp/wwqa/node_modules/axe-core/axe.min.js python3 tests/browser.py
```

The local checks used Chromium 133 with Playwright and axe-core 4.10.3. A local HTTP server confirmed an offline reload. Browser checks exercised the portable editor, saving, a corrupt import, stale storage, keyboard actions and four screens at 320, 768 and 1280 CSS pixels with larger text. Automated checks cannot establish full accessibility or cross-platform support. Unit tests verify selected readings and round trips, not independent scholarly accuracy.

## Before general availability

1. Independently review the [linguistic subset](data-provenance.md), sensitive vocabulary and selected learning cards. Measure candidate coverage against a published reference set.
2. Run the [first-use exercise](roadmap.md) on actual low-resource devices, including screen reader users. Test private browsing, blocked storage, right-to-left scripts and offline updates across browsers.
3. Verify each native package on a clean OS. Include file dialogs, backups, downloads, external references, code signing and license inventory. Document supported OS versions and hardware.
4. Check deployment, private reporting and release downloads from a new user account. Approve visibility and release separately. No production language packs, historical migration graph or full WORDS compatibility claim.

## Beta 1 review

The release adds a four-step tour, display presets, a grammar guide, a local platform selector and a full-word completion check. The keyboard skip target has a visible outline. The deterministic sample covers at least 1,200 different generated forms and 100 Unicode comparisons. These tests check self-consistency. They cannot detect all shared errors in generation and analysis. Reported engine timing excludes startup and rendering.

Follow-up work includes independent reference adjudication, especially irregulars, testing with disabled students, browser and screen reader combinations, and native upgrades. Never use this preview to grade a student automatically. Prefer the portable file wherever an unsigned app would require changing security settings.
