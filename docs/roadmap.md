# Open WW roadmap

## Start here

**Using 0.2?** Save your draft from Compose before trying the next version. The [five-step guide](language-guide.md) explains how to choose a language, type without a special keyboard, explore a letter, and reopen your draft.

| Stage | What students can do | How we will check it |
| --- | --- | --- |
| Published 0.2 beta | Look up Latin and keep a multilingual draft. | Retain Latin regression tests and reopen version 1 JSON files. |
| 0.3 preview | Choose Attic Greek or Biblical Hebrew, browse both reference indexes, compare endings and add a cited excerpt to a draft. | Verify 24 Greek and 22 Hebrew letters, headword coverage, exact versus unmarked searches, offline use and right-to-left editing. |
| Before the next public package | Check real student workflows and review the two new dictionaries. | Have specialists assess teaching forms and omissions. Test file upgrades, memory and screen readers on supported operating systems. Check the larger download on slow connections. |
| Later | Expand grammar and add languages in documented stages. | Require reusable, attributable evidence and a tested reading experience for each variety. |

The long-term goal is broad coverage of ancient languages. This iteration adds **two dictionaries**. Other writing profiles retain their existing capabilities. There is no release date for additional languages.

## What to build first

A new student should reach a useful result within five minutes without a terminal. Measure this with an unprompted task. Ask students to open the file, find two readings of *puellae*, add a word, change its position, save, close and reopen. Record completion, time, help requested and any lost work, with consent. Include keyboard, touch, magnification and screen reader users. This is an acceptance target. Student results are still unknown.

| Order | Languages and current support | Next decision and evidence needed |
| --- | --- | --- |
| 1 | Latin, local lookup and four teaching tables | Compare complete candidate sets with a pinned WORDS executable and an independent reviewed set. Prioritize pronouns, irregulars, participles, enclitics and quantity. Publish disagreements before claiming compatibility. |
| 2 | Attic Greek and Biblical Hebrew, offline reference and selected forms | Review dialect and period labels, quantity and accent collisions, Hebrew prefixes, construct chains and verb stems. Compare fresh passages with independent annotations. Test mixed-script navigation with readers. |
| 3 | Aramaic and transliterated Old Babylonian Akkadian, writing and sample recall | Select a documented Aramaic variety before analysis. Separate sign reading, transliteration and normalization in Akkadian. Check permission per project. |
| 4 | Koine Greek and Medieval Latin, writing only | Separate period-specific evidence, spellings and senses. Check whether students need parallel passages before adding a timeline. |
| 5 | Classical Syriac and Sumerian, writing only | Test Syriac fonts and direction. In Sumerian retain sign identifiers, uncertain readings and editorial marks. Require independent specialist reviews. |
| 6 | Old English, Old Norse and Gothic, writing only | Pilot related words with dated witnesses. Distinguish inherited vocabulary from borrowing. Test thorn, eth, runes and Gothic script separately. |
| 7 | Classical Sanskrit, writing only | Test Devanagari clusters and transliteration. Preserve word boundaries and present competing analyses of sound changes at word boundaries. |

Priority reflects the original teaching goals, reuse of reviewed material and testing costs. It is provisional. Actual adoption and the availability of qualified reviewers could change the order. A writing profile stores a label with each word. It does not provide fonts, input methods, a dictionary, or automatic translation.

## Review loop

| Pass | Strongest objection | Implemented response or reason to defer |
| --- | --- | --- |
| First use | Native packaging leaves some students unable to start. | Supply an offline file with embedded data and an example open on first launch. Keep the desktop build as an additional route. |
| Maintenance | Separate browser and desktop interfaces drift. | Bundle one site in both. Keep the original editor URL as a redirect. Use a lockfile and checksum-pinned data. |
| Linguistics | A plausible reading can look like the only answer. | Keep alternatives, label missing length, cite entries and rules separately. Test ambiguous spellings and the teaching-table overlap that hid *amavit*. |
| Access | Dragging, small text and automatic grading exclude learners. | Include labeled controls, focus restoration, larger text, reflow checks, an editable word dialog and self-rated practice. Keep diagnoses out of storage. |
| Recovery | Replacing a draft, another tab or an invalid file can lose work. | Validate before replacement, retain 25 undo steps, detect stale saves, keep manual exports and avoid destroying focus during note entry. |
| Distribution | Uploading the entire build directory mixes installers and intermediate files. | Select expected bundles explicitly. Keep Arch build inputs together. Require platform checks, license inventory and signing review before a public release. |

Further speculative UI changes have lower expected value than observing students and measuring accuracy against independent examples. Reopen the loop for any lost draft, inaccessible task, false source attribution or reproducible wrong analysis.

## Gate for each future pack

Require an edition, revision, redistribution terms, notices, data checksums, named reviewer, documented variety, script and period, and reversible storage of original text. Link rules to references and attestations to passages. Track false positives, missing alternatives, coverage and latency on held-out material. Show uncertainty and keep custom notes separate. An optional comparison view should show dated excerpts and evidence for each link, never infer migration from similar spellings.

See the [source candidates and constraints](multilingual-composition-workbench.md) and the [original design brief](product-and-engineering-plan.md). The [current inventory](project-status.md) takes precedence for delivered behavior.

## 0.3–1.0 implementation gates

- **Now:** stabilize Latin, Attic Greek and Biblical Hebrew. Complete responsive bilingual Compose, exact practice identity, source-linked concepts and reproducible release candidates; benchmark on ordinary hardware and obtain independent linguistic and accessibility review.
- **Next:** expand independently evaluated morphology and syntax, define versioned language-pack contracts and structured JSON/CoNLL-U exchange. Pilot Koine Greek, Biblical Aramaic and Classical Syriac; each has separate source and license gates.
- **Later:** Old Babylonian Akkadian, Sumerian, Ugaritic and other ancient languages; Classical Chinese, Germanic languages and modern German/Chinese translation. Historical maps and encyclopedic assets are optional, source-attributed packs, not current capabilities.
- **General availability:** clean platform installs/upgrades, signatures, license inventory and SBOM/attestations, privacy validation, accessible onboarding and actual learner evaluation.

See [linguistic methods](linguistic-methodology.md) and [Contributing](../CONTRIBUTING.md). Do not interpret this roadmap as a promise of complete lexicon coverage or automatic translation.
