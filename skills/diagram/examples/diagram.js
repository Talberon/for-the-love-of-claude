/* Draws a house-style box-and-arrow diagram into an <svg> from data, on the
   --d-* palette in diagram.css. Paste this whole file, unchanged, into the
   page's script after terms.js, which lets it title SVG labels that name a
   glossary term. A static figure calls drawDiagram() directly, flow.js uses it
   for the step-through diagram, and a progress diagram adds its fills to the
   nodes it returns.

   drawDiagram(svg, { label, nodes, edges, regions }) draws:
   - label:    a sentence or two describing the whole diagram, for screen readers;
   - regions:  { label, x, y, w, h, tone? = 1 | 2 | 3 }, shaded behind the nodes;
   - nodes:    { id, name, sub?, note?, desc?, x, y, w? = 140, h? = 60 }. sub is
               a second line, such as a file or an endpoint, and note a third,
               in monospace, such as a count. An empty note keeps its line for
               the page to fill. desc goes in the node's <title>;
   - edges:    { id?, from, to, label, d?, lx?, ly?, anchor?, both? }. An edge
               has an arrowhead at `to`, or at both ends with both: true.

   Edges route with right angles: straight across when the boxes share a row
   or a column, otherwise out of the side of `from` and into the top or bottom
   of `to`. Give an edge its own `d`, in absolute M, L, H and V commands, when
   that route crosses a box, and lx/ly to move its label. Leave at least 120px
   between boxes that an edge joins, so the label fits.

   The SVG gets five arrowhead markers, one per edge colour: arr (--d-edge),
   arrcur (--d-call), arrfut (--d-future), arrfail (--fail) and arrok (--ok).

   The viewBox fits the drawing, and the SVG never scales below its natural
   width, so text stays at 11px or more and the box scrolls sideways instead.
   Wrap the SVG in <div class="dwrap"> from diagram.css.

   Returns { node, edge, packets, pointAt }: node and edge map ids to their
   data plus the drawn group (.g), each edge has its measured route (.m) and
   visible path (.vis), packets is an empty top layer, and pointAt(m, t) gives
   the point at fraction t along a route. */

function drawDiagram(svg, D) {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const W0 = 140, H0 = 60, GAP = 5;
  const mk = (name, attrs, parent) => {
    const n = document.createElementNS(SVGNS, name);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };

  function polyline(d) {
    const tok = d.match(/[MLHV]|-?\d*\.?\d+/g) || [];
    const pts = []; let cmd = 'M', x = 0, y = 0, i = 0;
    while (i < tok.length) {
      if (/[MLHV]/.test(tok[i])) { cmd = tok[i++]; continue; }
      if (cmd === 'H') x = +tok[i++]; else if (cmd === 'V') y = +tok[i++]; else { x = +tok[i++]; y = +tok[i++]; }
      pts.push([x, y]);
    }
    const segs = []; let total = 0;
    for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); segs.push(l); total += l; }
    return { pts, segs, total };
  }
  function pointAt(m, t) {
    let dist = Math.max(0, Math.min(1, t)) * m.total;
    for (let k = 0; k < m.segs.length; k++) {
      if (dist <= m.segs[k] || k === m.segs.length - 1) {
        const f = m.segs[k] ? Math.min(1, dist / m.segs[k]) : 0, a = m.pts[k], b = m.pts[k + 1];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      }
      dist -= m.segs[k];
    }
    return m.pts[0];
  }
  function autoPath(a, b, both) {
    const g0 = both ? GAP : 0;
    const oy1 = Math.max(a.y, b.y), oy2 = Math.min(a.y + a.h, b.y + b.h);
    if (oy2 - oy1 > 10) {
      const y = Math.round((oy1 + oy2) / 2);
      return b.x >= a.x + a.w ? `M${a.x + a.w + g0},${y} L${b.x - GAP},${y}` : `M${a.x - g0},${y} L${b.x + b.w + GAP},${y}`;
    }
    const ox1 = Math.max(a.x, b.x), ox2 = Math.min(a.x + a.w, b.x + b.w);
    if (ox2 - ox1 > 10) {
      const x = Math.round((ox1 + ox2) / 2);
      return b.y >= a.y + a.h ? `M${x},${a.y + a.h + g0} L${x},${b.y - GAP}` : `M${x},${a.y - g0} L${x},${b.y + b.h + GAP}`;
    }
    const y = a.y + a.h / 2, x = b.x + b.w / 2;
    const sx = b.x > a.x ? a.x + a.w + g0 : a.x - g0;
    const ey = b.y > a.y ? b.y - GAP : b.y + b.h + GAP;
    return `M${sx},${y} L${x},${y} L${x},${ey}`;
  }
  function labelSpot(m) {
    let best = 0; m.segs.forEach((l, k) => { if (l > m.segs[best]) best = k; });
    const a = m.pts[best], b = m.pts[best + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    return Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? [mx, my - 8, 'middle'] : [mx + 8, my + 4, 'start'];
  }

  if (D.label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', D.label); }
  const defs = mk('defs', {}, svg);
  [['arr', '--d-edge'], ['arrcur', '--d-call'], ['arrfut', '--d-future'], ['arrfail', '--fail'], ['arrok', '--ok']].forEach(([id, token]) => {
    const m = mk('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    mk('path', { d: 'M0 0 L10 5 L0 10 z', style: `fill: var(${token})` }, m);
  });
  const gR = mk('g', {}, svg), gE = mk('g', {}, svg), gN = mk('g', {}, svg), packets = mk('g', {}, svg);

  let maxX = 0, maxY = 0;
  (D.regions || []).forEach(r => {
    const g = mk('g', { class: 'region' }, gR);
    mk('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 12, style: `fill: var(--d-region${r.tone || 1})` }, g);
    mk('text', { x: r.x + 12, y: r.y + 20 }, g).textContent = r.label;
    maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
  });

  const node = {};
  (D.nodes || []).forEach(n0 => {
    const n = node[n0.id] = { w: W0, h: H0, ...n0 };
    const g = n.g = mk('g', { class: 'node', 'data-node': n.id }, gN);
    mk('title', {}, g).textContent = n.desc ? `${n.name}: ${n.desc}` : n.name;
    mk('rect', { class: 'box', x: n.x, y: n.y, width: n.w, height: n.h, rx: 8 }, g);
    const cx = n.x + n.w / 2;
    const lines = [['nm', n.name]];
    if (n.sub) lines.push(['sb', n.sub]);
    if (n.note != null) lines.push(['nt', n.note]);
    const offsets = [[5], [-3, 15], [-10, 7, 23]][lines.length - 1];
    lines.forEach(([cls, t], k) => { mk('text', { class: cls, x: cx, y: n.y + n.h / 2 + offsets[k], 'text-anchor': 'middle' }, g).textContent = t; });
    maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h);
  });

  const edge = {};
  (D.edges || []).forEach((e0, i) => {
    const e = edge[e0.id || 'e' + i] = { id: e0.id || 'e' + i, ...e0 };
    e.d = e.d || autoPath(node[e.from], node[e.to], e.both);
    e.m = polyline(e.d);
    const g = e.g = mk('g', { class: 'edge', 'data-edge': e.id }, gE);
    e.vis = mk('path', { class: 'vis', d: e.d, 'marker-end': 'url(#arr)' }, g);
    if (e.both) e.vis.setAttribute('marker-start', 'url(#arr)');
    const [lx, ly, anchor] = labelSpot(e.m);
    mk('text', { class: 'elabel', x: e.lx ?? lx, y: e.ly ?? ly, 'text-anchor': e.anchor || anchor }, g).textContent = e.label || '';
  });

  const vbW = maxX + 40, vbH = maxY + 20;
  svg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
  svg.style.minWidth = vbW + 'px';
  if (typeof titleSvgLabels === 'function') titleSvgLabels(svg);
  return { node, edge, packets, pointAt };
}
