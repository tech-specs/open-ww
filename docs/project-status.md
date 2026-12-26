# Project status

## Implemented in this pull request

- A responsive Latin lookup demonstration with Latin-to-English and English-to-Latin search modes.
- A composition-workbench interaction prototype with draggable/reorderable tokens, user-added tokens, paragraph sentences, and a source inspector.
- Product and engineering plans for deterministic lookup, multilingual composition, source citations, data provenance, and staged releases.
- Source/license notes that keep importable open corpora separate from sources whose terms do not permit bulk reuse.

## Not implemented

- The full Whitaker lexicon or original morphology analyzer.
- Parser/generator parity, a sentence syntax checker, or grammar-based autocomplete.
- Production language packs for Latin, Attic Greek, Hebrew, Aramaic, or Akkadian.
- Corpus imports, a reviewed historical-language knowledge graph, offline cache, or measured latency targets.
- A hosted composition workbench. The existing owner-only hosted Site remains the lookup-only prototype.

## Accepted design decisions

- Keep runtime analysis deterministic, reviewable, and source-versioned; do not make an LLM authoritative for lexical or grammatical claims.
- Preserve ambiguous analyses and make users’ selected analyses distinct from engine candidates.
- Scope each language pack to a named variety, period, script, orthography, and normalization policy.
- Separate rule citations, lexical citations, and text attestations. A corpus example is not automatically a grammatical rule.
- Mark custom user words as user-authored and keep them out of shared lexicons and frequency counts.
- Distinguish corpus frequency from a pedagogical “useful words” list and expose the corpus/list and counting method.
- Do not bulk-import or mirror CAL. Review individual ORACC project licenses; preserve OSHB’s Hebrew encoding and attribution requirements.

## Next work

1. Pin the upstream Whitaker code/data snapshot and reconcile source counts and license notices.
2. Establish import manifests, checksums, deterministic transformations, and a reference golden corpus.
3. Compare Latin engine options for behavioral parity; add tests for candidate sets, ordering, and Unicode policies.
4. Integrate the editor mechanics with the verified Latin engine before adding grammar hints.
5. Add Greek, Hebrew, Aramaic, and Akkadian only as separately audited packs with expert-reviewed coverage and licensing.
6. Evaluate source-backed syntax rules and user-visible citations; expose unresolved ambiguity and historical/genre scope.
7. Integrate the composition view into the hosted Site after source checkout is available, then verify the owner-only deployment.
