const params = new URLSearchParams(location.search);
const archive = params.get('view') === 'archive';
const about = params.get('view') === 'about';
const labId = params.get('lab');
const currentLab = labs.find(lab => lab.id === labId);
const main = document.getElementById('main');
const categories = [...new Set(labs.map(lab => lab.category))].sort();
const tags = [...new Set(labs.flatMap(lab => lab.tags))].sort();
const recent = [...labs].sort((a, b) => b.date.localeCompare(a.date));
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function archiveLink(filter = {}) {
  return '?' + new URLSearchParams({ view: 'archive', ...filter });
}

function formatDate(date) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}

function meta(lab) {
  return `<div class="metadata"><time datetime="${lab.date}">Updated ${formatDate(lab.date)}</time><a href="${archiveLink({ category: lab.category })}">${escapeHtml(lab.category)}</a></div>`;
}

function tagLinks(labTags) {
  return labTags.map(tag => `<a class="chip" href="${archiveLink({ tag })}"${archive && params.get('tag') === tag ? ' aria-current="true"' : ''}>${escapeHtml(tag)}</a>`).join('');
}

function cards(items) {
  return items.map(lab => `
    <article class="lab-card">
      <h2><a href="?lab=${encodeURIComponent(lab.id)}">${escapeHtml(lab.title)}</a></h2>
      ${meta(lab)}
      <p lang="vi">${escapeHtml(lab.summary)}</p>
      <div class="chips">${tagLinks(lab.tags)}</div>
    </article>`).join('');
}

function renderSidebar() {
  document.getElementById('categories').innerHTML = categories.map(category => {
    const count = labs.filter(lab => lab.category === category).length;
    const selected = archive && params.get('category') === category;
    return `<li><a href="${archiveLink({ category })}"${selected ? ' aria-current="true"' : ''}>${escapeHtml(category)} <span aria-label="${count} ${count === 1 ? 'lab' : 'labs'}">${count}</span></a></li>`;
  }).join('');
  document.getElementById('tags').innerHTML = tagLinks(tags);
  document.getElementById('total').textContent = labs.length;
  const monthCounts = new Map();
  for (const lab of recent) {
    const month = lab.date.slice(0, 7);
    monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1);
  }
  const chartMonths = [];
  if (recent.length) {
    const firstMonth = new Date(`${recent[0].date.slice(0, 7)}-01T00:00:00Z`);
    for (let offset = 5; offset >= 0; offset--) {
      const month = new Date(Date.UTC(firstMonth.getUTCFullYear(), firstMonth.getUTCMonth() - offset, 1));
      const key = month.toISOString().slice(0, 7);
      chartMonths.push({ month, count: monthCounts.get(key) ?? 0 });
    }
  }
  const largest = Math.max(1, ...chartMonths.map(item => item.count));
  const shortMonth = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
  const fullMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  document.getElementById('activity').innerHTML = chartMonths.map(({ month, count }) => {
    const label = `${fullMonth.format(month)}, ${count} ${count === 1 ? 'lab' : 'labs'}`;
    return `<div class="chart-item" role="listitem" aria-label="${label}" title="${label}"><span class="chart-bar" style="--bar:${Math.round(count / largest * 68)}px" aria-hidden="true">${count}</span><small aria-hidden="true">${shortMonth.format(month)}</small></div>`;
  }).join('');
}

function configureTheme() {
  const button = document.getElementById('theme');
  function updateTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const label = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  try { updateTheme(localStorage.getItem('blue-team-theme') === 'light' ? 'light' : 'dark'); } catch { updateTheme('dark'); }
  button.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    updateTheme(theme);
    try { localStorage.setItem('blue-team-theme', theme); } catch { /* Theme lasts for this page. */ }
  });
}

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}

function showArchive() {
  document.title = 'Lab Archive · Blue Team Lab';
  main.innerHTML = `
    <header class="feed-heading"><h1>Lab Archive</h1></header>
    <form class="filters panel" role="search" action="">
      <input type="hidden" name="view" value="archive">
      <label for="search">Search by title or content<input id="search" name="q" type="search" placeholder="e.g., Sysmon, Splunk, ransomware"></label>
      <label for="filter">Topic<select id="filter" name="category"><option value="">All topics</option>${categories.map(category => `<option>${escapeHtml(category)}</option>`).join('')}</select></label>
    </form>
    <div class="results-status"><span id="result-count" role="status" aria-live="polite"></span><a class="text-link" id="clear" href="${archiveLink()}" hidden>Clear filters</a></div>
    <div class="feed" id="results"></div>`;
  const search = document.getElementById('search');
  const filter = document.getElementById('filter');
  const tag = tags.includes(params.get('tag')) ? params.get('tag') : '';
  search.value = params.get('q') ?? '';
  filter.value = categories.includes(params.get('category')) ? params.get('category') : '';
  function updateResults(updateUrl) {
    const query = search.value.trim();
    const keywords = normalize(query).split(/\s+/).filter(Boolean);
    const category = filter.value;
    const found = recent.filter(lab => {
      const content = normalize([lab.title, lab.category, lab.summary, ...lab.evidence, ...lab.tags].join(' '));
      return (!category || lab.category === category) && (!tag || lab.tags.includes(tag)) && keywords.every(word => content.includes(word));
    });
    document.getElementById('result-count').textContent = `${found.length} / ${labs.length} labs${tag ? ` · #${tag}` : ''}`;
    document.getElementById('clear').hidden = !(query || category || tag);
    document.getElementById('results').innerHTML = found.length ? cards(found) : '<p class="panel message">No labs match your search.</p>';
    if (updateUrl && location.protocol !== 'file:') {
      const next = new URLSearchParams({ view: 'archive' });
      if (query) next.set('q', query);
      if (category) next.set('category', category);
      if (tag) next.set('tag', tag);
      history.replaceState(null, '', `?${next}`);
    }
  }
  search.addEventListener('input', () => updateResults(true));
  filter.addEventListener('change', () => updateResults(true));
  search.form.addEventListener('submit', event => { event.preventDefault(); updateResults(true); });
  updateResults(false);
  if (location.hash === '#search') search.focus();
}

function showLab(lab) {
  document.title = `${lab.title} · Blue Team Lab`;
  main.innerHTML = `
    <article class="panel article">
      <a class="text-link" href="${archiveLink()}">Lab Archive</a>
      <h1>${escapeHtml(lab.title)}</h1>
      ${meta(lab)}
      <div class="chips">${tagLinks(lab.tags)}</div>
      <div class="writeup-state" id="writeup-state" role="status"></div>
      <button class="subtle-button" id="writeup-retry" type="button" hidden>Retry</button>
      <section class="writeup-body" id="write-up" aria-label="Full write-up" aria-busy="true"></section>
    </article>`;
  document.getElementById('intro').hidden = true;

  const body = document.getElementById('write-up');
  const state = document.getElementById('writeup-state');
  const retry = document.getElementById('writeup-retry');
  const toc = document.getElementById('toc');
  const tocLinks = document.getElementById('toc-links');

  async function load() {
    retry.hidden = true;
    body.setAttribute('aria-busy', 'true');
    state.textContent = 'Loading write-up…';
    try {
      const { content, headings } = await fetchWriteup(lab);
      body.replaceChildren(content);
      tocLinks.replaceChildren(...headings.map(heading => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${encodeURIComponent(heading.id)}`;
        link.textContent = heading.textContent;
        item.append(link);
        return item;
      }));
      toc.hidden = !headings.length;
      state.textContent = '';

      const anchor = readWriteupAnchor(location.hash);
      if (anchor) document.getElementById(anchor)?.scrollIntoView();
    } catch {
      state.textContent = 'Could not load the write-up. Please try again.';
      retry.hidden = false;
    } finally {
      body.setAttribute('aria-busy', 'false');
    }
  }

  retry.addEventListener('click', load);
  load();
}

function showAbout() {
  document.title = 'About Me · Blue Team Lab';
  main.innerHTML = `
    <article class="panel article">
      <h1>About Me</h1>
      <p>I’m <strong>HuyVjpPro1806</strong>, a fourth-year Information Security student. <strong>BLUE TEAM LAB</strong> is where I document my hands-on practice and share write-ups on SOC Investigation, DFIR, Threat Hunting, and Network Forensics from platforms such as TryHackMe and CyberDefenders.</p>
      <p>Each write-up starts with a simulated real-world incident. I cross-check logs, system artifacts, and network traffic to reconstruct the timeline, trace the attacker’s actions, and explain the evidence behind each finding. Each lab helps me understand how attackers gain access, what they do once inside, and how to detect their activity.</p>
    </article>`;
}

configureTheme();
renderSidebar();
const compact = Boolean(labId || about || archive);
document.getElementById('hero').hidden = compact;
document.body.classList.toggle('compact', compact);
const nav = labId || archive ? 'archive' : about ? 'about' : 'home';
document.querySelector(`[data-nav="${nav}"]`).setAttribute('aria-current', 'page');

if (currentLab) {
  showLab(currentLab);
} else if (labId) {
  document.title = 'Lab Not Found · Blue Team Lab';
  main.innerHTML = `<div class="panel message"><h1>Lab Not Found</h1><a class="text-link" href="${archiveLink()}">Back to the Lab Archive</a></div>`;
} else if (archive) {
  showArchive();
} else if (about) {
  showAbout();
} else {
  main.innerHTML = `<header class="feed-heading"><h2>Recently Updated Labs</h2><a class="text-link" href="${archiveLink()}">All Labs</a></header><div class="feed">${cards(recent.slice(0, 6))}</div>`;
}
