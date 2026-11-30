const rawLabRepository = labRepository.replace('github.com/', 'raw.githubusercontent.com/');
const markdownLibraries = new Map();

function loadWriteupLibrary(globalName, url) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  if (!markdownLibraries.has(globalName)) {
    const pending = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timer = setTimeout(failed, 12000);
      function failed() {
        clearTimeout(timer);
        script.remove();
        reject(new Error(`Could not load ${globalName}`));
      }
      script.src = url;
      script.addEventListener('error', failed, { once: true });
      script.addEventListener('load', () => {
        clearTimeout(timer);
        if (window[globalName]) resolve(window[globalName]);
        else failed();
      }, { once: true });
      document.head.append(script);
    });
    markdownLibraries.set(globalName, pending.catch(error => {
      markdownLibraries.delete(globalName);
      throw error;
    }));
  }
  return markdownLibraries.get(globalName);
}

function writeupPath(lab) {
  return lab.path.split('/').map(encodeURIComponent).join('/');
}

function readWriteupAnchor(hash) {
  try { return decodeURIComponent(hash.slice(1)); } catch { return ''; }
}

function writeupSlug(label) {
  return label.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\s-]/gu, '').replace(/\s/g, '-') || 'muc';
}

function writeupUrl(value, base) {
  try {
    const url = new URL(value, base);
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function renderWriteup(markdown, lab, sourceUrl, parser, sanitizer) {
  const githubUrl = new URL(`${labRepository}/blob/main/Lab/${writeupPath(lab)}`);
  const content = sanitizer.sanitize(parser.parse(markdown.replace(/^\uFEFF/, ''), { gfm: true }), {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: ['a', 'b', 'blockquote', 'br', 'caption', 'code', 'dd', 'del', 'details', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'kbd', 'li', 'ol', 'p', 'pre', 's', 'span', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'ul'],
    ALLOWED_ATTR: ['align', 'alt', 'colspan', 'height', 'href', 'open', 'rowspan', 'src', 'start', 'title', 'width'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false
  });

  const anchors = new Map();
  const headings = [];
  const firstHeading = content.querySelector('h1, h2, h3, h4, h5, h6');
  for (const original of content.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const text = original.textContent.trim();
    const slug = writeupSlug(text);
    let key = slug;
    let occurrence = 1;
    while (anchors.has(key)) key = `${slug}-${occurrence++}`;

    if (original === firstHeading && original.tagName === 'H1' && slug === writeupSlug(lab.title)) {
      anchors.set(key, 'write-up');
      original.remove();
      continue;
    }

    const level = Math.min(6, Number(original.tagName[1]) + 1);
    const heading = document.createElement(`h${level}`);
    heading.append(...original.childNodes);
    heading.id = `wu-${key}`;
    original.replaceWith(heading);
    anchors.set(key, heading.id);
    if (level <= 3) headings.push(heading);
  }

  for (const image of content.querySelectorAll('img')) {
    const value = image.getAttribute('src')?.trim();
    const url = value && writeupUrl(value, sourceUrl);
    if (url) {
      image.src = url.href;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
    } else {
      image.replaceWith(document.createTextNode(image.alt));
    }
  }

  for (const link of content.querySelectorAll('a[href]')) {
    const value = link.getAttribute('href').trim();
    if (value.startsWith('#')) {
      const fragment = readWriteupAnchor(value);
      link.setAttribute('href', `#${encodeURIComponent(anchors.get(fragment) ?? fragment)}`);
      continue;
    }
    const url = writeupUrl(value, githubUrl);
    if (!url) {
      link.removeAttribute('href');
      continue;
    }
    const related = labs.find(entry => url.origin === githubUrl.origin && url.pathname === new URL(`${labRepository}/blob/main/Lab/${writeupPath(entry)}`).pathname);
    if (related) {
      const fragment = readWriteupAnchor(url.hash);
      const targetId = related === lab ? anchors.get(fragment) : null;
      link.setAttribute('href', `?lab=${encodeURIComponent(related.id)}${fragment ? `#${encodeURIComponent(targetId ?? `wu-${fragment}`)}` : ''}`);
    } else {
      link.href = url.href;
    }
  }

  for (const table of content.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'writeup-table';
    table.replaceWith(wrapper);
    wrapper.append(table);
  }
  return { content, headings };
}

async function fetchWriteup(lab) {
  const ref = lab.writeupRef ?? 'main';
  const source = new URL(`${rawLabRepository}/${encodeURIComponent(ref)}/Lab/${writeupPath(lab)}`);
  if (lab.writeupVersion) source.searchParams.set('v', lab.writeupVersion);
  const response = fetch(source, { signal: AbortSignal.timeout(14000) }).then(result => {
    if (!result.ok) throw new Error(`Write-up request failed: ${result.status}`);
    return result.text();
  });
  const [markdown, parser, sanitizer] = await Promise.all([
    response,
    loadWriteupLibrary('marked', 'https://cdn.jsdelivr.net/npm/marked@18.3.0/lib/marked.umd.js'),
    loadWriteupLibrary('DOMPurify', 'https://cdn.jsdelivr.net/npm/dompurify@3.5.0/dist/purify.min.js')
  ]);
  if (!markdown.trim()) throw new Error('Empty write-up');
  return renderWriteup(markdown, lab, source, parser, sanitizer);
}
