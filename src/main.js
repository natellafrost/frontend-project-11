import './style.css';
import { proxy } from 'valtio/vanilla';
import initView from './view.js';
import createSchema from './validator.js';

const state = proxy({
  feeds: [],
  error: null,
  validating: false,
  focus: false,
});

const { form, input } = initView(state);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const url = input.value.trim();

  state.error = null;
  state.validating = true;

  const schema = createSchema(state.feeds);

  schema
    .validate(url)
    .then(() => {
      // Валидация прошла — добавляем фид (на этом шаге просто в массив)
      state.feeds.push(url);
      input.value = '';
      state.focus = true;
    })
    .catch((err) => {
      state.error = err.message;
    })
    .finally(() => {
      state.validating = false;
    });
});