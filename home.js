const SAVED_KEY = 'flusso.savedWords';
const $ = (id) => document.getElementById(id);

// ---------- First word
const topic = typeof levels === 'undefined' ? null
  : levels.flatMap((level) => level.topics).find((t) => t.words.length > 0);
const word = topic ? topic.words[0] : null;

if (word) {
  $('italian-word').textContent = word.it;
  $('english-word').textContent = word.en;
}

// Remove symbols so the voice does not read them
function cleanForSpeech(text) {
  return text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/(\p{L})(?:\/-?[aeio](?!\p{L}))+/gu, '$1')
    .replace(/\s*[\/\\|=→]\s*|\s+[-–—]\s+/g, ', ')
    .replace(/[*_+~•#]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[,\s]+|[,\s]+$/g, '');
}

$('speak-btn').addEventListener('click', () => {
  if (!word || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleanForSpeech(word.it));
  utterance.lang = 'it-IT';
  utterance.rate = 0.9;

  const italian = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('it'));
  const voice = italian.find((v) => /natural|neural|enhanced|premium/i.test(v.name))
    || italian.find((v) => /google/i.test(v.name))
    || italian[0];
  if (voice) utterance.voice = voice;
  speechSynthesis.speak(utterance);
});

// ---------- First clip
const clip = typeof CLIPS === 'undefined' ? null : CLIPS[0];

function esc(text) {
  return String(text || '').replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

function renderClip() {
  if (!clip) return;
  const match = String(clip.link).match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([\w-]{11})/);
  const id = match ? match[1] : '';

  $('home-clip').innerHTML = `
    <article class="clip-card">
      <button type="button" id="play-btn" class="clip-thumb" aria-label="Play ${esc(clip.title)}"
        style="background-image: ${id ? `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` : 'none'}">
        ${clip.time ? `<span class="clip-time">${esc(clip.time)}</span>` : ''}
        <span class="clip-play"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span>
      </button>
      <div class="clip-row"><h3>${esc(clip.title)}</h3></div>
    </article>`;

  // Show the player when play is clicked
  if (!id) return;
  $('play-btn').addEventListener('click', () => {
    $('play-btn').outerHTML = `
      <div class="player">
        <iframe src="https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0"
          title="${esc(clip.title)}" referrerpolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
      </div>`;
  });
}

// ---------- Saved words
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function renderSaved() {
  $('saved-list').innerHTML = loadSaved().map((w) => `
    <li class="saved-item">
      <span class="saved-it" lang="it" translate="no">${esc(w.it)}</span>
      <span class="saved-en">${esc(w.en)}</span>
      <button type="button" class="saved-remove" data-remove="${esc(w.it)}" aria-label="Remove ${esc(w.it)}">✕</button>
    </li>`).join('');
}

function showSaved(show) {
  $('home-view').hidden = show;
  $('saved-view').hidden = !show;
  $('saved-btn').classList.toggle('is-active', show);
  renderClip(); // stop the clip
  if (show) renderSaved();
  window.scrollTo(0, 0);
}

$('saved-btn').addEventListener('click', () => showSaved($('saved-view').hidden));
$('saved-back-btn').addEventListener('click', () => showSaved(false));

$('saved-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  const rest = loadSaved().filter((w) => w.it !== button.dataset.remove);
  localStorage.setItem(SAVED_KEY, JSON.stringify(rest));
  renderSaved();
});

renderClip();

if ('speechSynthesis' in window) speechSynthesis.getVoices();
