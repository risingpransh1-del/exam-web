export const $ = (id) => document.getElementById(id);

export const show = (id) => {
  ['view-home', 'view-quiz', 'view-result'].forEach(view => $(view).classList.add('hidden'));
  $(id).classList.remove('hidden');
};

export const isVisible = (id) => !$(id).classList.contains('hidden');
