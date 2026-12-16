import { isVisible } from './dom.js';
import { loadHome, renderPaperList } from './home.js';
import { startPaper } from './quiz.js';
import { persistedPaperData, readCurrentRecord, removeKey, storageKeys } from './storage.js';
import { state } from './state.js';
import { clearTimerDisplay } from './timer.js';

export function restartCurrentAttempt(meta) {
  if (!confirm('Discard this unfinished attempt? Your submitted scores and history will remain.')) return;
  const keys = storageKeys(meta.id);
  removeKey(keys.current);
  removeKey(keys.legacy);
  startPaper(meta, true);
}

export function retakePaper(meta) {
  const current = readCurrentRecord(meta.id);
  if (current) {
    if (!confirm('An unfinished attempt exists for this paper. Retaking will discard it. Continue?')) return;
    const keys = storageKeys(meta.id);
    removeKey(keys.current);
    removeKey(keys.legacy);
  }
  startPaper(meta, true);
}

export function resetPaperData(meta) {
  const { current, attempts } = persistedPaperData(meta.id);
  const parts = [];
  if (current) parts.push('the unfinished attempt');
  if (attempts.length) parts.push(`${attempts.length} saved result${attempts.length === 1 ? '' : 's'}`);
  const detail = parts.length ? ` This will erase ${parts.join(' and ')}.` : '';
  if (!confirm(`Reset all saved data for "${meta.title}"?${detail}`)) return;

  const keys = storageKeys(meta.id);
  const ok = [removeKey(keys.current), removeKey(keys.attempts), removeKey(keys.legacy)].every(Boolean);
  if (!ok) alert('Could not clear all saved data. Check your browser storage settings.');
  if (state.meta?.id === meta.id && (isVisible('view-quiz') || isVisible('view-result'))) {
    state.currentAttempt = null;
    clearTimerDisplay();
    loadHome();
  } else {
    renderPaperList();
  }
}
