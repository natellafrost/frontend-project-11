import { subscribe, snapshot } from 'valtio/vanilla';

const initView = (state) => {
  const form = document.querySelector('#rss-form');
  const input = document.querySelector('#rss-url');
  const submit = document.querySelector('#rss-submit');
  const errorEl = document.querySelector('#rss-error');

  const render = () => {
    const snap = snapshot(state);

    // ошибка
    if (snap.error) {
      errorEl.textContent = snap.error;
      errorEl.classList.remove('hidden');
    } else {
      errorEl.classList.add('hidden');
      errorEl.textContent = '';
    }

    // подсветка рамки
    if (snap.error) {
      input.classList.add('border-red-500');
      input.classList.remove('border-gray-300');
    } else {
      input.classList.remove('border-red-500');
      input.classList.add('border-gray-300');
    }

    // блокировка кнопки
    submit.disabled = snap.validating;

    // фокус после успешного добавления
    if (snap.focus) {
      input.focus();
      state.focus = false;
    }
  };

  subscribe(state, render);
  render(); // первичная отрисовка

  return { form, input };
};

export default initView;