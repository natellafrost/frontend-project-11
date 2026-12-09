import './i18n.js';
import './style.css';
import { proxy } from 'valtio/vanilla';
import axios from 'axios';
import initView from './view.js';
import createSchema from './validator.js';
import parseRss from './parser.js';

const PROXY = 'https://allorigins.hexlet.app/get?disableCache=true&url=';

const state = proxy({
  feeds: [],
  posts: [],
  error: null,
  validating: false,
  loading: false,
  focus: false,
});

const { form, input } = initView(state);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const url = input.value.trim();

  state.error = null;
  state.validating = true;

  const schema = createSchema(state.feeds.map((f) => f.url));

  schema
    .validate(url)
    .then(() => {
      state.loading = true;
      return axios.get(`${PROXY}${encodeURIComponent(url)}`, {
        timeout: 10000,
      });
    })
    .then((response) => {
      const { feed, posts } = parseRss(response.data.contents);
      const feedId = crypto.randomUUID();

      state.feeds.push({ id: feedId, url, ...feed });
      state.posts.push(
        ...posts.map((post) => ({ ...post, id: crypto.randomUUID(), feedId }))
      );

      input.value = '';
      state.focus = true;
    })
    .catch((err) => {
      if (err.name === 'ValidationError') {
        state.error = err.message;
      } else if (err.message === 'invalidRss') {
        state.error = i18next.t('errors.invalidRss');
      } else {
        state.error = i18next.t('errors.network');
      }
    })
    .finally(() => {
      state.validating = false;
      state.loading = false;
    });
});
