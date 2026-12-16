/* Glossary tooltips and concept pills for every house-style page.
   Paste this whole file, unchanged, into the page's script, after the page
   defines GLOSS and before the page calls markTerms() or titleSvgLabels().

   The page defines GLOSS: one entry per term, as [key, regex source,
   definition, concept id]. Leave the concept id out, or set it to null, for a
   plain term with a dotted underline (.t). An entry with a concept id renders
   as a pill in that concept's colour (.pill[data-c=...]).

   Needs this markup once, near the end of <body>:
     <div id="tip" role="tooltip" hidden></div>
     <div id="gldefs" hidden></div>

   Text inside headings, code, tables, labels, summaries, links, buttons and
   SVG stays unmarked, as does text inside .pill, .t, .tag or .no-terms. Add
   the no-terms class to any other element whose text should stay unmarked.

   Notes: an element with data-tip="<id>" opens the same tooltip, filled with
   the HTML of the hidden element that has that id, such as a likely-bug
   marker. A note works anywhere, table cells included. wireNotes() makes each
   note focusable and points its aria-describedby at the hidden element. It
   runs once when this file loads, so call it again for notes added later. */

const G = {}; GLOSS.forEach(g => { G[g[0]] = { def: g[2], c: g[3] || null }; });
const gldefs = document.getElementById('gldefs');
const GID = {};
GLOSS.forEach((g, i) => {
  const d = document.createElement('span'); d.id = 'gl-' + i; d.textContent = g[0] + ': ' + g[2]; gldefs.appendChild(d);
  GID[g[0]] = 'gl-' + i;
});
const RE = new RegExp(GLOSS.map(g => '(' + g[1] + ')').join('|'), 'g');
// A term's pattern may hold groups of its own, so map each of RE's groups to its GLOSS entry, or -1 for a group inside a pattern.
const GROUP = GLOSS.flatMap((g, i) => [i, ...Array(new RegExp(g[1] + '|').exec('').length - 1).fill(-1)]);
const termOf = m => { let gi = 1; while (m[gi] === undefined || GROUP[gi - 1] < 0) gi++; return GLOSS[GROUP[gi - 1]][0]; };

function makeMark(key, text) {
  const info = G[key];
  const el = document.createElement('span');
  if (info.c) { el.className = 'pill'; el.dataset.c = info.c; } else { el.className = 't'; }
  el.dataset.k = key; el.textContent = text;
  return el;
}
function wire(el) {
  if (el.dataset.wired) return;
  el.dataset.wired = '1';
  el.tabIndex = 0;
  el.setAttribute('aria-describedby', GID[el.dataset.k]);
}

const SKIP_TAGS = new Set(['CODE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'TABLE', 'LABEL', 'SUMMARY', 'A', 'BUTTON', 'SCRIPT', 'STYLE', 'svg']);
const SKIP_CLASSES = ['pill', 't', 'tag', 'no-terms'];
function markTerms(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      for (let p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) {
        if (SKIP_TAGS.has(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.classList && SKIP_CLASSES.some(c => p.classList.contains(c))) return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const s = n.nodeValue; RE.lastIndex = 0;
    let m, last = 0, frag = null;
    while ((m = RE.exec(s))) {
      const key = termOf(m);
      frag = frag || document.createDocumentFragment();
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      frag.appendChild(makeMark(key, m[0]));
      last = m.index + m[0].length;
    }
    if (frag) {
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      n.parentNode.replaceChild(frag, n);
    }
  });
  root.querySelectorAll('.pill[data-k], .t[data-k]').forEach(wire);
}

/* Fills each .prow from its data-row list of glossary keys, and wires the pills in the concept key. */
function renderPillRows() {
  document.querySelectorAll('.prow').forEach(row => {
    row.dataset.row.split(',').forEach(k => row.appendChild(makeMark(k, k)));
  });
  document.querySelectorAll('.key .pill, .prow .pill').forEach(wire);
}

/* Gives each SVG text that names a glossary term a <title> with the term's definition. */
function titleSvgLabels(svg) {
  svg.querySelectorAll('text').forEach(t => {
    RE.lastIndex = 0; const keys = [];
    let m; while ((m = RE.exec(t.textContent))) { const k = termOf(m); if (!keys.includes(k)) keys.push(k); }
    if (!keys.length) return;
    const ti = document.createElementNS('http://www.w3.org/2000/svg', 'title'); ti.textContent = keys.map(k => k + ': ' + G[k].def).join('\n'); t.appendChild(ti);
  });
}

/* Tooltip: hover, keyboard focus and tap open it; Escape or a tap elsewhere closes it. */
const tip = document.getElementById('tip');
let tipFor = null;
function showTip(el) {
  if (el.dataset.tip) {
    const note = document.getElementById(el.dataset.tip); if (!note) return;
    tip.innerHTML = note.innerHTML;
  } else {
    const k = el.dataset.k; if (!k || !G[k]) return;
    tip.innerHTML = '';
    const b = document.createElement('b'); b.textContent = k; tip.appendChild(b);
    tip.appendChild(document.createTextNode(G[k].def));
  }
  tip.hidden = false; tipFor = el;
  const r = el.getBoundingClientRect(); const vw = document.documentElement.clientWidth; const vh = window.innerHeight;
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const left = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), vw - tw - 8);
  let top = r.bottom + 8;
  if (top + th > vh - 8) top = r.top - th - 8;
  if (top < 8) top = 8;
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
}
function hideTip() { tip.hidden = true; tipFor = null; }
function markOf(e) { return e.target.closest && e.target.closest('.pill[data-k], .t[data-k], [data-tip]'); }
document.addEventListener('mouseover', e => { const m = markOf(e); if (m) showTip(m); });
document.addEventListener('mouseout', e => { const m = markOf(e); if (m && tipFor === m) hideTip(); });
document.addEventListener('focusin', e => { const m = markOf(e); if (m) showTip(m); else hideTip(); });
document.addEventListener('focusout', e => { const m = markOf(e); if (m && tipFor === m) hideTip(); });
document.addEventListener('click', e => { const m = markOf(e); if (m) showTip(m); else hideTip(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
window.addEventListener('scroll', () => { if (tipFor) showTip(tipFor); }, { passive: true });

function wireNotes(root = document) {
  root.querySelectorAll('[data-tip]').forEach(el => {
    if (el.dataset.wired) return;
    el.dataset.wired = '1';
    el.tabIndex = 0;
    if (!el.getAttribute('role')) el.setAttribute('role', 'button');
    el.setAttribute('aria-describedby', el.dataset.tip);
  });
}
wireNotes();
