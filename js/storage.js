import { state } from './state.js';
import { clearStorageError, markStorageError, updateSaveStatus } from './feedback.js';
import { clamp, nowIso, uid } from './utils.js';

export const STORAGE_VERSION = 2;

export const storageKeys = (id) => ({
  current: `uptgt:v2:${id}:current`,
  attempts: `uptgt:v2:${id}:attempts`,
  legacy: `uptgt:${id}`,
});

export function readJson(key) {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    markStorageError();
    return null;
  }
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    clearStorageError();
    return true;
  } catch {
    markStorageError();
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
    clearStorageError();
    return true;
  } catch {
    markStorageError();
    return false;
  }
}

export function durationSeconds(paper = state.meta) {
  return Math.max(0, Math.round((paper?.durationMinutes || 30) * 60));
}

export function paperSnapshot(paper = state.meta) {
  return {
    questionsCount: state.questions.length || paper?.questions?.length || 0,
    marksPerCorrect: paper?.marksPerCorrect ?? 1,
    negativePerWrong: paper?.negativePerWrong ?? 0,
    durationMinutes: paper?.durationMinutes ?? 30,
  };
}

export function sanitizeAnswers(rawAnswers, questions = state.questions) {
  const clean = {};
  if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) return clean;
  for (const q of questions || []) {
    const selected = rawAnswers[q.id] ?? rawAnswers[String(q.id)];
    if (typeof selected === 'string' && q.options && Object.prototype.hasOwnProperty.call(q.options, selected)) {
      clean[q.id] = selected;
    }
  }
  return clean;
}

export function normalizeCurrentAttempt(record, paper = state.meta) {
  if (!record || typeof record !== 'object' || !paper?.questions) return null;
  const totalSeconds = durationSeconds(paper);
  const parsedSeconds = Number(record.secondsLeft);
  const secondsLeft = Number.isFinite(parsedSeconds)
    ? clamp(Math.ceil(parsedSeconds), 0, totalSeconds)
    : totalSeconds;
  const maxIdx = Math.max(0, paper.questions.length - 1);
  const parsedIdx = Number(record.idx);
  return {
    version: STORAGE_VERSION,
    attemptId: typeof record.attemptId === 'string' && record.attemptId ? record.attemptId : uid(),
    startedAt: typeof record.startedAt === 'string' ? record.startedAt : nowIso(),
    updatedAt: nowIso(),
    answers: sanitizeAnswers(record.answers, paper.questions),
    idx: Number.isFinite(parsedIdx) ? clamp(Math.floor(parsedIdx), 0, maxIdx) : 0,
    secondsLeft,
    paper: paperSnapshot(paper),
  };
}

export function readCurrentRecord(paperId) {
  const keys = storageKeys(paperId);
  const current = readJson(keys.current);
  if (current && typeof current === 'object' && current.answers && typeof current.answers === 'object') {
    return current;
  }
  const legacy = readJson(keys.legacy);
  if (legacy && typeof legacy === 'object' && legacy.answers && typeof legacy.answers === 'object') {
    return { ...legacy, attemptId: legacy.attemptId || `legacy-${paperId}` };
  }
  return null;
}

function isSubmittedAttempt(attempt) {
  return attempt && typeof attempt === 'object'
    && attempt.answers && typeof attempt.answers === 'object'
    && attempt.result && typeof attempt.result === 'object'
    && Number.isFinite(Number(attempt.result.score));
}

export function readAttempts(paperId) {
  const attempts = readJson(storageKeys(paperId).attempts);
  return Array.isArray(attempts) ? attempts.filter(isSubmittedAttempt) : [];
}

export function persistedPaperData(paperId) {
  const attempts = readAttempts(paperId);
  let current = readCurrentRecord(paperId);
  if (current?.attemptId && attempts.some(a => a.attemptId === current.attemptId)) {
    removeKey(storageKeys(paperId).current);
    current = null;
  }
  return { current, attempts };
}

export function writeCurrentAttempt(attempt = state.currentAttempt) {
  if (!attempt || !state.meta) return false;
  attempt.version = STORAGE_VERSION;
  attempt.updatedAt = nowIso();
  attempt.answers = { ...state.answers };
  attempt.idx = state.idx;
  attempt.secondsLeft = state.secondsLeft;
  attempt.paper = paperSnapshot();
  const ok = writeJson(storageKeys(state.meta.id).current, attempt);
  if (ok) {
    state.lastSavedAt = Date.now();
    removeKey(storageKeys(state.meta.id).legacy);
  }
  updateSaveStatus();
  return ok;
}
