const PREFERENCES_KEY = 'open-ww.learning-preferences.v1';
const REVIEW_KEY = 'open-ww.review-schedule.v1';
const DAY_MS = 24 * 60 * 60 * 1000;
const REVIEW_DAYS = [1, 3, 7, 14];
const DEFAULT_PREFERENCES = Object.freeze({
  focus: false,
  stepByStep: true,
  largeText: false,
  reducedMotion: false,
  density: 'comfortable'
});

function resolveStorage(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage; } catch { return null; }
}

function readJson(key, fallback, storage) {
  try {
    const value = resolveStorage(storage)?.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function readPreferences(storage) {
  const saved = readJson(PREFERENCES_KEY, {}, storage);
  return {
    focus: saved?.focus === true,
    stepByStep: saved?.stepByStep !== false,
    largeText: saved?.largeText === true,
    reducedMotion: saved?.reducedMotion === true,
    density: saved?.density === 'compact' ? 'compact' : 'comfortable'
  };
}

function writePreferences(preferences, storage) {
  const safe = Object.fromEntries(Object.keys(DEFAULT_PREFERENCES).map(key => [key, preferences[key] ?? DEFAULT_PREFERENCES[key]]));
  safe.focus = safe.focus === true;
  safe.stepByStep = safe.stepByStep !== false;
  safe.largeText = safe.largeText === true;
  safe.reducedMotion = safe.reducedMotion === true;
  safe.density = safe.density === 'compact' ? 'compact' : 'comfortable';
  try { resolveStorage(storage)?.setItem(PREFERENCES_KEY, JSON.stringify(safe)); } catch { /* Preferences remain usable for this session. */ }
  return safe;
}

function applyPreferences(document, preferences = readPreferences()) {
  const body = document?.body;
  if (!body) return;
  body.dataset.focus = String(preferences.focus);
  body.dataset.stepByStep = String(preferences.stepByStep);
  body.dataset.largeText = String(preferences.largeText);
  body.dataset.reducedMotion = String(preferences.reducedMotion);
  body.dataset.density = preferences.density;
}

function readReviewState(storage) {
  const saved = readJson(REVIEW_KEY, {}, storage);
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
}

function getDueEntries(entries, now = Date.now(), storage) {
  const state = readReviewState(storage);
  return entries.filter(entry => {
    if (!entry || !entry.id || !entry.gloss || entry.kind === 'custom') return false;
    const record = state[entry.id];
    return !record || !Number.isFinite(record.dueAt) || record.dueAt <= now;
  });
}

function recordReview(entryId, rating, { now = Date.now(), storage } = {}) {
  if (typeof entryId !== 'string' || !entryId) throw new TypeError('entryId must be a non-empty string');
  if (!['remembered', 'review-sooner'].includes(rating)) throw new TypeError('Unsupported review rating');
  const state = readReviewState(storage);
  const saved = state[entryId];
  const previous = {
    stage: Number.isInteger(saved?.stage) && saved.stage >= 0 ? saved.stage : 0,
    reviews: Number.isSafeInteger(saved?.reviews) && saved.reviews >= 0 ? saved.reviews : 0
  };
  const stage = rating === 'remembered' ? Math.min(REVIEW_DAYS.length, (previous.stage || 0) + 1) : 0;
  const dueAt = rating === 'remembered' ? now + REVIEW_DAYS[stage - 1] * DAY_MS : now;
  const record = { stage, reviews: (previous.reviews || 0) + 1, lastRating: rating, dueAt };
  state[entryId] = record;
  try {
    const target = resolveStorage(storage);
    if (target) {
      target.setItem(REVIEW_KEY, JSON.stringify(state));
      return { ...record, persisted: true };
    }
  } catch { /* The learner can continue without storage. */ }
  return { ...record, persisted: false };
}

function normalizeStudyText(value) {
  return String(value ?? '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

// Draft practice identity is exact displayed spelling: NFC, trim and case
// folding, then NFC again so Greek uppercase accents recompose. Combining
// marks, vowel points, cantillation and accents stay. Dictionary fold
// (strip marks, equate σ/ς) is for lookup, not review.
function practiceIdentity(lang, form) {
  return String(lang ?? '') + ':' + String(form ?? '').normalize('NFC').trim().toLowerCase().normalize('NFC');
}

function samePractice(a, b) {
  return practiceIdentity(a?.lang, a?.form) === practiceIdentity(b?.lang, b?.form);
}

function selectDraftPractice(sentences, examples) {
  return (examples || []).filter(example =>
    (sentences || []).some(sentence =>
      (sentence.words || []).some(word => samePractice(word, example))
    )
  );
}

function mountPreferences(document, onChange = () => {}) {
  let preferences = readPreferences();
  const dialog = document.querySelector('#learning-settings');
  const openButtons = document.querySelectorAll('[data-open-learning-settings]');
  const controls = document.querySelectorAll('[data-learning-preference]');
  const syncControls = () => {
    controls.forEach(control => {
      const key = control.dataset.learningPreference;
      if (control.type === 'checkbox') control.checked = preferences[key] === true;
      else control.value = preferences[key];
    });
    applyPreferences(document, preferences);
  };
  syncControls();
  openButtons.forEach(button => button.addEventListener('click', () => dialog?.showModal()));
  controls.forEach(control => control.addEventListener('change', () => {
    preferences = writePreferences({ ...preferences, [control.dataset.learningPreference]: control.type === 'checkbox' ? control.checked : control.value });
    syncControls();
    onChange(preferences);
  }));
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.querySelector('[data-reset-learning-preferences]')?.addEventListener('click', () => {
    preferences = writePreferences(DEFAULT_PREFERENCES);
    syncControls();
    onChange(preferences);
  });
  return {
    get: () => preferences,
    change: patch => {
      preferences=writePreferences({...preferences,...patch});
      syncControls();
      onChange(preferences);
    }
  };
}

function mountReviewWidget(root, getEntries, getLanguage = () => 'Language') {
  if (!root) return { refresh() {} };
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const wrapper = make('div', 'learning-widget');
  const title = make('h2', '', 'Short recall practice');
  const intro = make('p', 'learning-intro', 'Try to recall one meaning. Reveal the example whenever you like, then decide when to review. Other answers may also be valid.');
  const summary = make('p', 'learning-summary', '');
  const start = make('button', 'primary-button', 'Start practice');
  start.type = 'button';
  const status = make('p', 'learning-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const card = make('section', 'learning-card');
  card.hidden = true;
  const steps = make('p', 'learning-steps');
  const form = document.createElement('form');
  const label = make('label', 'learning-question', 'What is one meaning of');
  const term = make('bdi', 'learning-term');
  label.append(' ', term, '?');
  const input = document.createElement('input');
  input.type = 'text'; input.autocomplete = 'off'; input.id = 'recall-answer'; label.htmlFor = input.id;
  const check = make('button', 'small-button', 'Compare'); check.type = 'submit';
  const reveal = make('button', 'text-button', 'Show meaning'); reveal.type = 'button';
  const feedback = make('p', 'learning-feedback'); feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
  const rating = make('div', 'learning-rating'); rating.hidden = true;
  const remembered = make('button', 'small-button', 'I recalled it'); remembered.type = 'button';
  const sooner = make('button', 'small-button', 'Review sooner'); sooner.type = 'button';
  const next = make('button', 'primary-button', 'Continue'); next.type = 'button'; next.hidden = true;
  form.append(label, input, check);
  rating.append(remembered, sooner);
  card.append(steps, form, reveal, feedback, rating, next);
  wrapper.append(title, intro, summary, start, status, card);
  root.replaceChildren(wrapper);

  let queue = [];
  let position = 0;
  let current = null;
  let sessionReviewed = 0;
  let hasResponse = false;

  const entries = () => (getEntries() || []).filter(entry => entry && entry.id && entry.gloss && entry.kind !== 'custom');
  const updateSummary = () => {
    const all = entries();
    const due = getDueEntries(all);
    summary.textContent = `${due.length} sample ${due.length === 1 ? 'form is' : 'forms are'} ready to review. Review scheduling stays on this device.`;
  };
  const showCard = () => {
    current = queue[position];
    if (!current) {
      card.hidden = true;
      status.textContent = `Round finished. ${sessionReviewed} review ${sessionReviewed === 1 ? 'choice was' : 'choices were'} made. No answer text or score was saved.`;
      start.textContent = 'Start another round';
      input.value = '';
      start.hidden = false;
      start.focus();
      updateSummary();
      return;
    }
    card.hidden = false;
    steps.textContent = `Step ${position + 1} of ${queue.length}: Try to recall, compare, then choose when to review again.`;
    term.textContent = current.form;
    term.lang = current.lang;
    input.value = '';
    input.disabled = false;
    check.disabled = false;
    reveal.hidden = false;
    feedback.textContent = '';
    rating.hidden = true;
    next.hidden = true;
    hasResponse = false;
    input.focus();
  };
  const showEvidence = (matched) => {
    input.disabled = true;
    check.disabled = true;
    reveal.hidden = true;
    feedback.textContent = matched === null
      ? `Example meaning: ${current.gloss}. This is an illustrative record, not a verified dictionary answer.`
      : matched
        ? 'Your wording matches one example. Choose when you want to see it again.'
        : `Your wording differs from this sample record. Example meaning: ${current.gloss}. This is not a judgment about your ability.`;
    rating.hidden = false;
    hasResponse = true;
    remembered.focus();
  };
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!current) return;
    showEvidence(current.gloss.split(/[,;/]/).some(sense => normalizeStudyText(input.value) && normalizeStudyText(sense) === normalizeStudyText(input.value)));
  });
  reveal.addEventListener('click', () => showEvidence(null));
  const rate = ratingValue => {
    if (!current || !hasResponse) return;
    hasResponse = false;
    const { persisted } = recordReview(current.id, ratingValue);
    updateSummary();
    sessionReviewed += 1;
    rating.hidden = true;
    next.hidden = false;
    feedback.textContent = persisted ? 'Review timing saved locally.' : 'Storage unavailable. Review timing could not be saved.';
    next.focus();
  };
  remembered.addEventListener('click', () => rate('remembered'));
  sooner.addEventListener('click', () => rate('review-sooner'));
  next.addEventListener('click', () => { position += 1; showCard(); });
  start.addEventListener('click', () => {
    const available = entries();
    queue = getDueEntries(available);
    position = 0;
    sessionReviewed = 0;
    if (!queue.length) {
      status.textContent = available.length ? 'No sample entries are due yet. Come back when the next review is due.' : 'No practice entries are available in this language preview.';
      return;
    }
    status.textContent = `A short review in ${getLanguage()}. Compare or reveal each sample gloss.`;
    start.hidden = true;
    showCard();
  });
  let context = '';
  function refresh() {
    const signature = JSON.stringify([getLanguage(), entries().map(item => item.id).sort()]);
    if (signature !== context) {
      context = signature;
      queue = [];
      current = null;
      input.value = feedback.textContent = status.textContent = term.textContent = '';
      card.hidden = true;
      start.hidden = false;
      start.textContent = 'Start practice';
    }
    updateSummary();
  }
  refresh();
  return { refresh, reset() { context = ''; refresh(); } };
}

if (typeof module !== 'undefined') module.exports = {readPreferences, writePreferences, readReviewState, getDueEntries, recordReview, normalizeStudyText, practiceIdentity, samePractice, selectDraftPractice};
