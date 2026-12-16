import { $ } from '../dom.js';
import { updateSaveStatus } from '../feedback.js';
import { state } from '../state.js';

export function renderQuestion(handlers) {
  const q = state.questions[state.idx];
  if (!q) return;
  $('q-section').textContent = `Q${state.idx + 1} · ${q.section || state.meta.subject || ''}`;
  $('q-text').innerHTML = q.en;
  $('q-text-hi').innerHTML = q.hi || '';
  $('quiz-progress').textContent = `Question ${state.idx + 1} of ${state.questions.length} · ${Object.keys(state.answers).length} answered`;

  const box = $('q-options');
  box.innerHTML = '';
  for (const [key, text] of Object.entries(q.options)) {
    const b = document.createElement('button');
    b.className = 'opt' + (state.answers[q.id] === key ? ' selected' : '');
    b.innerHTML = `<span class="key">${key}</span><span>${text}</span>`;
    b.onclick = () => handlers.selectAnswer(q.id, key);
    box.appendChild(b);
  }
  $('btn-prev').disabled = state.idx === 0;
  $('btn-next').disabled = state.idx === state.questions.length - 1;
  $('btn-skip').disabled = state.idx === state.questions.length - 1;
  renderPalette(handlers.jumpTo);
  updateSaveStatus();
}

export function renderPalette(onJump) {
  const grid = $('palette-grid');
  grid.innerHTML = '';
  state.questions.forEach((q, i) => {
    const b = document.createElement('button');
    b.className = 'pal' + (state.answers[q.id] ? ' answered' : '') + (i === state.idx ? ' current' : '');
    b.textContent = i + 1;
    b.onclick = () => onJump(i);
    grid.appendChild(b);
  });
}
