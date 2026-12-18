import { retakePaper, resetPaperData, restartCurrentAttempt } from './actions.js';
import { $ } from './dom.js';
import { initHome, loadHome } from './home.js';
import { clearCurrentAnswer, goNext, goPrev, saveProgress, startPaper } from './quiz.js';
import { renderReview, submitPaper, viewPaperResult } from './result.js';
import { state } from './state.js';
import { handleStorageChange } from './sync.js';
import { initTimer } from './timer.js';

initTimer(() => submitPaper(true));
initHome({
  resume: startPaper,
  viewResult: viewPaperResult,
  restart: restartCurrentAttempt,
  retake: retakePaper,
  reset: resetPaperData,
});

$('btn-prev').onclick = goPrev;
$('btn-next').onclick = goNext;
$('btn-skip').onclick = goNext;
$('btn-clear').onclick = clearCurrentAnswer;
$('btn-submit').onclick = () => submitPaper();
$('btn-retry').onclick = () => state.catalogMeta && retakePaper(state.catalogMeta);
$('btn-reset-result').onclick = () => state.catalogMeta && resetPaperData(state.catalogMeta);
$('btn-home').onclick = loadHome;
$('brand').onclick = loadHome;
$('btn-back').onclick = loadHome;

document.addEventListener('keydown', (e) => {
  if ($('view-quiz').classList.contains('hidden')) return;
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goPrev(); }
  else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goNext(); }
});

document.querySelectorAll('.filter').forEach(b => b.onclick = () => {
  document.querySelectorAll('.filter').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  state.filter = b.dataset.f;
  renderReview();
});

window.addEventListener('pagehide', () => { if (state.currentAttempt) saveProgress(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.currentAttempt) saveProgress();
});
window.addEventListener('storage', handleStorageChange);

loadHome();
