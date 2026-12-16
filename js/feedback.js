import { $ } from './dom.js';
import { state } from './state.js';

export function markStorageError() {
  state.storageError = true;
  const el = $('storage-warning');
  if (el) {
    el.textContent = 'Browser storage is unavailable or full. This session will keep working, but progress and results may not persist.';
    el.classList.remove('hidden');
  }
  updateSaveStatus();
}

export function clearStorageError() {
  if (!state.storageError) return;
  state.storageError = false;
  const el = $('storage-warning');
  if (el) el.classList.add('hidden');
  updateSaveStatus();
}

export function updateSaveStatus() {
  const el = $('save-status');
  if (!el) return;
  el.classList.toggle('warn', state.storageError);
  if (state.storageError) {
    el.textContent = 'Storage unavailable — progress may not persist';
  } else if (state.currentAttempt && state.lastSavedAt) {
    el.textContent = `Progress saved · ${new Date(state.lastSavedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  } else {
    el.textContent = '';
  }
}
