import { mountPreferences, mountReviewWidget } from './learning-support.mjs';

mountPreferences(document);
const panel = document.querySelector('#learning-panel');
const toggle = document.querySelector('#learning-toggle');
if (panel && toggle) {
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) panel.querySelector('button')?.focus();
  });
}
const widget = mountReviewWidget(
  document.querySelector('#web-learning-widget'),
  () => window.openWWStudyData?.() ?? [],
  () => 'Latin · illustrative prototype'
);
window.addEventListener('compositionchange', widget.refresh);
