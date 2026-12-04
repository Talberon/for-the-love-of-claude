/* Arrowhead markers for an SVG diagram that script builds, one marker per edge
   state. Each marker takes its colour from a house-style token, so it matches
   the edge it ends. A static diagram can write the same <marker> elements in
   its <defs> by hand.
   el() is a small createElementNS helper; svg is the diagram's <svg>. */

const SVG_NS = 'http://www.w3.org/2000/svg';
function el(name, attrs, parent) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

const defs = el('defs', {}, svg);
[['arr', '--d-edge'], ['arrcur', '--d-call'], ['arrfut', '--d-future'], ['arrfail', '--fail']].forEach(([id, token]) => {
  const m = el('marker', { id, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 z', style: `fill: var(${token})` }, m);
});
