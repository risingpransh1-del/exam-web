import { isVisible, show } from './dom.js';
import { loadHome } from './home.js';
import { renderCurrentQuestion } from './quiz.js';
import { renderResult } from './result.js';
import { normalizeCurrentAttempt, readAttempts, readJson, storageKeys } from './storage.js';
import { state } from './state.js';
import { clearTimerDisplay, startTimer } from './timer.js';

function adoptExternalCurrent(record) {
  if (!record || !state.currentAttempt) return;
  const incomingTime = Date.parse(record.updatedAt || '') || 0;
  const currentTime = Date.parse(state.currentAttempt.updatedAt || '') || 0;
  if (incomingTime <= currentTime) return;
  const normalized = normalizeCurrentAttempt(record);
  if (!normalized) return;
  state.currentAttempt = normalized;
  state.answers = { ...normalized.answers };
  state.idx = normalized.idx;
  state.secondsLeft = normalized.secondsLeft;
  startTimer();
  renderCurrentQuestion();
}

export function handleStorageChange(e) {
  if (!state.meta) return;
  const keys = storageKeys(state.meta.id);
  if (e.key === keys.attempts) {
    const attempts = readAttempts(state.meta.id);
    const submitted = state.currentAttempt
      ? attempts.findIndex(a => a.attemptId === state.currentAttempt.attemptId)
      : -1;
    state.attempts = attempts;
    if (isVisible('view-quiz') && submitted >= 0) {
      state.currentAttempt = null;
      state.viewingIndex = submitted;
      clearTimerDisplay();
      renderResult(attempts[submitted]);
      show('view-result');
    } else if (isVisible('view-result')) {
      if (!attempts.length) {
        alert('This paper was reset in another tab.');
        loadHome();
      } else if (!attempts[state.viewingIndex]) {
        state.viewingIndex = attempts.length - 1;
        renderResult(attempts[state.viewingIndex]);
      }
    }
  } else if (e.key === keys.current && isVisible('view-quiz')) {
    if (e.newValue === null) {
      const latestAttempts = readAttempts(state.meta.id);
      state.attempts = latestAttempts;
      if (state.currentAttempt && !latestAttempts.some(a => a.attemptId === state.currentAttempt.attemptId)) {
        alert('This paper was reset in another tab.');
        state.currentAttempt = null;
        clearTimerDisplay();
        loadHome();
      }
    } else {
      adoptExternalCurrent(readJson(keys.current));
    }
  }
}
