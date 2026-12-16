import { $ } from './dom.js';
import { state } from './state.js';
import { writeCurrentAttempt } from './storage.js';
import { formatClock } from './utils.js';

let onTimeout = () => {};

export function initTimer(handler) {
  onTimeout = handler;
}

export function syncRemainingTime() {
  if (!state.timerDeadline) return;
  state.secondsLeft = Math.max(0, Math.ceil((state.timerDeadline - Date.now()) / 1000));
}

export function clearTimerDisplay() {
  clearInterval(state.timerId);
  state.timerId = null;
  state.timerDeadline = 0;
  $('timer').classList.add('hidden');
}

export function startTimer() {
  clearInterval(state.timerId);
  state.timerDeadline = Date.now() + state.secondsLeft * 1000;
  state.lastTimerSaveAt = Date.now();
  const el = $('timer');
  el.classList.remove('hidden');
  const tick = () => {
    syncRemainingTime();
    el.textContent = `⏱ ${formatClock(state.secondsLeft)}`;
    if (state.secondsLeft <= 0) {
      clearInterval(state.timerId);
      state.timerId = null;
      onTimeout();
      return;
    }
    if (Date.now() - state.lastTimerSaveAt >= 5000) {
      state.lastTimerSaveAt = Date.now();
      writeCurrentAttempt();
    }
  };
  tick();
  if (state.secondsLeft > 0) state.timerId = setInterval(tick, 1000);
}

export function pauseActiveAttempt() {
  if (state.currentAttempt) {
    syncRemainingTime();
    writeCurrentAttempt();
  }
  clearTimerDisplay();
}
