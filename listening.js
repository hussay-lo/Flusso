// local storege
const SAVED_KEY = 'flusso.savedWords';

const $ = (id) => document.getElementById(id);
const views = document.querySelectorAll('main > section');
const clips = typeof CLIPS === 'undefined' ? [] : CLIPS;
let clip = null; // the viedeo

// ---------- icons ----------
const PLAY_ICON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
const TRASH_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M10 11v6M14 11v6"/></svg>';

// ---------- for help ----------
function esc(text) {
  return String(text || '').replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

function getId(link) {
  const match = String(link).match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return match ? match[1] : '';
}

function thumbImage(id) {
  return id ? `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` : '';
}

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function storeSaved(list) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  } catch (e) {}
}

// ---------- cards words(clips.js) ----------
$('clips').innerHTML = clips.map((c, i) => `
  <article class="clip-card">
    <button type="button" class="clip-thumb" data-play="${i}" aria-label="Play ${esc(c.title)}"
      style="background-image: ${thumbImage(getId(c.link))}">
      ${c.time ? `<span class="clip-time">${esc(c.time)}</span>` : ''}
      <span class="clip-play">${PLAY_ICON}</span>
    </button>
    <div class="clip-row">
      <h3>${esc(c.title)}</h3>
      <button type="button" class="learn-words" data-words="${i}">Learn words</button>
    </div>
  </article>`).join('') || '<p class="muted">No videos yet. Check clips.js</p>';

// ----------LIst words ----------
function wordRows() {
  const saved = loadSaved();
  return (clip.words || []).map(([it, en]) => `
    <li class="word-row">
      <div><strong lang="it" translate="no">${esc(it)}</strong><span>${esc(en)}</span></div>
      <button type="button" class="save-word" data-it="${esc(it)}" data-en="${esc(en)}"
        aria-label="Save ${esc(it)}" aria-pressed="${saved.some((w) => w.it === it)}">${CHECK_ICON}</button>
    </li>`).join('');
}

function renderSaved() {
  $('saved-list').innerHTML = loadSaved().map((w) => `
    <li class="saved-item">
      <span class="saved-it" lang="it" translate="no">${esc(w.it)}</span>
      <span class="saved-en">${esc(w.en)}</span>
      <button type="button" class="saved-remove" data-remove="${esc(w.it)}" aria-label="Remove ${esc(w.it)}">${TRASH_ICON}</button>
    </li>`).join('');
}

// ---------- screan & link ----------
function render() {
  let name = location.hash.slice(1);
  if (name !== 'saved' && !(clip && (name === 'words' || name === 'watch'))) name = 'list';

  views.forEach((view) => (view.hidden = view.id !== name + '-view'));
  $('saved-btn').classList.toggle('is-active', name === 'saved');
  $('player').innerHTML = ''; // stop the vedio after leave

  if (name === 'words') {
    $('clip-title').textContent = clip.title;
    $('clip-time').textContent = clip.time || '';
    $('clip-avatar').style.backgroundImage = thumbImage(getId(clip.link));
    $('word-list').innerHTML = wordRows();
  }

  if (name === 'watch') {
    const id = getId(clip.link);
    $('watch-title').textContent = clip.title;
    $('player').innerHTML = id
      ? `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0"
           title="${esc(clip.title)}" referrerpolicy="strict-origin-when-cross-origin"
           allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      : '<p>Add the video link in clips.js</p>';
    $('watch-list').innerHTML = wordRows();
  }

  if (name === 'saved') renderSaved();
  window.scrollTo(0, 0);
}

function go(name) {
  location.hash = name;
}

// ---------- buttons ----------
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;

  if (data.play !== undefined) {        // start button
    clip = clips[data.play];
    go('watch');
  } else if (data.words !== undefined) { // Learn words
    clip = clips[data.words];
    go('words');
  } else if (button.id === 'watch-btn') {
    go('watch');
  } else if (data.back !== undefined) {
    history.back();
  } else if (button.id === 'saved-btn') {
    location.hash === '#saved' ? history.back() : go('saved');
  } else if (data.it !== undefined) {    //save & delete
    const saved = loadSaved();
    const exists = saved.some((w) => w.it === data.it);
    storeSaved(exists
      ? saved.filter((w) => w.it !== data.it)
      : [...saved, { it: data.it, en: data.en }]);
    button.setAttribute('aria-pressed', !exists);
  } else if (data.remove !== undefined) {
    storeSaved(loadSaved().filter((w) => w.it !== data.remove));
    renderSaved();
  }
});

window.addEventListener('hashchange', render);
history.replaceState(null, '', location.pathname + location.search + '#list');
render();
