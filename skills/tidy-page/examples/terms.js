/* Glossary tooltips and concept pills, taken from a study page that follows every
   house-style rule. The example subject is an online checkout.
   Needs this markup once, near the end of <body>:
     <div id="tip" role="tooltip" hidden></div>
     <div id="gldefs" hidden></div>
   GLOSS entries are examples for one page. Each entry is
   [key, regex source, definition, concept id or null]. An entry with a
   concept id renders as a pill in that concept's colour (.pill[data-c=...]);
   an entry with null renders as a dotted-underline term (.t). */

/* ---------- Glossary (example entries) ---------- */
const GLOSS = [
  ['Gateway', '\\b[Gg]ateway\\b', 'The service that receives every checkout request and checks the caller before passing the request on.', 'gw'],
  ['Order', '\\b[Oo]rders?\\b', 'One customer purchase, with its items, prices and payment details.', 'order'],
  ['Queue', '\\b[Qq]ueues?\\b', 'A durable list of orders waiting to be processed, so a slow step never blocks the customer.', 'queue'],
  ['Worker', '\\b[Ww]orkers?\\b', 'A process that takes one order from the queue at a time and charges the payment.', 'worker'],
  ['Ledger', '\\b[Ll]edger\\b', 'The append-only record of every charge and refund. Nothing in the ledger is ever edited.', 'ledger'],
  ['Receipt', '\\b[Rr]eceipts?\\b', 'The confirmation the customer gets once the ledger records the charge.', 'receipt'],
  // ...one entry per term on the page...
  ['idempotency key', '\\bidempotency keys?\\b', 'A value sent with a request so that a retried request has the same effect as the first one.', null],
];
const G = {}; GLOSS.forEach(g => { G[g[0]] = { def: g[2], c: g[3] }; });
const CONCEPT_KEYS = { gw: 'Gateway', order: 'Order', queue: 'Queue', worker: 'Worker', ledger: 'Ledger', receipt: 'Receipt' };
const gldefs = document.getElementById('gldefs');
GLOSS.forEach((g, i) => {
  const d = document.createElement('span'); d.id = 'gl-' + i; d.textContent = g[0] + ': ' + g[2]; gldefs.appendChild(d);
});
const GID = {}; GLOSS.forEach((g, i) => { GID[g[0]] = 'gl-' + i; });
const RE = new RegExp(GLOSS.map(g => '(' + g[1] + ')').join('|'), 'g');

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
const SKIP = new Set(['CODE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'TABLE', 'A', 'BUTTON', 'SCRIPT', 'STYLE']);
function markTerms(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      for (let p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) {
        if (SKIP.has(p.nodeName) || (p.classList && (p.classList.contains('pill') || p.classList.contains('t')))) return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const s = n.nodeValue; RE.lastIndex = 0;
    let m, last = 0, frag = null;
    while ((m = RE.exec(s))) {
      let gi = 1; while (m[gi] === undefined) gi++;
      const key = GLOSS[gi - 1][0];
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
  root.querySelectorAll('.pill, .t').forEach(wire);
}

/* Tooltip */
const tip = document.getElementById('tip');
let tipFor = null;
function showTip(el) {
  const k = el.dataset.k; if (!k || !G[k]) return;
  tip.innerHTML = '';
  const b = document.createElement('b'); b.textContent = k; tip.appendChild(b);
  tip.appendChild(document.createTextNode(G[k].def));
  tip.hidden = false; tipFor = el;
  const r = el.getBoundingClientRect(); const vw = document.documentElement.clientWidth; const vh = window.innerHeight;
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let left = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), vw - tw - 8);
  let top = r.bottom + 8;
  if (top + th > vh - 8) top = r.top - th - 8;
  if (top < 8) top = 8;
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
}
function hideTip() { tip.hidden = true; tipFor = null; }
function markOf(e) { return e.target.closest && e.target.closest('.pill[data-k], .t[data-k]'); }
document.addEventListener('mouseover', e => { const m = markOf(e); if (m) showTip(m); });
document.addEventListener('mouseout', e => { const m = markOf(e); if (m && tipFor === m) hideTip(); });
document.addEventListener('focusin', e => { const m = markOf(e); if (m) showTip(m); else hideTip(); });
document.addEventListener('focusout', e => { const m = markOf(e); if (m && tipFor === m) hideTip(); });
document.addEventListener('click', e => { const m = markOf(e); if (m) showTip(m); else hideTip(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
window.addEventListener('scroll', () => { if (tipFor) showTip(tipFor); }, { passive: true });

/* Pill rows and key */
document.querySelectorAll('.prow').forEach(row => {
  row.dataset.row.split(',').forEach(k => row.appendChild(makeMark(k, k)));
});
document.querySelectorAll('.key .pill, .prow .pill').forEach(wire);
document.querySelectorAll('#article .gl').forEach(markTerms);

/* ---------- Diagram arrowheads: one marker per edge state ---------- */
/* el() is a small createElementNS helper; svg is the diagram's <svg>. */
const defs = el('defs', {}, svg);
[['arr', '#3d3d3d'], ['arrcur', '#1d3f8f'], ['arrfut', '#8c8c8c'], ['arrfail', '#b3261e']].forEach(([id, c]) => {
  const m = el('marker', { id, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 z', fill: c }, m);

});
