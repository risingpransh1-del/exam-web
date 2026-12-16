import { $ } from '../dom.js';
import { state } from '../state.js';
import { sanitizeAnswers } from '../storage.js';
import { formatDateTime, formatDuration, formatScore } from '../utils.js';

function renderAttemptPicker(onSelectAttempt) {
  const select = $('attempt-select');
  select.innerHTML = '';
  state.attempts.map((attempt, i) => ({ attempt, i })).reverse().forEach(({ attempt, i }) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = `Attempt ${i + 1} · ${formatDateTime(attempt.submittedAt)} · ${formatScore(attempt.result.score)}/${formatScore(attempt.result.total)}`;
    select.appendChild(opt);
  });
  select.value = String(state.viewingIndex);
  select.onchange = () => onSelectAttempt(Number(select.value));
}

export function renderResult(attempt, onSelectAttempt) {
  if (!attempt) return;
  state.filter = 'all';
  document.querySelectorAll('.filter').forEach(x => x.classList.toggle('active', x.dataset.f === 'all'));
  const r = attempt.result;
  const answers = sanitizeAnswers(attempt.answers, state.questions);
  state.answers = answers;
  state.results = r;
  $('result-title').textContent = state.meta.title + ' — Result';
  renderAttemptPicker(onSelectAttempt);
  $('result-meta').textContent = [
    formatDateTime(attempt.submittedAt),
    attempt.autoSubmitted ? 'Auto-submitted' : 'Submitted manually',
    `Time taken ${formatDuration(attempt.timeTakenSeconds)}`,
    attempt.persisted === false ? 'Not saved — browser storage unavailable' : '',
  ].filter(Boolean).join(' · ');
  $('score-cards').innerHTML = `
    <div class="score-card score"><div class="v">${formatScore(r.score)} / ${formatScore(r.total)}</div><div class="l">Score</div></div>
    <div class="score-card good"><div class="v">${r.correct}</div><div class="l">Correct</div></div>
    <div class="score-card bad"><div class="v">${r.wrong}</div><div class="l">Wrong</div></div>
    <div class="score-card skip"><div class="v">${r.skipped}</div><div class="l">Skipped</div></div>`;
  renderReview(answers);
}

function verdictOf(q, answers = state.answers) {
  const a = answers[q.id];
  if (!a) return 'skipped';
  return a === q.answer ? 'correct' : 'wrong';
}

export function renderReview(answers = state.answers) {
  const list = $('review-list');
  list.innerHTML = '';
  state.questions.forEach((q, i) => {
    const v = verdictOf(q, answers);
    if (state.filter !== 'all' && v !== state.filter) return;
    const card = document.createElement('div');
    card.className = 'review';
    const opts = Object.entries(q.options).map(([key, text]) => {
      const cls = key === q.answer ? 'correct' : (answers[q.id] === key ? 'wrong' : '');
      return `<div class="opt ${cls}"><span class="key">${key}</span><span>${text}</span></div>`;
    }).join('');
    const vText = v === 'correct' ? `✓ Correct` : v === 'wrong' ? `✗ Your answer: ${answers[q.id]}` : '— Skipped';
    card.innerHTML = `
      <div class="qmeta">Q${i + 1} · ${q.section || ''}</div>
      <div class="verdict ${v === 'correct' ? 'good' : v === 'wrong' ? 'bad' : 'skip'}">${vText} · Answer: ${q.answer}</div>
      <div class="qtext">${q.en}</div>
      <div class="qtext-hi">${q.hi || ''}</div>
      ${opts}
      ${q.explanation ? `<div class="expl">${q.explanation}</div>` : ''}`;
    list.appendChild(card);
  });
}
