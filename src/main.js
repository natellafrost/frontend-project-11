import './i18n.js';
import './style.css';
import { proxy } from 'valtio/vanilla';
import axios from 'axios';
import i18next from './i18n.js';
import initView from './view.js';
import createSchema from './validator.js';
import parseRss from './parser.js';

const PROXY = 'https://allorigins.hexlet.app/get?disableCache=true&url=';
const UPDATE_INTERVAL = 5000;

let idCounter = 0;
// crypto.randomUUID доступен только в защищённом контексте (https/localhost),
// а приложение может открываться по http — используем запасной вариант.
const uniqueId = () => {
  idCounter += 1;
  return `${Date.now()}-${idCounter}`;
};

const state = proxy({
  feeds: [],
  posts: [],
  error: null,
  success: null,
  validating: false,
  loading: false,
  focus: false,
});

const { form, input } = initView(state);

const fetchFeed = (url) =>
  axios
    .get(`${PROXY}${encodeURIComponent(url)}`, { timeout: 10000 })
    .then((response) => parseRss(response.data.contents));

const addNewPosts = (feedId, posts) => {
  const existingLinks = new Set(
    state.posts.filter((p) => p.feedId === feedId).map((p) => p.link)
  );
  const newPosts = posts
    .filter((p) => !existingLinks.has(p.link))
    .map((post) => ({ ...post, id: uniqueId(), feedId, seen: false }));
  state.posts.push(...newPosts);
};

const trackFeed = (feedId) => {
  const feed = state.feeds.find((f) => f.id === feedId);
  if (!feed) return;

  fetchFeed(feed.url)
    .then(({ posts }) => addNewPosts(feedId, posts))
    .catch(() => {
      // ошибки автообновления не показываем пользователю
    })
    .finally(() => {
      setTimeout(() => trackFeed(feedId), UPDATE_INTERVAL);
    });
};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const url = input.value.trim();

  state.error = null;
  state.success = null;
  state.validating = true;

  const schema = createSchema(state.feeds.map((f) => f.url));

  schema
    .validate(url)
    .then(() => {
      state.loading = true;
      return fetchFeed(url);
    })
    .then(({ feed, posts }) => {
      const feedId = uniqueId();
      state.feeds.push({ id: feedId, url, ...feed });
      addNewPosts(feedId, posts);
      input.value = '';
      state.focus = true;
      state.success = i18next.t('success.loaded');
      trackFeed(feedId);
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
