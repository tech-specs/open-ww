# Data provenance and attribution

## Reference chain

- The University of Notre Dame archive page `https://archives.nd.edu/words.html` links to **Whitaker’s Words Online** at `https://latin-words.com/`.
- The maintained source project is `https://github.com/mk270/whitakers-words`.
- The maintained project describes WORDS as a Latin-English dictionary with inflectional morphology. Its repository licensing text says the program and accompanying data are made freely available for any use and quotes William Whitaker’s permission language. Keep this statement tied to that repository’s exact source files and revision; do not infer the license of third-party additions from it.

## This export

- `site/index.html` contains newly assembled interface code and a small hand-written illustrative set of example records.
- It does not embed or redistribute the full Whitaker lexicon, the Ada engine, or data from other dictionaries.
- The example entries are for UI demonstration only. Their presence does not certify complete, source-exact grammatical analyses.
- The UI identifies itself as a prototype and names Whitaker’s WORDS as the inspiration/source to be integrated.

## Before integrating the real corpus

1. Record the exact upstream commit or archive URL and SHA-256.
2. Preserve the upstream copyright, permission, license, and attribution files in the distribution.
3. Inventory every corpus and code source independently. Record a license and attribution per source and per transformed artifact.
4. Make the importer deterministic and retain a machine-readable manifest with counts, checksums, transformation version, and build timestamp.
5. Verify that transformations preserve lemmas, senses, grammatical tags, spelling variants, and metadata; publish documented exceptions.

## Claims to avoid

Do not call the current sample complete, authoritative, or a faithful parser replacement. Do not mark all future data as public domain without source-level review. Do not imply that a possible morphological analysis proves a word’s syntactic role in context.
