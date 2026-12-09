import { subscribe, snapshot } from 'valtio/vanilla';
import i18next from './i18n.js';

const initView = (state) => {
  const form = document.querySelector('#rss-form');
  const input = document.querySelector('#rss-url');
  const submit = document.querySelector('#rss-submit');
  const errorEl = document.querySelector('#rss-error');
  const label = document.querySelector('label[for="rss-url"]');

  const render = () => {
    const snap = snapshot(state);

    // тексты интерфейса
    label.textContent = i18next.t('form.label');
    input.placeholder = i18next.t('form.placeholder');
    submit.textContent = i18next.t('form.submit');

    // ошибка
    if (snap.error) {
      errorEl.textContent = snap.error;
      errorEl.classList.remove('hidden');
    } else {
      errorEl.classList.add('hidden');
      errorEl.textContent = '';
    }

    // подсветка
    if (snap.error) {
      input.classList.add('border-red-500');
      input.classList.remove('border-gray-300');
    } else {
      input.classList.remove('border-red-500');
      input.classList.add('border-gray-300');
    }

    // блокировка
    submit.disabled = snap.validating;

    // фокус
    if (snap.focus) {
      input.focus();
      state.focus = false;
    }
  };

  subscribe(state, render);
  render();

  return { form, input };
};

export default initView;
