import { $, show } from './dom.js';
import { fetchPaper } from './papers.js';
import { renderPaperList } from './home.js';
import { state } from './state.js';
import {
  durationSeconds,
  paperSnapshot,
  readAttempts,
  removeKey,
  storageKeys,
  writeJson,
} from './storage.js';
import { clearTimerDisplay, pauseActiveAttempt, syncRemainingTime } from './timer.js';
import { renderResult as renderResultView, renderReview } from './views/resultView.js';

function grade() {
  let correct = 0, wrong = 0, skipped = 0, score = 0;
  for (const q of state.questions) {
    const a = state.answers[q.id];
    if (!a) { skipped++; continue; }
    if (a === q.answer) { correct++; score += state.meta.marksPerCorrect ?? 1; }
    else { wrong++; score -= state.meta.negativePerWrong ?? 0; }
  }
  return {
    correct,
    wrong,
    skipped,
    score: Math.round(score * 100) / 100,
    total: state.questions.length * (state.meta.marksPerCorrect ?? 1),
  };
}

export function submitPaper(auto = false) {
  if (state.submitting || !state.currentAttempt) return;
  if (!auto && !confirm(`Submit? ${Object.keys(state.answers).length}/${state.questions.length} answered.`)) return;
  if (state.submitting || !state.currentAttempt) return;
  state.submitting = true;
  syncRemainingTime();
  clearTimerDisplay();

  const keys = storageKeys(state.meta.id);
  const attempts = readAttempts(state.meta.id);
  const existingIndex = attempts.findIndex(a => a.attemptId === state.currentAttempt.attemptId);
  let attempt;
  let persisted = true;

  if (existingIndex >= 0) {
    attempt = attempts[existingIndex];
    state.viewingIndex = existingIndex;
    removeKey(keys.current);
  } else {
    attempt = {
      ...state.currentAttempt,
      version: 2,
      answers: { ...state.answers },
      result: grade(),
      submittedAt: new Date().toISOString(),
      autoSubmitted: auto,
      timeTakenSeconds: Math.max(0, durationSeconds() - state.secondsLeft),
      paper: paperSnapshot(),
    };
    attempts.push(attempt);
    persisted = writeJson(keys.attempts, attempts);
    state.viewingIndex = attempts.length - 1;
    if (persisted) {
      removeKey(keys.current);
      removeKey(keys.legacy);
    } else {
      attempt.persisted = false;
    }
  }

  state.attempts = attempts;
  if (persisted || existingIndex >= 0) state.currentAttempt = null;
  renderResult(attempt);
  show('view-result');
  state.submitting = false;
}

export async function viewPaperResult(meta) {
  let paper;
  try {
    paper = await fetchPaper(meta);
  } catch {
    alert('Could not load this question paper. Please try again.');
    return;
  }

  pauseActiveAttempt();
  const attempts = readAttempts(paper.id);
  if (!attempts.length) {
    alert('No saved result exists for this paper yet.');
    renderPaperList();
    return;
  }
  state.meta = paper;
  state.catalogMeta = { ...meta, file: meta.file || `data/${meta.id || paper.id}.json` };
  state.questions = paper.questions;
  state.attempts = attempts;
  state.viewingIndex = attempts.length - 1;
  state.currentAttempt = null;
  renderResult(attempts[state.viewingIndex]);
  show('view-result');
}

function selectAttempt(index) {
  if (!Number.isInteger(index) || !state.attempts[index]) return;
  state.viewingIndex = index;
  renderResult(state.attempts[index]);
}

export function renderResult(attempt) {
  renderResultView(attempt, selectAttempt);
}

export { renderReview };
