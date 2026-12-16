import { $, show } from './dom.js';
import { fetchPaper } from './papers.js';
import { state } from './state.js';
import {
  durationSeconds,
  normalizeCurrentAttempt,
  readAttempts,
  readCurrentRecord,
  removeKey,
  storageKeys,
  writeCurrentAttempt,
} from './storage.js';
import { pauseActiveAttempt, startTimer } from './timer.js';
import { renderQuestion as renderQuizQuestion } from './views/quizView.js';

export async function startPaper(meta, fresh = false) {
  let paper;
  try {
    paper = await fetchPaper(meta);
  } catch {
    alert('Could not load this question paper. Please try again.');
    return;
  }

  pauseActiveAttempt();
  state.meta = paper;
  state.catalogMeta = { ...meta, file: meta.file || `data/${meta.id || paper.id}.json` };
  state.questions = paper.questions;
  state.attempts = readAttempts(paper.id);

  const stored = fresh ? null : readCurrentRecord(paper.id);
  let current = stored ? normalizeCurrentAttempt(stored, paper) : null;
  if (current && state.attempts.some(a => a.attemptId === current.attemptId)) {
    removeKey(storageKeys(paper.id).current);
    current = null;
  }
  if (!current) {
    current = normalizeCurrentAttempt({ answers: {}, idx: 0, secondsLeft: durationSeconds(paper) }, paper);
  }

  state.currentAttempt = current;
  state.answers = { ...current.answers };
  state.idx = current.idx;
  state.secondsLeft = current.secondsLeft;
  state.submitting = false;
  state.lastSavedAt = 0;
  $('quiz-title').textContent = paper.title;
  writeCurrentAttempt();
  startTimer();
  renderCurrentQuestion();
  show('view-quiz');
}

export function saveProgress() {
  writeCurrentAttempt();
}

export function renderCurrentQuestion() {
  renderQuizQuestion({ selectAnswer, jumpTo });
}

function selectAnswer(questionId, option) {
  state.answers[questionId] = option;
  saveProgress();
  renderCurrentQuestion();
}

function jumpTo(index) {
  state.idx = index;
  saveProgress();
  renderCurrentQuestion();
}

export const goPrev = () => {
  if (state.idx > 0) jumpTo(state.idx - 1);
};

export const goNext = () => {
  if (state.idx < state.questions.length - 1) jumpTo(state.idx + 1);
};

export function clearCurrentAnswer() {
  const q = state.questions[state.idx];
  if (!q) return;
  delete state.answers[q.id];
  saveProgress();
  renderCurrentQuestion();
}
