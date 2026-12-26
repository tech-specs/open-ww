# Whitaker Latin — product and engineering plan

## Expert-team meta-prompt

> Act as a coordinated review team consisting of a Latin philologist and lexicographer; a historical linguist specializing in Classical, Late, Medieval, and Neo-Latin; an expert in Latin morphology and computational linguistics; a digital humanities data curator; a staff software architect; a frontend performance and accessibility engineer; a product manager for language-learning tools; and a research-oriented product marketer. Design a trustworthy, fast, maintainable web replacement for William Whitaker’s Words. Preserve the original work’s analytical behavior and attribution. Separate faithful compatibility from new scholarly features. Treat source data and licensing claims as evidence to verify, not assumptions. Specify data lineage, normalization rules, ambiguity handling, morphology, spelling variants, response latency, offline behavior, accessibility, privacy, and graceful failure. Favor deterministic local lookup over network round trips; never make an LLM the authority for lexical analysis. Identify unknowns explicitly, use conservative defaults, and define measurable acceptance criteria. Challenge one another’s proposals until the plan is internally consistent and implementable.

## Product intent

Replace the archive link with a quick Latin lookup tool that supports inflected forms and English-to-Latin discovery. Primary users are students and readers who need an answer while reading. The main task begins in one search field; useful lookup should not depend on an account, remote API, or AI service.

## User journeys

1. Enter a Latin form and see all plausible parses grouped by lemma and ordered deterministically.
2. Search an English gloss and see matching Latin lemmas with part of speech and principal parts.
3. Inspect grammatical features, meaning, spelling variants, and source metadata with a clear legend.
4. Search without macrons; optionally make macron-sensitive matching available. Preserve the user’s original input in the result context.
5. Complete the core task on mobile and with keyboard or screen reader.

## Linguistic and data requirements

- Preserve each source lexeme and parse as a source record. Do not flatten homographs or merge senses without editorial evidence.
- Normalize Unicode consistently (NFC for storage/display, documented comparison keys for lookup). Treat `u/v`, `i/j`, capitalization, punctuation, and macrons as explicit policy decisions.
- Return zero, one, or many analyses. Never force a single parse when the form is ambiguous.
- Keep lexical metadata separate from generated inflection tables. Explain that a possible form does not prove its syntactic function in a sentence.
- Record dataset version, source URL, source commit/archive checksum, transformation version, and attribution/license metadata. Make builds deterministic.
- Add another language or corpus only as a visibly separate source with its own provenance and quality notes.

## Architecture and performance

- Static-first, installable web app. Version lexicon and morphology data as assets and cache locally after download.
- Build-time normalization creates compact sorted tables and a prefix/trigram index for English gloss search. Exact-form lookup uses a hash or compact finite-state index; avoid a full dictionary scan per keystroke.
- Search runs in a Web Worker. Target exact-form warm p95 under 50 ms on a mid-range current phone; target English search p95 under 100 ms. Report payload size and cold/warm measurements separately.
- Keep a stable JSON interchange schema and CLI importer so the data pipeline can be audited independently of the interface.
- By default, user text stays on-device. No account or analytics is required for lookup.

## Delivery stages

1. **Source audit:** pin reference code/data; inspect notices; document schema and edge cases; establish golden inputs from the reference executable.
2. **Parity engine:** integrate/import the full lexicon and morphology logic; compare candidate analyses and ordering with reference outputs; publish a discrepancy report.
3. **Fast search:** add local indexes, English gloss search, variant handling, Unicode policy, worker execution, and offline caching.
4. **Usable interface:** add accessible result cards, keyboard navigation, metadata legends, responsive behavior, and zero/ambiguous/error states.
5. **Release hardening:** reconcile source counts, ensure deterministic artifact hashes, check accessibility and privacy, and verify cache update/rollback and latency on desktop/mobile.
6. **Optional expansion:** after compatibility is stable, assess additional dictionaries, contextual reading, and study tools as labeled additions.

## Acceptance gates

- 100% agreement on the agreed golden corpus for candidate lemmas, grammatical features, and source glosses; each exception documented and reviewed by a Latinist.
- Every eligible source record represented in the built asset, with counts reconciled to the pinned source snapshot.
- Warm exact lookup p95 <50 ms and English search p95 <100 ms on the target mid-range phone; no search-attributable main-thread task over 50 ms.
- WCAG 2.2 AA review of the core journey, visible focus, semantic labels, and announced result counts.
- Offline reload works after first successful cache; malformed input or an update failure does not erase the prior working dataset.
- Visible attribution, version/provenance details, and a metadata legend. Do not claim completeness until the coverage gate passes.

## Open decisions

- Default to compatibility. Consider improved grouping/ranking later as an explicit option.
- Choose Ada compiled to WebAssembly or a verified port after parity and performance prototypes.
- Defer dictionary additions until provenance, license, and mapping are reviewed.

## Composition and multilingual expansion

The sentence/paragraph editor, deterministic rule contract, language-pack boundaries, source matrix, citation behavior, and staged rollout are specified in [`multilingual-composition-workbench.md`](multilingual-composition-workbench.md). Keep the lookup prototype and the composition concept separately labeled until a source-backed parser is integrated.
