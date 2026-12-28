# Learning support and accessibility

## Product decision

The workbench offers interface preferences that learners control directly. It does not infer ADHD, autism, a cognitive profile, or a fixed learning style, and it does not personalize instruction from a diagnosis. Learners can independently choose focus view, step-by-step prompts, larger text, reduced motion, and compact or comfortable spacing. Settings are optional and reversible.

This design follows Universal Design for Learning guidance by offering flexible engagement, representation, and action/expression, while recognizing that a preference is not evidence that a person learns best through one fixed modality. A widely cited review found insufficient evidence for assigning instruction to “learning styles”; this prototype therefore supports choice without labeling learners. Practice uses retrieval and distributed review, approaches with stronger evidence than style matching, but the current sample data is too small and unverified to claim learning gains.

## Implemented slice

- Browser and desktop use the same site, preference controls and review module.
- A short recall round asks the learner to compare an answer with a sample record's gloss. It explains that string comparison is not a translation check or language assessment.
- A learner can reveal the sample gloss, mark “I recalled it,” or request an earlier review. Remembered entries advance through 1, 3, 7, and 14 day intervals. The schedule is a simple deterministic default, not an empirically tuned or adaptive model.
- Custom or glossless entries are excluded from review.
- Preferences and review timing are stored in the local browser or desktop WebView profile. The learner's typed answer is not stored. Data is not synced or included in analytics.
- Preference and review state use versioned local-storage keys. Storage failures leave the current interaction usable for that session.
- Native controls, visible labels, live status messages, keyboard-operable buttons, responsive layout, and reduced-motion handling support access across input modes and screen sizes.

## Evidence and limits

The recall widget uses sample data. Its vocabulary records are illustrative and must not be treated as verified definitions, morphology, or instruction. The practice interface only compares text to an illustrative gloss. Before it becomes a teaching product, each language pack needs expert review, stable source citations, dialect/period scope, licensing checks, and tests against a documented reference set. The current intervals are a transparent starting policy, not a claim of optimal scheduling.

No clinical or educational profile is collected. These controls may help some people, including people who prefer lower distraction or reduced sensory load, but they do not diagnose, accommodate every person, or guarantee accessibility. Accessibility conformance has not been audited; WCAG 2.2 AA verification and user testing remain open work. Conduct participatory testing with students, including disabled learners, and let participants control what they disclose.

## Sources

- CAST, [Universal Design for Learning Guidelines 3.0](https://udlguidelines.cast.org/), framework for flexible engagement, representation, and action/expression.
- Pashler, McDaniel, Rohrer, and Bjork, [Learning Styles: Concepts and Evidence](https://doi.org/10.1111/j.1539-6053.2009.01038.x), *Psychological Science in the Public Interest* 9(3), 2009. Review cautions against matching instruction to fixed learning-style categories.
- Dunlosky et al., [Improving Students’ Learning With Effective Learning Techniques](https://doi.org/10.1111/j.1539-6053.2012.01038.x), *Psychological Science in the Public Interest* 14(1), 2013. Review rates practice testing and distributed practice as broadly useful techniques; effects depend on task and implementation.
- W3C, [Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/), design guidance for clear content and flexible interaction.

## Next gates

1. Test interaction and comprehension with students and accessibility specialists; record findings without requiring diagnostic disclosure.
2. Run keyboard-only, screen-reader, zoom/reflow, contrast, motion, and WCAG 2.2 AA checks on each supported browser and desktop platform.
3. Replace illustrative records with individually reviewed, openly licensed sources and link each study item to its edition and entry provenance.
4. Evaluate the review schedule against a defined pedagogical goal and learner feedback before presenting it as an instructional recommendation.
5. Document export, reset, retention, and profile-isolation behavior before adding synchronization or accounts.
