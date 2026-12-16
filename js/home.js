import { $, show } from './dom.js';
import { updateSaveStatus } from './feedback.js';
import { fetchCatalog } from './papers.js';
import { persistedPaperData } from './storage.js';
import { CATEGORIES, state } from './state.js';
import { pauseActiveAttempt } from './timer.js';
import { formatClock, formatScore } from './utils.js';

const paperCats = (p) => p.categories || (p.category ? [p.category] : []);
let actions = {};

export function initHome(nextActions) {
  actions = nextActions;
}

function resetRuntimeForHome() {
  pauseActiveAttempt();
  state.currentAttempt = null;
  state.viewingIndex = 0;
  state.submitting = false;
  updateSaveStatus();
}

export async function loadHome() {
  resetRuntimeForHome();
  show('view-home');
  const list = $('paper-list');
  list.innerHTML = '<p class="muted">Loading…</p>';
  try {
    state.papers = await fetchCatalog();
    renderTabs();
    renderPaperList();
  } catch {
    list.innerHTML = `<div class="err">Could not load <code>data/papers.json</code>.<br>
      Serve this folder over HTTP, e.g. <code>python3 -m http.server 8000</code>, then open
      <code>http://localhost:8000</code>. (fetch() of local JSON is blocked on file://)</div>`;
  }
}

function renderTabs() {
  const box = $('cat-tabs');
  box.innerHTML = '';
  for (const c of CATEGORIES) {
    const count = c.id === 'all' ? state.papers.length
      : state.papers.filter(p => paperCats(p).includes(c.id)).length;
    const b = document.createElement('button');
    b.className = 'tab' + (state.cat === c.id ? ' active' : '');
    b.innerHTML = `${c.label}<span class="cnt">${count}</span>`;
    b.onclick = () => { state.cat = c.id; renderTabs(); renderPaperList(); };
    box.appendChild(b);
  }
}

function addCardButton(parent, label, className, handler) {
  const b = document.createElement('button');
  b.className = `btn ${className}`;
  b.textContent = label;
  b.onclick = handler;
  parent.appendChild(b);
}

export function renderPaperList() {
  const list = $('paper-list');
  list.innerHTML = '';
  const papers = state.cat === 'all'
    ? state.papers
    : state.papers.filter(p => paperCats(p).includes(state.cat));
  if (!papers.length) {
    list.innerHTML = '<p class="muted">No papers in this category yet.</p>';
    return;
  }
  for (const p of papers) {
    const { current, attempts } = persistedPaperData(p.id);
    const latest = attempts.length ? attempts[attempts.length - 1] : null;
    const best = attempts.reduce((max, a) => Math.max(max, Number(a.result?.score) || 0), -Infinity);

    const card = document.createElement('div');
    card.className = 'paper-card';

    const info = document.createElement('div');
    info.className = 'paper-info';
    const title = document.createElement('h3');
    title.textContent = p.title;
    const meta = document.createElement('div');
    meta.className = 'meta';
    for (const text of [p.subject, `${p.questions} questions`, `+${p.marksPerCorrect} / −${p.negativePerWrong}`, `${p.durationMinutes} min`]) {
      const span = document.createElement('span');
      span.textContent = text;
      meta.appendChild(span);
    }
    info.append(title, meta);

    const status = document.createElement('div');
    status.className = 'saved-summary';
    if (current) {
      const answered = Object.keys(current.answers || {}).length;
      const left = Number.isFinite(Number(current.secondsLeft)) ? ` · ${formatClock(current.secondsLeft)} left` : '';
      status.textContent = `In progress · ${answered}/${p.questions} answered${left}`;
    }
    if (latest) {
      const lastText = `Last ${formatScore(latest.result.score)}/${formatScore(latest.result.total)}`;
      const bestText = `Best ${formatScore(best)}/${formatScore(latest.result.total)}`;
      const suffix = `${attempts.length} attempt${attempts.length === 1 ? '' : 's'}`;
      status.textContent += `${status.textContent ? ' · ' : ''}${lastText} · ${bestText} · ${suffix}`;
    }
    if (status.textContent) info.appendChild(status);

    const buttons = document.createElement('div');
    buttons.className = 'paper-actions';
    if (current) {
      addCardButton(buttons, 'Resume', 'btn-primary', () => actions.resume(p));
      if (latest) addCardButton(buttons, 'View Result', '', () => actions.viewResult(p));
      addCardButton(buttons, 'Restart', '', () => actions.restart(p));
      addCardButton(buttons, 'Reset all', 'btn-danger', () => actions.reset(p));
    } else if (latest) {
      addCardButton(buttons, 'View Result', 'btn-primary', () => actions.viewResult(p));
      addCardButton(buttons, 'Retake', '', () => actions.retake(p));
      addCardButton(buttons, 'Reset all', 'btn-danger', () => actions.reset(p));
    } else {
      addCardButton(buttons, 'Start', 'btn-primary', () => actions.resume(p));
    }

    card.append(info, buttons);
    list.appendChild(card);
  }
}
