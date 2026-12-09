import { subscribe, snapshot } from 'valtio/vanilla';
import i18next from './i18n.js';

const initView = (state) => {
  const form = document.querySelector('#rss-form');
  const input = document.querySelector('#rss-url');
  const submit = document.querySelector('#rss-submit');
  const errorEl = document.querySelector('#rss-error');
  const label = document.querySelector('label[for="rss-url"]');

  const feedsContainer = document.querySelector('#feeds-container');
  const feedsList = document.querySelector('#feeds-list');
  const postsContainer = document.querySelector('#posts-container');
  const postsList = document.querySelector('#posts-list');
  const feedsTitle = feedsContainer.querySelector('h2');
  const postsTitle = postsContainer.querySelector('h2');

  const render = () => {
    const snap = snapshot(state);

    label.textContent = i18next.t('form.label');
    input.placeholder = i18next.t('form.placeholder');
    submit.textContent = i18next.t('form.submit');

    feedsTitle.textContent = i18next.t('sections.feeds');
    postsTitle.textContent = i18next.t('sections.posts');

    if (snap.error) {
      errorEl.textContent = snap.error;
      errorEl.classList.remove('hidden');
    } else {
      errorEl.classList.add('hidden');
      errorEl.textContent = '';
    }

    if (snap.error) {
      input.classList.add('border-red-500');
      input.classList.remove('border-gray-300');
    } else {
      input.classList.remove('border-red-500');
      input.classList.add('border-gray-300');
    }

    submit.disabled = snap.validating || snap.loading;

    if (snap.focus) {
      input.focus();
      state.focus = false;
    }

    feedsContainer.classList.toggle('hidden', snap.feeds.length === 0);
    postsContainer.classList.toggle('hidden', snap.posts.length === 0);

    feedsList.innerHTML = snap.feeds
      .map(
        (feed) => `
          <li class="bg-white p-3 rounded shadow">
            <h3 class="font-semibold text-gray-800">${feed.title}</h3>
            <p class="text-sm text-gray-600">${feed.description}</p>
          </li>`
      )
      .join('');

    postsList.innerHTML = snap.posts
      .map(
        (post) => `
          <li class="bg-white p-3 rounded shadow">
            <a href="${post.link}" target="_blank" rel="noopener noreferrer"
               class="text-blue-600 hover:underline font-medium">${post.title}</a>
          </li>`
      )
      .join('');
  };

  subscribe(state, render);
  render();

  return { form, input };
};

export default initView;