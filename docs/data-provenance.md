# Data provenance and notices

The [Notre Dame archive](https://archives.nd.edu/words.html) motivated this project. The data build uses [mk270/whitakers-words at e958a5bb](https://github.com/mk270/whitakers-words/tree/e958a5bbc17327884dacfcfe8ec5df789a30eaa4). The engine is a separate implementation. No Ada code, external corpus or original online service is bundled.

[tools/build.py](../tools/build.py) pins the exact Git revision and three SHA-256 values. A build rejects changed bytes, including cached files. For offline rebuilding set WW_CACHE to a directory containing the original DICTLINE.GEN, INFLECTS.LAT and README.md bytes. The generated words.js contains revision, hashes, data and notices. The portable edition embeds these as well.

| Input | Transformation and limits |
| --- | --- |
| DICTLINE.GEN | Read 39,335 physical lines in original order. Keep four stems, grammatical fields, English definition and frequency code. Use one-based source line numbers. Entries can include abbreviations, names and continuation lines. No unique lemma count is implied. |
| INFLECTS.LAT | Select 400 common rules with X/A markers for nouns, positive adjectives and a subset of regular active indicatives and present active infinitives. Exclude locatives. A rule supplies a stem slot and ending. Other restrictions and exceptions are incomplete. |
| Upstream README | Preserve the licensing section, including William Whitaker’s copyright and permission text, in Sources. [Read the upstream notice](https://github.com/mk270/whitakers-words/blob/e958a5bbc17327884dacfcfe8ec5df789a30eaa4/README.md#licensing). |
| Editorial tables | Examples for puella, rosa, amō and sum use authored entries and vowel marks. See Allen and Greenough [§41](https://dcc.dickinson.edu/grammar/latin/category-search?field_gl_section_number_value=41), [§184](https://dcc.dickinson.edu/grammar/latin/category-search?field_gl_section_number_value=184) and [§170](https://dcc.dickinson.edu/grammar/latin/category-search?field_gl_section_number_value=170). These links are grammar references. No grammar text or images were imported. |

Unmarked Latin queries can return multiple possible quantities. Marked teaching forms use strict comparison when the query includes a macron. Unmarked upstream records remain possible matches with unknown vowel length. Exact search compares displayed spelling after trimming, case folding and canonical composition. Stored user text is preserved. English search favors selected starter words and definition prefixes. A match does not establish usage in a passage.

Practice examples are illustrative. Future imports require a separate source and license review per dataset. No CAL mirror or ORACC, OSHB or Greek text corpus is included. The [code license](../LICENSE) applies to Open WW code. Review all bundled native dependencies and distribute corresponding source and required notices before making binaries public.
