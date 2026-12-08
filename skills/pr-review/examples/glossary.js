/* Breakdown-style glossary for a paged report: a Glossary page, and a link
   from the first use of each term on every other page to the term's entry.
   Paste this whole file, unchanged, into the page's script, after views.js
   and before the page calls initViews().

   The page defines GLOSS: one entry per term, as [term, regex source,
   definition]. Write each definition in one or two sentences.

   Needs this markup as the last view:
     <section class="view" id="glossary" data-title="Glossary">
       <h2>Glossary</h2>
       <p>The first use of each term on the other pages links to its entry here.</p>
       <div id="gloss-list"></div>
     </section>

   renderGlossary() writes one <h3 id="g-<slug>"> and one paragraph per term,
   in alphabetical order. The slug follows GitHub's rules: lowercase, no
   punctuation other than hyphens, spaces as hyphens.

   linkTerms(view) links the first use of each term in one view. Text inside
   headings, code, pre, links, buttons, SVG and .no-terms stays unlinked.
   views.js routes #g-<slug> to the Glossary page and scrolls to the entry. */

const glossSlug = t => t.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

function renderGlossary() {
  const list = document.getElementById('gloss-list');
  [...GLOSS].sort((a, b) => a[0].localeCompare(b[0], undefined, { sensitivity: 'base' })).forEach(([term, , def]) => {
    const h = document.createElement('h3');
    h.id = 'g-' + glossSlug(term);
    h.textContent = /^[a-z]/.test(term) ? term[0].toUpperCase() + term.slice(1) : term;
    const p = document.createElement('p'); p.textContent = def;
    list.append(h, p);
  });
}

const GLOSS_SKIP = new Set(['CODE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'A', 'BUTTON', 'SCRIPT', 'STYLE', 'svg']);
function linkTerms(view) {
  const seen = new Set();
  const re = new RegExp(GLOSS.map(g => '(' + g[1] + ')').join('|'), 'g');
  const walker = document.createTreeWalker(view, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      for (let p = n.parentNode; p && p !== view.parentNode; p = p.parentNode) {
        if (GLOSS_SKIP.has(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.classList && p.classList.contains('no-terms')) return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const s = n.nodeValue; re.lastIndex = 0;
    let m, last = 0, frag = null;
    while ((m = re.exec(s))) {
      let gi = 1; while (m[gi] === undefined) gi++;
      const term = GLOSS[gi - 1][0];
      if (seen.has(term)) continue;
      seen.add(term);
      frag = frag || document.createDocumentFragment();
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const a = document.createElement('a'); a.href = '#g-' + glossSlug(term); a.textContent = m[0];
      frag.appendChild(a);
      last = m.index + m[0].length;
    }
    if (frag) {
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      n.parentNode.replaceChild(frag, n);
    }
  });
}
