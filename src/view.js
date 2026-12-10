import { subscribe, snapshot } from 'valtio/vanilla';
import i18next from './i18n.js';

const initView = (state) => {
  const form = document.querySelector('#rss-form');
  const input = document.querySelector('#rss-url');
  const submit = document.querySelector('#rss-submit');
  const errorEl = document.querySelector('#rss-error');
  const successEl = document.querySelector('#rss-success');
  const label = document.querySelector('label[for="rss-url"]');

  const feedsContainer = document.querySelector('#feeds-container');
  const feedsList = document.querySelector('#feeds-list');
  const postsContainer = document.querySelector('#posts-container');
  const postsList = document.querySelector('#posts-list');

  const modal = document.querySelector('#modal');
  const modalTitle = document.querySelector('#modal-title');
  const modalDescription = document.querySelector('#modal-description');
  const modalLink = document.querySelector('#modal-link');
  const modalClose = document.querySelector('#modal-close');

  const render = () => {
    const snap = snapshot(state);

    label.textContent = i18next.t('form.label');
    input.placeholder = i18next.t('form.placeholder');
    submit.textContent = i18next.t('form.submit');

    feedsContainer.querySelector('h2').textContent = i18next.t('sections.feeds');
    postsContainer.querySelector('h2').textContent = i18next.t('sections.posts');

    if (snap.error) {
      errorEl.textContent = snap.error;
      errorEl.classList.remove('hidden');
    } else {
      errorEl.classList.add('hidden');
      errorEl.textContent = '';
    }

    if (snap.success) {
        successEl.textContent = snap.success;
        successEl.classList.remove('hidden');
    } else {
        successEl.classList.add('hidden');
        successEl.textContent = '';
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

    const previewText = i18next.t('post.preview');

    postsList.innerHTML = snap.posts
      .map(
        (post) => `
          <li class="bg-white p-3 rounded shadow flex justify-between items-center"
              data-seen="${post.seen ? 'true' : 'false'}"
              data-post-id="${post.id}">
            <a href="${post.link}" target="_blank" rel="noopener noreferrer"
               data-seen="${post.seen ? 'true' : 'false'}"
               class="text-blue-600 hover:underline ${post.seen ? '' : 'font-bold'}">${post.title}</a>
            <button
              type="button"
              class="preview-btn ml-2 bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1 rounded transition"
              data-post-id="${post.id}"
            >${previewText}</button>
          </li>`
      )
      .join('');
  };

  postsList.addEventListener('click', (e) => {
    const btn = e.target.closest('.preview-btn');
    if (!btn) return;
    const postId = btn.dataset.postId;
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return;

    modalTitle.textContent = post.title;
    modalDescription.textContent = post.description;
    modalLink.href = post.link;
    modal.showModal();

    // помечаем как прочитанный
    post.seen = true;
  });

  modalClose.addEventListener('click', () => {
    modal.close();
  });

  modal.addEventListener('click', (e) => {
    // клик по backdrop — закрыть
    if (e.target === modal) modal.close();
  });

  subscribe(state, render);
  render();

  return { form, input };
};

export default initView;
