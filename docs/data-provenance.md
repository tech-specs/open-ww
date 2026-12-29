# Data provenance and notices

The [Notre Dame archive](https://archives.nd.edu/words.html) motivated this project. The data build uses [mk270/whitakers-words at e958a5bb](https://github.com/mk270/whitakers-words/tree/e958a5bbc17327884dacfcfe8ec5df789a30eaa4). The engine is a separate implementation. No Ada code, external corpus or original online service is bundled.

[tools/build.py](../tools/build.py) pins the exact Git revision and three SHA-256 values. A build rejects changed bytes, including cached files. For offline rebuilding set WW_CACHE to a directory containing the original DICTLINE.GEN, INFLECTS.LAT and README.md bytes. The generated words.js contains revision, hashes, data and notices. The portable edition embeds these as well.

| Input | Transformation and limits |
| --- | --- |
| DICTLINE.GEN | Read 39,335 physical lines in original order. Keep four stems, grammatical fields, English definition and frequency code. Use one-based source line numbers. Entries can include abbreviations, names and continuation lines. No unique lemma count is implied. |
| INFLECTS.LAT | Select 400 common rules with X/A markers and the X/B i-stem plural at line 343 for nouns, positive adjectives and a subset of regular active indicatives and present active infinitives. Exclude locatives. A rule supplies a stem slot and ending. Other restrictions and exceptions are incomplete. |
| Upstream README | Preserve the licensing section, including William Whitaker’s copyright and permission text, in Sources. [Read the upstream notice](https://github.com/mk270/whitakers-words/blob/e958a5bbc17327884dacfcfe8ec5df789a30eaa4/README.md#licensing). |
| Editorial tables | Examples for puella, rosa, amō and sum use authored entries and vowel marks. See Allen and Greenough [§41](https://dcc.dickinson.edu/grammar/latin/category-search?field_gl_section_number_value=41), [§184](https://dcc.dickinson.edu/grammar/latin/category-search?field_gl_section_number_value=184) and [§170](https://dcc.dickinson.edu/grammar/latin/category-search?field_gl_section_number_value=170). These links are grammar references. No grammar text or images were imported. |

Unmarked Latin queries can return multiple possible quantities. Marked teaching forms use strict comparison when the query includes a macron. Unmarked upstream records remain possible matches with unknown vowel length. Exact search compares displayed spelling after trimming, case folding and canonical composition. Stored user text is preserved. English search favors selected starter words and definition prefixes. A match does not establish usage in a passage.

Practice examples are illustrative. Future imports require a separate source and license review per dataset. No CAL mirror or ORACC, OSHB or Greek text corpus is included. The [code license](../LICENSE) covers the study application. See the [distribution boundary](desktop-distribution.md#distribution-boundary) for the independent viewer. Review all bundled native dependencies and distribute corresponding source and required notices before making binaries public.

## Optional corpus check for beta 1

For an external check we used the [UD Latin Perseus](https://universaldependencies.org/treebanks/la_perseus/index.html) [2.16 test split](https://github.com/UniversalDependencies/UD_Latin-Perseus/blob/r2.16/la_perseus-ud-test.conllu), CC BY-NC-SA 2.5, SHA-256 `53a1fa6c5e9899bb55832e0ab3c9cfa97c4f8e5c40d60a49b5ce5e7384ac6acd`. No corpus data is shipped or downloaded by the program. Users with a licensed local copy can run `node tests/check-corpus.mjs /path/to/la_perseus-ud-test.conllu`.

The evaluation asks whether any of the first 20 candidates includes the reference lemma, part of speech, case and number for each eligible noun and adjective token. It folds case and macrons and excludes tokens without the six supported cases or singular/plural annotation. We found 2,124 of 2,338 noun tokens and 611 of 765 adjective tokens after correcting citation order and a missing plural ending. The same sample informed those fixes, so this is a regression baseline. It does not measure selection of the right reading in context. Annotation conventions can differ. Pronouns and irregular verbs have major gaps. Reserve fresh, independently reviewed examples for the next assessment.

## Greek and Hebrew reference editions

The [importer](../tools/lexica.py) checks each input against [86 SHA-256 digests](../tools/lexica.json) before parsing. The browser and native viewer read only local generated records. They never render upstream XML as HTML. Use a clean cache or set WW_CACHE to the folder containing the 86 original XML files and the three Latin files. Generated data is distributed alongside the study software with **separate terms**. The source and license notices appear under Sources and in the native license file.

### Greek

H. G. Liddell and R. Scott, *A Greek-English Lexicon*, revised by H. S. Jones with R. McKenzie (Oxford, Clarendon Press, 1940). Machine-readable edition by the [Perseus Digital Library, Tufts University](http://www.perseus.tufts.edu/), edited by [Helma Dik and Logeion, University of Chicago](https://logeion.uchicago.edu/). [Pinned LSJLogeion source](https://github.com/helmadik/LSJLogeion/tree/a0bfef90534bc9f94b82679acad3591dec201209) and [license](https://github.com/helmadik/LSJLogeion/blob/a0bfef90534bc9f94b82679acad3591dec201209/LICENSE.md). The Greek reference data and Open WW adaptation are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Report transcription problems to Logeion. Share corrections with Perseus.

All 117,214 div2 records in greatscott02.xml through greatscott86.xml are indexed. The first file is front matter. Preserve headwords, original IDs, source line references and article text, add sense labels and collapse whitespace. For previews, take up to three italicized phrases, capped at 160 characters, or show the article opening. These phrases can include examples or partial expressions. IDs alone are not unique. Cite the source file, headword and ID together. LSJ includes other periods and dialects, fragments, variants, cross-references and proper names. Its presence in this index is not proof of Attic use.

### Biblical Hebrew

James Strong, *A Concise Dictionary of the Words in the Hebrew Bible* (1894), edited by David Troidl and David Instone-Brewer, [Open Scriptures XML edition](https://github.com/openscriptures/strongs/blob/0acd2f251c2d35ff8db2dece4e0593979d3ac223/hebrew/StrongHebrewG.xml). The Strong work header designates the dictionary as public domain. Of 8,674 records we import 5,393 marked Hebrew and 2,628 marked as proper names. The 653 records marked Aramaic are outside this selection. Names may have other linguistic origins.

Keep each lemma, Strong number, proper-name indication, explanation, translation and derivation where present. Expand nested word links to their lemma or number and collapse whitespace. Exclude external glossary numbers, comparative lists and other annotations. Historical etymologies and renderings need independent evaluation.

### Reading and grammar

- Greek reading from Xenophon, *Anabasis* [1.1.1](https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0032.tlg006.perseus-grc2%3A1.1/), ed. E. C. Marchant, via Perseus. See [Greek letters](https://pressbooks.pub/ancientgreekatduke/chapter/2/), [second declension](https://pressbooks.pub/ancientgreek/chapter/20/) and [thematic verbs](https://pressbooks.pub/ancientgreekatduke/chapter/15/).
- Hebrew reading from the Westminster Leningrad Codex, [Genesis 1:3](https://biblehub.com/text/genesis/1-3.htm), with cantillation omitted. See [Hebrew alphabet](https://hebrew.billmounce.com/BasicsBiblicalHebrew-01.pdf), [noun states](https://uhg.readthedocs.io/en/latest/noun.html) and [perfect verb forms](https://uhg.readthedocs.io/en/latest/verb_perfect.html).
- The two English renderings, guidance and limited form tables are editorial. They have not had independent specialist review. No complete grammar, extra biblical corpus or encyclopedia is imported.

Lookup folds case and Unicode combining marks and equates final and medial sigma. Exact spelling retains marks after canonical normalization and case folding. Prefix browsing uses the folded key, ordered by UTF-16 code units. This is a search order, not a critical edition’s collation. Full text is displayed as plain text without the original typography or interactive apparatus. Search keys never replace the characters saved in a draft.

## English WordNet 3.0

Princeton University, WordNet 3.0 (2006); [official source](https://wordnet.princeton.edu/), [license](https://wordnet.princeton.edu/license-and-commercial-use), [archive](https://wordnetcode.princeton.edu/3.0/WordNet-3.0.tar.gz), SHA-256 `640db279c949a88f61f851dd54ebbb22d003f8b90b85267042ef85a3781d3a52`. The importer reads only the regular dictionary data/exception files and license after checking the archive digest. No executable upstream code is run. The index includes nouns, verbs, adjectives and adverbs, with case normalized for lookup; common function words, contemporary vocabulary and contextual meanings are incomplete. It does not contain 147,306 independent translations. Synset identifiers are edition-specific.

The separate WordNet data license is reproduced in the app and distribution notice. Editorial concept links combine a WordNet synset ID with an exact WORDS row or LSJ/Strong source ID and source line. These links are illustrative, not independently reviewed; no broad multilingual equivalence is claimed. The older literal English dictionary search is separate. See [methodology](linguistic-methodology.md).
