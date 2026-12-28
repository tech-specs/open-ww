import test from 'node:test';
import assert from 'node:assert/strict';
import learning from '../site/learning.js';
const { getDueEntries, normalizeStudyText, readPreferences, readReviewState, recordReview, writePreferences } = learning;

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
