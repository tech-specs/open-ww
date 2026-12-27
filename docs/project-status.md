# Project status

## Implemented in this pull request

- A responsive Latin lookup demonstration with Latin-to-English and English-to-Latin search modes.
- A composition-workbench interaction prototype with draggable/reorderable tokens, user-added tokens, paragraph sentences, and a source inspector.
- Product and engineering plans for deterministic lookup, multilingual composition, source citations, data provenance, and staged releases.
- Source/license notes that keep importable open corpora separate from sources whose terms do not permit bulk reuse.
- A responsive desktop workbench shell with token reordering/removal, custom word entry, sentence/paragraph composition, illustrative multi-language palette, and a source/provenance inspector.
- Learner-controlled focus, prompt, text-size, motion, and density preferences shared by web and desktop prototypes.
- A local-only short recall/review flow with a simple deterministic 1/3/7/14-day schedule; typed answers are not persisted and sample glosses are explicitly non-authoritative.
- Focused Node tests for preference parsing, schedule behavior, exclusions, and Unicode-aware answer normalization.
- Tauri packaging configuration for `.deb`, `.rpm`, Arch `pacman` metadata, Windows MSI, and NSIS installers.
- CI build and tag-driven draft-release workflows with SHA-pinned GitHub Actions.

## Not implemented

- The full Whitaker lexicon or original morphology analyzer.
- Parser/generator parity, a sentence syntax checker, or grammar-based autocomplete.
- Production language packs for Latin, Attic Greek, Hebrew, Aramaic, or Akkadian.
- Corpus imports, a reviewed historical-language knowledge graph, offline cache, or measured latency targets.
- A hosted composition workbench. The existing owner-only hosted Site remains the lookup-only prototype.
- Verified instructional data, adaptive pedagogy, learner profiles, or evidence that the current sample practice improves learning.
- An accessibility conformance audit or participatory student testing.
- Native package install/launch validation on supported Debian, Fedora, Arch, and Windows images; this authoring environment lacks Rust/Cargo and platform toolchains.
- A committed `Cargo.lock`; the Tauri and Tauri build dependencies are pinned, but transitive Rust dependencies still need a generated and reviewed lockfile before a production release.
- Windows Authenticode signing, Linux repository signing, AUR publication, and release publication. The workflow creates drafts only.

## Accepted design decisions

- Keep runtime analysis deterministic, reviewable, and source-versioned; do not make an LLM authoritative for lexical or grammatical claims.
- Preserve ambiguous analyses and make users’ selected analyses distinct from engine candidates.
- Scope each language pack to a named variety, period, script, orthography, and normalization policy.
- Separate rule citations, lexical citations, and text attestations. A corpus example is not automatically a grammatical rule.
- Mark custom user words as user-authored and keep them out of shared lexicons and frequency counts.
- Distinguish corpus frequency from a pedagogical “useful words” list and expose the corpus/list and counting method.
- Do not bulk-import or mirror CAL. Review individual ORACC project licenses; preserve OSHB’s Hebrew encoding and attribution requirements.

## Next work

1. Test both prototypes with students and accessibility specialists; verify keyboard, screen reader, zoom/reflow, contrast, motion, and WCAG 2.2 AA behavior.
2. Replace illustrative records with reviewed, openly licensed language packs and source-level citations before making instructional claims.
3. Run the desktop CI workflow on Linux and Windows; fix native build errors and commit a reviewed `Cargo.lock`.
4. Install and launch each package on clean supported OS images, verify runtime dependencies, upgrade/removal behavior, keyboard access, and window scaling.
5. Provision and test Windows signing, review draft-release behavior, and publish a versioned desktop tag only after those gates pass.
6. Pin the upstream Whitaker code/data snapshot and reconcile source counts and license notices.
7. Establish import manifests, checksums, deterministic transformations, and a reference golden corpus.
8. Compare Latin engine options for behavioral parity; add tests for candidate sets, ordering, and Unicode policies.
9. Integrate the editor mechanics with the verified Latin engine before adding grammar hints.
10. Add Greek, Hebrew, Aramaic, and Akkadian only as separately audited packs with expert-reviewed coverage and licensing.
11. Evaluate source-backed syntax rules and user-visible citations; expose unresolved ambiguity and historical/genre scope.
12. Integrate the composition view into the hosted Site after source checkout is available, then verify the owner-only deployment.
