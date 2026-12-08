/* Hash-routed views: the tabs on a tutorial, the pages on a branch summary.
   Paste this whole file, unchanged, into the page's script, after terms.js.

   Markup: one empty <nav class="views" aria-label="..."></nav>, and one
   <section class="view" id="name" data-title="Label"> per view. The first
   view is the default. initViews() fills the nav with a link per view.

   - The hash names a view (#quiz) or an element inside a view (#s-accept).
     The view shows, and the element scrolls into view.
   - An empty or unknown hash shows the first view.
   - The current link gets aria-current="page".
   - A change of view closes the tooltip and scrolls back to the top.

   Options:
     pager: true    ends each view with "← Previous" and "Next →" links by
                    name, and a muted "Page n of N".
     onShow(id)     runs each time a view becomes visible. */

function initViews(opts = {}) {
  const views = [...document.querySelectorAll('section.view')];
  const title = v => v.dataset.title || v.id;
  const link = (v, text) => { const a = document.createElement('a'); a.href = '#' + v.id; a.textContent = text; return a; };

  const nav = document.querySelector('nav.views');
  if (nav && !nav.children.length) views.forEach(v => nav.appendChild(link(v, title(v))));

  if (opts.pager) views.forEach((v, i) => {
    const p = document.createElement('nav');
    p.className = 'pager'; p.setAttribute('aria-label', 'Previous and next page');
    const prev = views[i - 1], next = views[i + 1];
    p.appendChild(prev ? link(prev, '← ' + title(prev)) : document.createElement('span'));
    const count = document.createElement('span'); count.className = 'count'; count.textContent = `Page ${i + 1} of ${views.length}`;
    p.appendChild(count);
    p.appendChild(next ? link(next, title(next) + ' →') : document.createElement('span'));
    v.appendChild(p);
  });

  let current = null;
  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    let target = id ? document.getElementById(id) : null;
    let view = target && target.closest('section.view');
    if (!view) { view = views[0]; target = null; }
    const changed = view !== current;
    views.forEach(v => { v.hidden = v !== view; });
    if (nav) nav.querySelectorAll('a').forEach(a => {
      if (a.getAttribute('href') === '#' + view.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (typeof hideTip === 'function') hideTip();
    if (target && target !== view) target.scrollIntoView({ block: 'start' });
    else if (changed && current) window.scrollTo(0, 0);
    current = view;
    if (changed && opts.onShow) opts.onShow(view.id);
  }
  window.addEventListener('hashchange', route);
  route();
  return { current: () => current && current.id };
}
