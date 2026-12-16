/* Article pages: the Article tab reads one short page at a time.
   Paste this whole file, unchanged, after views.js. Call initArticlePages()
   before initViews(), so the page that holds a linked element shows before
   initViews() scrolls to the element.

   Markup: inside the Article view, one <div class="apage" id="p-name"
   data-title="Label"> per page. The first page is the default.

   - A row of page links at the top of the Article tab names every page.
   - Each page ends with "← Previous" and "Next →" links by name, and a muted
     "Page n of N".
   - The hash names a page (#p-wire) or an element inside one (#s-wire), and
     that page shows. Any other hash keeps the page shown last. */

function initArticlePages(viewId = 'article') {
  const view = document.getElementById(viewId);
  const pages = view ? [...view.querySelectorAll('.apage')] : [];
  if (!pages.length) return;
  const title = p => p.dataset.title || p.id;
  const link = (p, text) => { const a = document.createElement('a'); a.href = '#' + p.id; a.textContent = text; return a; };

  const row = document.createElement('nav');
  row.className = 'apages'; row.setAttribute('aria-label', 'Article pages');
  pages.forEach((p, i) => row.appendChild(link(p, `${i + 1}. ${title(p)}`)));
  view.insertBefore(row, pages[0]);

  pages.forEach((p, i) => {
    const pager = document.createElement('nav');
    pager.className = 'pager'; pager.setAttribute('aria-label', 'Previous and next article page');
    const prev = pages[i - 1], next = pages[i + 1];
    pager.appendChild(prev ? link(prev, '← ' + title(prev)) : document.createElement('span'));
    const count = document.createElement('span'); count.className = 'count'; count.textContent = `Page ${i + 1} of ${pages.length}`;
    pager.appendChild(count);
    pager.appendChild(next ? link(next, title(next) + ' →') : document.createElement('span'));
    p.appendChild(pager);
  });

  function show(page) {
    pages.forEach(p => { p.hidden = p !== page; });
    row.querySelectorAll('a').forEach(a => {
      if (a.getAttribute('href') === '#' + page.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    const page = target && target.closest('.apage');
    if (page) show(page);
  }
  show(pages[0]);
  window.addEventListener('hashchange', route);
  route();
}
