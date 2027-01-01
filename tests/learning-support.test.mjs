import test from 'node:test';
import assert from 'node:assert/strict';
import learning from '../site/learning.js';
import '../site/languages.js';
const { getDueEntries, normalizeStudyText, readPreferences, readReviewState, recordReview, writePreferences, samePractice, selectDraftPractice } = learning;
const { packs, fold } = Languages;

function memoryStorage() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key) };
}

test('preferences accept known values and reject malformed stored values', () => {
  const storage = memoryStorage();
  writePreferences({ focus: true, stepByStep: false, density: 'compact', unexpected: 'diagnosis' }, storage);
  assert.deepEqual(readPreferences(storage), { focus: true, stepByStep: false, largeText: false, reducedMotion: false, density: 'compact' });
  storage.setItem('open-ww.learning-preferences.v1', '{bad json');
  assert.deepEqual(readPreferences(storage), { focus: false, stepByStep: true, largeText: false, reducedMotion: false, density: 'comfortable' });
});

test('review scheduling advances only after remembered ratings and returns due entries', () => {
  const storage = memoryStorage();
  const item = { id: 'la:puella', form: 'puella', gloss: 'girl' };
  const start = Date.UTC(2026, 0, 1);
  assert.equal(getDueEntries([item], start, storage).length, 1);
  const first = recordReview(item.id, 'remembered', { now: start, storage });
  assert.equal(first.dueAt, start + 24 * 60 * 60 * 1000);
  assert.equal(getDueEntries([item], start + 1000, storage).length, 0);
  assert.equal(getDueEntries([item], first.dueAt, storage).length, 1);
  const second = recordReview(item.id, 'remembered', { now: first.dueAt, storage });
  assert.equal(second.dueAt, first.dueAt + 3 * 24 * 60 * 60 * 1000);
  assert.equal(readReviewState(storage)[item.id].reviews, 2);
});

test('custom or glossless entries are excluded and review-sooner stays due', () => {
  const storage = memoryStorage();
  const items = [{ id: 'demo', form: 'λόγος', gloss: 'word' }, { id: 'custom', form: 'x', gloss: 'note', kind: 'custom' }, { id: 'missing', form: 'y', gloss: '' }];
  assert.deepEqual(getDueEntries(items, 100, storage).map(item => item.id), ['demo']);
  recordReview('demo', 'review-sooner', { now: 100, storage });
  assert.deepEqual(getDueEntries(items, 100, storage).map(item => item.id), ['demo']);
});

test('study answer normalization keeps linguistic marks while normalizing spacing and case', () => {
  assert.equal(normalizeStudyText('  λόγος   / Account '), 'λόγος / account');
  assert.notEqual(normalizeStudyText('amō'), normalizeStudyText('amo'));
});

function practiceCard(lang, form, gloss) {
  return { form, gloss, lang, id: lang + ':' + form };
}

function teachingExamples() {
  return [
    ...packs.grc.tables.map(table => practiceCard('grc', table.lemma, table.gloss)),
    practiceCard('grc', 'γράφει', 'writes'),
    ...packs.hbo.tables.map(table => practiceCard('hbo', table.lemma, table.gloss)),
    practiceCard('la', 'puella', 'girl, maiden')
  ];
}

function draft(words) {
  return [{ words: words.map(([lang, form]) => ({ lang, form, note: '' })), note: '' }];
}

test('folded lookup collides Greek and Hebrew lemmas that practice must keep distinct', () => {
  assert.equal(fold('βίος'), fold('βιός'));
  assert.equal(fold('βίος'), fold('βιος'));
  assert.equal(fold('λόγος'), fold('λόγος'));
  assert.equal(fold('מֶלֶךְ'), fold('מָלַךְ'));
  assert.equal(fold('מֶלֶךְ'), fold('מלך'));
  assert.equal(fold('מֶלֶךְ'), fold('מֶ֫לֶךְ'));
});

test('practice identity keeps Greek accents and Hebrew points and allows only NFC equivalence', () => {
  const same = (lang, a, b) => samePractice({ lang, form: a }, { lang, form: b });
  assert.equal(same('grc', 'βίος', 'βιός'), false);
  assert.equal(same('grc', 'βίος', 'βιος'), false);
  assert.equal(same('grc', 'λόγος', 'λόγος'), true);
  assert.equal(same('grc', 'λόγος', 'ΛΌΓΟΣ'), true);
  assert.equal(same('grc', 'ΐ', 'Ϊ́'), true);
  assert.equal(same('grc', 'γράφει', 'γραφει'), false);
  assert.equal(same('hbo', 'מֶלֶךְ', 'מָלַךְ'), false);
  assert.equal(same('hbo', 'מֶלֶךְ', 'מלך'), false);
  assert.equal(same('hbo', 'מֶלֶךְ', 'מֶ֫לֶךְ'), false);
  assert.equal(same('hbo', 'שָׁלוֹם', 'שָׁלוֹם'.normalize('NFD')), true);
  assert.equal(samePractice({ lang: 'grc', form: 'λόγος' }, { lang: 'la', form: 'λόγος' }), false);
  assert.equal(same('la', 'amō', 'amo'), false);
});

test('draft practice offers the intended teaching lemma, not a diacritic neighbor', () => {
  const examples = teachingExamples();
  const forms = selected => selected.map(item => item.lang + ':' + item.form);

  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'βίος']]), examples)), ['grc:βίος']);
  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'ΒΊΟΣ']]), examples)), ['grc:βίος']);
  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'βιός']]), examples)), []);
  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'βιος']]), examples)), []);
  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'βίος'.normalize('NFD')]]), examples)), ['grc:βίος']);
  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'λόγος']]), examples)), ['grc:λόγος']);
  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'γράφει']]), examples)), ['grc:γράφει']);

  assert.deepEqual(forms(selectDraftPractice(draft([['hbo', 'מֶלֶךְ']]), examples)), ['hbo:מֶלֶךְ']);
  assert.deepEqual(forms(selectDraftPractice(draft([['hbo', 'מָלַךְ']]), examples)), ['hbo:מָלַךְ']);
  assert.deepEqual(forms(selectDraftPractice(draft([['hbo', 'מלך']]), examples)), []);
  assert.deepEqual(forms(selectDraftPractice(draft([['hbo', 'מֶ֫לֶךְ']]), examples)), []);
  assert.deepEqual(forms(selectDraftPractice(draft([['hbo', 'שָׁלוֹם'.normalize('NFD')]]), examples)), ['hbo:שָׁלוֹם']);

  assert.deepEqual(forms(selectDraftPractice(draft([['la', 'puella']]), examples)), ['la:puella']);
  assert.deepEqual(forms(selectDraftPractice(draft([['grc', 'βίος'], ['hbo', 'מֶלֶךְ']]), examples)).sort(), ['grc:βίος', 'hbo:מֶלֶךְ']);
});
