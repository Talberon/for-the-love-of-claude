/* Animated step-through flow diagram. Paste this whole file, unchanged, into
   the page's script after text.js, terms.js and diagram.js, and paste
   flow.css after diagram.css. Give the page one empty
   <div id="flow-root"></div> in a wide view or container, and call
   initFlow(FLOW) once.

   FLOW holds label, nodes, regions and edges in the format at the top of
   diagram.js, plus scenarios. One edge carries both a call and its reply.
   - scenarios: { id, name, outcome?, tone? = 'ok' | 'refuse' | 'fail', steps };
   - steps:     { edge, reply?, fail?, label?, title, where?, text, code? } for
                a hop, or { at: nodeId, title, where?, text, code? } for work
                inside one node. reply sends the packet back along the edge,
                and fail stops it partway with a break. label is what the
                packet carries; a call defaults to the edge's label. text takes
                `code`, and lines that start with "- " become bullets.
   Share the steps that scenarios have in common with plain JS, such as a
   BASE array spread into each scenario.

   initFlow builds everything inside #flow-root:
   - the scenario switcher, when FLOW.scenarios has more than one scenario;
   - the diagram, drawn by drawDiagram(), and the packet;
   - the sticky inspector, with Prev, Next, the step counter, Play/Pause, Replay
     step and a speed control;
   - the outcome table, when scenarios have an outcome.

   The reader steps with the buttons, the ← and → keys, or by clicking a node
   or an edge, which jumps to the next step that uses it. Any element with
   data-go="<scenario id>,<step number>", such as an article's "Diagram steps
   5–8" link or a quiz's Revisit link, opens that step.

   initFlow returns { go(step index), setScenario(index, step index), shown() }.
   Call shown() when the diagram's view becomes visible, so the current step's
   packet plays. */

function initFlow(FLOW) {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.getElementById('flow-root');
  const view = root.closest('section.view') || root;
  const SC = FLOW.scenarios;
  let sc = 0, step = 0, speed = 1, playing = false, playToken = 0;

  root.innerHTML = `
    <div class="dgrid">
      <div class="dcol">
        <div class="scen" role="group" aria-label="Scenario"></div>
        <div class="dwrap"><svg></svg></div>
        <p class="dhint no-terms">Click a box or an arrow to jump to its step, or use the ← and → keys.</p>
        <table class="outcomes" hidden><thead><tr><th>Scenario</th><th>What the caller gets</th></tr></thead><tbody></tbody></table>
      </div>
      <aside class="insp">
        <div class="ctrl">
          <button type="button" class="prev" aria-label="Previous step">←</button>
          <span class="count" aria-live="polite"></span>
          <button type="button" class="next" aria-label="Next step">→</button>
          <button type="button" class="play">Play</button>
          <button type="button" class="replay">Replay step</button>
          <select class="speed" aria-label="Speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
        </div>
        <div class="ibody"></div>
      </aside>
    </div>`;
  const $ = s => root.querySelector(s);
  const svg = $('svg'), ibody = $('.ibody'), count = $('.count');
  const prevBtn = $('.prev'), nextBtn = $('.next'), playBtn = $('.play'), scen = $('.scen');

  /* ---- Diagram, packet and click targets ---- */
  const { node, edge, packets, pointAt } = drawDiagram(svg, FLOW);
  const mk = (name, attrs, parent) => {
    const n = document.createElementNS(SVGNS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    parent.appendChild(n); return n;
  };
  const pk = mk('g', { class: 'packet', visibility: 'hidden' }, packets);
  const pkRect = mk('rect', { rx: 4, height: 20, y: -10 }, pk);
  const pkText = mk('text', { y: 4, 'text-anchor': 'middle' }, pk);
  const brk = mk('path', { class: 'break', d: 'M-6 -6 L6 6 M6 -6 L-6 6', visibility: 'hidden' }, packets);

  Object.values(edge).forEach(e => {
    mk('path', { class: 'hit', d: e.d }, e.g);
    e.g.addEventListener('click', () => jumpTo(s => s.edge === e.id));
  });
  Object.values(node).forEach(n => {
    n.g.setAttribute('tabindex', '0'); n.g.setAttribute('role', 'button');
    n.g.setAttribute('aria-label', `${n.name}: jump to its next step`);
    const hit = () => jumpTo(s => s.at === n.id || (s.edge && (edge[s.edge].from === n.id || edge[s.edge].to === n.id)));
    n.g.addEventListener('click', hit);
    n.g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hit(); } });
  });

  /* ---- Scenario switcher and outcome table ---- */
  if (SC.length > 1) SC.forEach((x, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = x.name;
    b.addEventListener('click', () => setScenario(i, step)); scen.appendChild(b);
  }); else scen.hidden = true;
  if (SC.length > 1 && SC.some(x => x.outcome)) {
    $('.outcomes tbody').innerHTML = SC.map(x => `<tr><td>${inline(x.name)}</td><td><span class="tag ${x.tone || ''}">${inline(x.outcome || '')}</span></td></tr>`).join('');
    $('.outcomes').hidden = false;
  }

  /* ---- Stepping ---- */
  const steps = () => SC[sc].steps;
  const visible = () => !view.hidden;

  function render(packet) {
    const S = steps(), s = S[step];
    const before = new Set(), after = new Set();
    S.forEach((x, i) => { if (x.edge && i < step) before.add(x.edge); if (x.edge && i > step) after.add(x.edge); });
    Object.values(edge).forEach(e => {
      const cur = s.edge === e.id, past = !cur && before.has(e.id), fut = !cur && !past && after.has(e.id);
      const c = e.g.classList;
      c.toggle('cur', cur); c.toggle('reply', cur && !!s.reply); c.toggle('fail', cur && !!s.fail);
      c.toggle('future', fut); c.toggle('unused', !cur && !past && !fut);
      e.vis.removeAttribute('marker-start'); e.vis.removeAttribute('marker-end');
      const marker = cur ? (s.fail ? 'arrfail' : 'arrcur') : past ? 'arr' : 'arrfut';
      e.vis.setAttribute(cur && s.reply ? 'marker-start' : 'marker-end', `url(#${marker})`);
    });
    const e = s.edge && edge[s.edge];
    const sender = e ? (s.reply ? e.to : e.from) : s.at, receiver = e ? (s.reply ? e.from : e.to) : null;
    const lit = new Set([sender]); if (receiver && !s.fail) lit.add(receiver);
    Object.values(node).forEach(n => n.g.classList.toggle('on', lit.has(n.id)));

    const name = id => node[id].name;
    const route = e ? `${name(sender)} → ${name(receiver)}${s.reply ? ' · reply' : ''}` : `inside ${name(s.at)}`;
    ibody.innerHTML = `<h3>${inline(s.title)}</h3>
      <p class="route"><span class="tag ${s.fail ? 'fail' : 'route'}">${esc(route)}</span></p>
      ${s.where ? `<p class="where no-terms">${inline(s.where)}</p>` : ''}
      <div class="gl">${blocks(s.text)}</div>
      ${s.code ? `<pre><code>${esc(s.code)}</code></pre>` : ''}`;
    if (typeof markTerms === 'function') markTerms(ibody.querySelector('.gl'));
    count.textContent = `Step ${step + 1} of ${S.length}`;
    prevBtn.disabled = step === 0; nextBtn.disabled = step === S.length - 1;
    scen.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === sc)));
    if (packet === 'play' && visible()) playPacket(); else if (packet !== 'none') playPacket(true);
  }

  /* ---- Packet: a call moves from caller to callee, a reply moves back, a failure stops partway ---- */
  let frame = 0, settle = null;
  function stopPacket() { cancelAnimationFrame(frame); if (settle) { const r = settle; settle = null; r(); } }
  function playPacket(still) {
    stopPacket();
    const s = steps()[step];
    brk.setAttribute('visibility', 'hidden');
    if (!s.edge) { pk.setAttribute('visibility', 'hidden'); return Promise.resolve(); }
    const e = edge[s.edge], from = s.reply ? 1 : 0, dir = s.reply ? -1 : 1;
    const to = s.fail ? from + dir * 0.55 : 1 - from;
    const label = s.label || (s.reply ? 'reply' : e.label || '');
    pkText.textContent = label;
    const w = label.length * 6.7 + 16; pkRect.setAttribute('width', w); pkRect.setAttribute('x', -w / 2);
    pk.setAttribute('class', 'packet' + (s.reply ? ' reply' : '') + (s.fail ? ' fail' : ''));
    pk.setAttribute('visibility', 'visible');
    const place = t => { const [x, y] = pointAt(e.m, from + (to - from) * t); pk.setAttribute('transform', `translate(${x},${y})`); };
    const broken = () => {
      if (!s.fail) return;
      const [x, y] = pointAt(e.m, to + dir * 0.08);
      brk.setAttribute('transform', `translate(${x},${y})`); brk.setAttribute('visibility', 'visible');
    };
    if (still || reduced.matches) { place(1); broken(); return Promise.resolve(); }
    const dur = 1100 / speed;
    return new Promise(res => {
      settle = res;
      const t0 = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - t0) / dur);
        place(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        if (t < 1) frame = requestAnimationFrame(tick);
        else { broken(); settle = null; res(); }
      };
      frame = requestAnimationFrame(tick);
    });
  }

  /* ---- Controls ---- */
  function pause() { playing = false; playToken++; playBtn.textContent = 'Play'; }
  function go(i) { pause(); step = Math.max(0, Math.min(i, steps().length - 1)); render('play'); }
  function setScenario(i, at) { pause(); sc = i; step = Math.max(0, Math.min(at ?? step, steps().length - 1)); render('play'); }
  function jumpTo(pred) {
    const S = steps();
    for (let k = 1; k <= S.length; k++) { const i = (step + k) % S.length; if (pred(S[i])) return go(i); }
  }
  async function play() {
    if (playing) return pause();
    playing = true; playBtn.textContent = 'Pause';
    const me = ++playToken;
    if (step === steps().length - 1) { step = 0; render('none'); }
    for (;;) {
      await playPacket();
      if (me !== playToken) return;
      await new Promise(r => setTimeout(r, 700 / speed));
      if (me !== playToken) return;
      if (step >= steps().length - 1) break;
      step++; render('none');
    }
    pause();
  }

  prevBtn.addEventListener('click', () => go(step - 1));
  nextBtn.addEventListener('click', () => go(step + 1));
  playBtn.addEventListener('click', play);
  $('.replay').addEventListener('click', () => { pause(); playPacket(); });
  $('.speed').addEventListener('change', ev => { speed = +ev.target.value; });
  document.addEventListener('keydown', ev => {
    if (!visible() || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.target.closest && ev.target.closest('input, select, textarea')) return;
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(step - 1); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); go(step + 1); }
  });
  document.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('[data-go]');
    if (!a) return;
    ev.preventDefault();
    const [sid, n] = a.dataset.go.split(',');
    const i = SC.findIndex(x => x.id === sid);
    setScenario(i < 0 ? sc : i, (parseInt(n, 10) || 1) - 1);
    if (view.id && location.hash !== '#' + view.id) location.hash = '#' + view.id;
  });

  render('still');
  return { go, setScenario, shown: () => { if (visible()) playPacket(); } };
}
