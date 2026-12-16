/* UP TGT Practice — JSON-backed quiz engine.
   Backend = static JSON files in ./data (papers.json index + one file per paper). */

const $ = (id) => document.getElementById(id);
const show = (id) => { ['view-home','view-quiz','view-result'].forEach(v => $(v).classList.add('hidden')); $(id).classList.remove('hidden'); };

const CATEGORIES = [
  { id: 'all', label: 'All Papers' },
  { id: 'gs', label: 'GS' },
  { id: 'computer', label: 'Computer' },
  { id: 'maths', label: 'Maths' },
  { id: 'pgt', label: 'PGT' },
  { id: 'old-tgt', label: 'Old TGT' },
  { id: 'upcoming-tgt', label: 'Upcoming TGT' },
];

const state = {
  meta: null, questions: [], answers: {}, idx: 0,
  timerId: null, secondsLeft: 0, results: null, filter: 'all',
  papers: [], cat: 'all',
};

const paperCats = (p) => p.categories || (p.category ? [p.category] : []);

const lsKey = () => `uptgt:${state.meta.id}`;

/* ---------- Home ---------- */
async function loadHome() {
  show('view-home');
  const list = $('paper-list');
  list.innerHTML = '<p class="muted">Loading…</p>';
  try {
    const res = await fetch('data/papers.json');
    const data = await res.json();
    state.papers = data.papers || [];
    renderTabs();
    renderPaperList();
  } catch (e) {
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

function renderPaperList() {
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
      const saved = localStorage.getItem(`uptgt:${p.id}`);
      const card = document.createElement('div');
      card.className = 'paper-card';
      card.innerHTML = `
        <div>
          <h3>${p.title}</h3>
          <div class="meta">
            <span>${p.subject}</span>
            <span>${p.questions} questions</span>
            <span>+${p.marksPerCorrect} / −${p.negativePerWrong}</span>
            <span>${p.durationMinutes} min</span>
            ${saved ? '<span style="color:var(--amber)">progress saved</span>' : ''}
          </div>
        </div>
        <button class="btn btn-primary">Start</button>`;
      card.querySelector('button').onclick = () => startPaper(p);
      list.appendChild(card);
  }
}

/* ---------- Quiz ---------- */
async function startPaper(meta) {
  const res = await fetch(meta.file);
  const paper = await res.json();
  state.meta = paper;
  state.questions = paper.questions;
  state.answers = {};
  state.idx = 0;
  const saved = localStorage.getItem(lsKey());
  if (saved) {
    try { const s = JSON.parse(saved); state.answers = s.answers || {}; state.idx = s.idx || 0; } catch {}
  }
  $('quiz-title').textContent = paper.title;
  state.secondsLeft = (paper.durationMinutes || 30) * 60;
  startTimer();
  renderQuestion();
  show('view-quiz');
}

function startTimer() {
  clearInterval(state.timerId);
  const el = $('timer');
  el.classList.remove('hidden');
  const tick = () => {
    const m = Math.floor(state.secondsLeft / 60), s = state.secondsLeft % 60;
    el.textContent = `⏱ ${m}:${String(s).padStart(2,'0')}`;
    if (state.secondsLeft <= 0) { clearInterval(state.timerId); submitPaper(true); return; }
    state.secondsLeft--;
  };
  tick();
  state.timerId = setInterval(tick, 1000);
}

function saveProgress() {
  localStorage.setItem(lsKey(), JSON.stringify({ answers: state.answers, idx: state.idx }));
}

function renderQuestion() {
  const q = state.questions[state.idx];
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
    b.onclick = () => {
      state.answers[q.id] = key;
      saveProgress();
      renderQuestion();
    };
    box.appendChild(b);
  }
  $('btn-prev').disabled = state.idx === 0;
  $('btn-next').disabled = state.idx === state.questions.length - 1;
  $('btn-skip').disabled = state.idx === state.questions.length - 1;
  renderPalette();
}

function renderPalette() {
  const grid = $('palette-grid');
  grid.innerHTML = '';
  state.questions.forEach((q, i) => {
    const b = document.createElement('button');
    b.className = 'pal' + (state.answers[q.id] ? ' answered' : '') + (i === state.idx ? ' current' : '');
    b.textContent = i + 1;
    b.onclick = () => { state.idx = i; saveProgress(); renderQuestion(); };
    grid.appendChild(b);
  });
}

/* ---------- Result ---------- */
function grade() {
  let correct = 0, wrong = 0, skipped = 0, score = 0;
  for (const q of state.questions) {
    const a = state.answers[q.id];
    if (!a) { skipped++; continue; }
    if (a === q.answer) { correct++; score += state.meta.marksPerCorrect ?? 1; }
    else { wrong++; score -= state.meta.negativePerWrong ?? 0; }
  }
  return { correct, wrong, skipped, score, total: state.questions.length * (state.meta.marksPerCorrect ?? 1) };
}

function submitPaper(auto = false) {
  if (!auto && !confirm(`Submit? ${Object.keys(state.answers).length}/${state.questions.length} answered.`)) return;
  clearInterval(state.timerId);
  $('timer').classList.add('hidden');
  state.results = grade();
  localStorage.removeItem(lsKey());
  renderResult();
  show('view-result');
}

function renderResult() {
  const r = state.results;
  $('result-title').textContent = state.meta.title + ' — Result';
  $('score-cards').innerHTML = `
    <div class="score-card score"><div class="v">${r.score} / ${r.total}</div><div class="l">Score</div></div>
    <div class="score-card good"><div class="v">${r.correct}</div><div class="l">Correct</div></div>
    <div class="score-card bad"><div class="v">${r.wrong}</div><div class="l">Wrong</div></div>
    <div class="score-card skip"><div class="v">${r.skipped}</div><div class="l">Skipped</div></div>`;
  renderReview();
}

function verdictOf(q) {
  const a = state.answers[q.id];
  if (!a) return 'skipped';
  return a === q.answer ? 'correct' : 'wrong';
}

function renderReview() {
  const list = $('review-list');
  list.innerHTML = '';
  state.questions.forEach((q, i) => {
    const v = verdictOf(q);
    if (state.filter !== 'all' && v !== state.filter) return;
    const card = document.createElement('div');
    card.className = 'review';
    const opts = Object.entries(q.options).map(([key, text]) => {
      const cls = key === q.answer ? 'correct' : (state.answers[q.id] === key ? 'wrong' : '');
      return `<div class="opt ${cls}"><span class="key">${key}</span><span>${text}</span></div>`;
    }).join('');
    const vText = v === 'correct' ? `✓ Correct` : v === 'wrong' ? `✗ Your answer: ${state.answers[q.id]}` : '— Skipped';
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

/* ---------- Events ---------- */
const goPrev = () => { if (state.idx > 0) { state.idx--; saveProgress(); renderQuestion(); } };
const goNext = () => { if (state.idx < state.questions.length - 1) { state.idx++; saveProgress(); renderQuestion(); } };
$('btn-prev').onclick = goPrev;
$('btn-next').onclick = goNext;
$('btn-skip').onclick = goNext;
document.addEventListener('keydown', (e) => {
  if ($('view-quiz').classList.contains('hidden')) return;
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goPrev(); }
  else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goNext(); }
});
$('btn-clear').onclick = () => { delete state.answers[state.questions[state.idx].id]; saveProgress(); renderQuestion(); };
$('btn-submit').onclick = () => submitPaper();
$('btn-retry').onclick = () => startPaper({ file: `data/${state.meta.id}.json`, ...state.meta });
$('btn-home').onclick = loadHome;
$('brand').onclick = loadHome;
document.querySelectorAll('.filter').forEach(b => b.onclick = () => {
  document.querySelectorAll('.filter').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  state.filter = b.dataset.f;
  renderReview();
});

loadHome();
