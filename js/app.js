// Simple GitHub random repository finder
const els = {
  select: document.getElementById('languageSelect'),
  state: document.getElementById('state'),
  card: document.getElementById('card'),
  refreshBtn: document.getElementById('refreshBtn'),
  tokenInput: document.getElementById('tokenInput')
};

let lastLanguage = '';
let lastRepo = null;

// Populate the language dropdown (languages comes from languages.js)
function populateLanguages() {
  const sorted = [...LANGUAGES].sort((a,b) => a.localeCompare(b));
  for (const lang of sorted) {
    const opt = document.createElement('option');
    opt.value = lang;
    opt.textContent = lang;
    els.select.appendChild(opt);
  }
}

// UI state helpers
function showEmpty() {
  els.card.classList.add('hidden');
  els.card.setAttribute('aria-hidden', 'true');
  els.refreshBtn.classList.add('hidden');
  els.state.className = 'state state-empty';
  els.state.innerHTML = `<div class="placeholder"><p>Please select a language</p></div>`;
}

function showLoading() {
  els.card.classList.add('hidden');
  els.card.setAttribute('aria-hidden', 'true');
  els.refreshBtn.classList.add('hidden');
  els.state.className = 'state loading';
  els.state.innerHTML = '';
}

function showError(message) {
  els.card.classList.add('hidden');
  els.card.setAttribute('aria-hidden', 'true');
  els.refreshBtn.classList.remove('hidden');
  els.state.className = 'state error';
  els.state.innerHTML = `
    <div class="placeholder">
      <p class="msg">Error: ${message}</p>
      <div style="margin-top:10px">
        <button id="retryBtn" class="btn danger" type="button">Click to retry</button>
      </div>
    </div>`;
  document.getElementById('retryBtn').addEventListener('click', () => {
    if (lastLanguage) handleSearch(lastLanguage);
  });
}

function renderCard(repo) {
  const format = new Intl.NumberFormat();
  const homepage = repo.homepage && repo.homepage.trim().length ? repo.homepage : null;
  const openUrl = homepage || repo.html_url;
  const lang = repo.language ?? '—';
  const issues = typeof repo.open_issues_count === 'number' ? repo.open_issues_count : 0;

  els.card.innerHTML = `
    <div class="top">
      <div>
        <h2><a href="${openUrl}" target="_blank" rel="noreferrer">${repo.full_name}</a></h2>
        <p>${repo.description ? escapeHtml(repo.description) : 'No description provided.'}</p>
      </div>
      <a class="btn secondary" href="${repo.html_url}" target="_blank" rel="noreferrer" aria-label="Open on GitHub">GitHub ↗</a>
    </div>
    <div class="meta">
      <span class="pill">★ ${format.format(repo.stargazers_count)} Stars</span>
      <span class="pill">⑂ ${format.format(repo.forks_count)} Forks</span>
      <span class="pill">! ${format.format(issues)} Open issues</span>
      <span class="pill">⌚ Updated ${new Date(repo.updated_at).toLocaleDateString()}</span>
      <span class="pill">⌨︎ ${lang}</span>
    </div>
  `;
  els.card.classList.remove('hidden');
  els.card.setAttribute('aria-hidden', 'false');
  els.state.className = 'state';
  els.state.innerHTML = '';
  els.refreshBtn.classList.remove('hidden');
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
}

// Core: fetch a random repo for language
async function fetchRandomRepo(language, token) {
  const perPage = 30;
  // 1) initial request to get total_count
  const q = `language:${encodeURIComponent(language)}+stars:%3E1`;
  const base = `https://api.github.com/search/repositories?q=${q}&per_page=${perPage}`;
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const first = await fetch(base, { headers });
  if (!first.ok) {
    const errText = await first.text().catch(()=> '');
    throw new Error(`HTTP ${first.status} ${first.statusText}${errText ? ' — ' + errText : ''}`);
  }
  const json = await first.json();
  let total = Math.min(json.total_count ?? 0, 1000); // search API cap
  if (!total) {
    throw new Error('No repositories found for this language.');
  }
  const maxPages = Math.max(1, Math.ceil(total / perPage));
  const page = 1 + Math.floor(Math.random() * Math.min(34, maxPages)); // 34 * 30 ≈ 1020

  // 2) fetch a random page
  const second = await fetch(`${base}&page=${page}`, { headers });
  if (!second.ok) {
    const errText = await second.text().catch(()=> '');
    throw new Error(`HTTP ${second.status} ${second.statusText}${errText ? ' — ' + errText : ''}`);
  }
  const json2 = await second.json();
  const items = json2.items ?? [];
  if (!items.length) {
    throw new Error('Unexpected empty page of results.');
  }
  // 3) pick a random item in the page
  return items[Math.floor(Math.random() * items.length)];
}

async function handleSearch(language) {
  lastLanguage = language;
  if (!language) {
    showEmpty();
    return;
  }
  try {
    showLoading();
    const token = els.tokenInput.value.trim();
    const repo = await fetchRandomRepo(language, token);
    lastRepo = repo;
    renderCard(repo);
  } catch (err) {
    console.error(err);
    showError(err.message || 'Failed to fetch repositories');
  }
}

function wireEvents() {
  els.select.addEventListener('change', (e) => {
    handleSearch(e.target.value);
  });
  els.refreshBtn.addEventListener('click', () => {
    if (lastLanguage) handleSearch(lastLanguage);
  });
}

(function init(){
  populateLanguages();
  wireEvents();
  showEmpty();
})();
