/* Tasklist engine: builds the pipeline diagram, the criteria, the reads and
   the stage-grouped task list from the page data, and saves ticks for
   everyone through the db capability, with this browser's storage as a
   fallback. Paste it whole and unchanged after text.js, terms.js and
   diagram.js; it runs as soon as it's pasted. tasklist.src.html documents the page data. */

let checked = Object.fromEntries(TASKS.map(t => [t.id, t.status === 'done']));
let dbRef = null;

const NS = 'http://www.w3.org/2000/svg';
// Escapes the text and renders each `code` span as inline code.
const md = s => inline(s);

// Splits a leading `[Updated <day> <Month>] ` marker off an item: { date: '4 December' or null, text }.
const UPD = /^\[Updated (\d+ [A-Za-z]+)\] /;
const splitUpd = s => { const m = UPD.exec(s); return m ? { date: m[1], text: s.slice(m[0].length) } : { date: null, text: s }; };
const MONTHS = 'janfebmaraprmayjunjulaugsepoctnovdec';
const dateRank = d => { const [day, month] = d.split(' '); return MONTHS.indexOf(month.slice(0, 3).toLowerCase()) * 40 + Number(day); };
// Renders one subpane per date, newest first, each labelled once with the short date, such as "Updated 4 Dec".
// groups maps a date to the items that changed on it; render turns those items into HTML.
const updPanes = (groups, render) => [...groups].sort((a, b) => dateRank(b[0]) - dateRank(a[0]))
  .map(([date, items]) => { const [day, month] = date.split(' ');
    return `<div class="upd-pane"><span class="tag upd" title="Updated ${esc(date)}">Updated ${day} ${esc(month.slice(0, 3))}</span>${render(items)}</div>`; }).join('');
// Sorts items into those with no marker and, by date, those with one. Markers are stripped.
function byUpd(items) {
  const plain = [], groups = new Map();
  for (const it of items) {
    const { date, text } = splitUpd(it.text);
    if (!date) { plain.push(it); continue; }
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push({ ...it, text });
  }
  return { plain, groups };
}

let diagram;
function buildDiagram() {
  diagram = drawDiagram(document.getElementById('flow'), {
    label: DIAGRAM_LABEL, regions: REGIONS, edges: EDGES,
    nodes: STAGES.map(s => ({ ...s, w: W, h: H, note: '', desc: 'jump to its tasks' })),
  });
  for (const s of STAGES) {
    const g = diagram.node[s.id].g, box = g.querySelector('rect.box');
    const clip = document.createElementNS(NS, 'clipPath'); clip.id = 'clip-' + s.id;
    clip.innerHTML = `<rect x="${s.x}" y="${s.y}" width="${W}" height="${H}" rx="8"/>`;
    const fill = document.createElementNS(NS, 'rect');
    for (const [k, v] of Object.entries({ class: 'fill', 'clip-path': `url(#clip-${s.id})`, x: s.x, y: s.y, width: 0, height: H })) fill.setAttribute(k, v);
    box.after(clip, fill);
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'link');
    const go = () => { const el = document.getElementById('stage-' + s.id); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };
    g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }
}

function linesHtml(lines) {
  let out = '', list = [];
  const flush = () => { if (list.length) { out += '<ul class="why">' + list.map(x => `<li>${md(x)}</li>`).join('') + '</ul>'; list = []; } };
  for (const { bullet, text } of lines) {
    if (bullet) list.push(text);
    else { flush(); out += `<p>${md(text)}</p>`; }
  }
  flush();
  return out;
}

function whyHtml(text) {
  const lines = text.split('\n').filter(l => l.trim())
    .map(l => l.startsWith('- ') ? { bullet: true, text: l.slice(2) } : { bullet: false, text: l.trim() });
  const { plain, groups } = byUpd(lines);
  return linesHtml(plain) + updPanes(groups, linesHtml);
}

const scopePill = t => !t.scope ? '' : t.scope === 'after-mvp'
  ? '<span class="tag st" style="--c:var(--todo);--bgc:var(--todo-soft)" title="Deferred until after the MVP">after MVP</span>'
  : '<span class="tag st" style="--c:var(--decide);--bgc:var(--decide-soft)" title="Decide whether the MVP needs this task">deferrable</span>';
const scopeNote = t => t.scope ? `<p><strong>${t.scope === 'after-mvp' ? 'After the MVP.' : 'Deferrable.'}</strong> ${md(t.scopeNote || '')}</p>` : '';
// Each follow-up is { party, text }; a plain string, from an older page, has no party.
const fuItem = f => typeof f === 'string' ? { text: f } : f;
const fuList = items => items.length ? `<ul>${items.map(f => `<li>${f.party ? `<strong>${esc(f.party)}:</strong> ` : ''}${md(f.text)}</li>`).join('')}</ul>` : '';
const followups = t => { if (!t.followups?.length) return '';
  const { plain, groups } = byUpd(t.followups.map(fuItem));
  return `<div class="followups"><h3>Follow up outside this repo</h3>${fuList(plain)}${updPanes(groups, fuList)}</div>`; };

function buildTasks() {
  const main = document.getElementById('stages');
  for (const s of STAGES) {
    const sec = document.createElement('section');
    sec.className = 'stage'; sec.id = 'stage-' + s.id;
    sec.innerHTML = `<h2>${esc(s.name)} <small id="sc-${s.id}"></small></h2>`;
    for (const t of TASKS.filter(t => t.stage === s.id)) {
      const [label, c, bgc] = S[t.status];
      const div = document.createElement('div');
      div.className = 'task' + (t.scope === 'after-mvp' ? ' later' : t.scope ? ' deferrable' : ''); div.id = 'task-' + t.id; div.style.setProperty('--c', c);
      div.innerHTML = `<input type="checkbox" id="cb-${t.id}" autocomplete="off">
        <label class="title" for="cb-${t.id}">${md(t.title)}</label>
        <div class="meta"><code class="slug" title="Label for this task">${t.id}</code><span class="tag st" style="--c:${c};--bgc:${bgc}">${label}</span><span class="acref no-terms">criteria ${t.ac.join(', ')}</span>${scopePill(t)}</div>
        <details><summary>Why, and where to look</summary><div class="body">${scopeNote(t)}${whyHtml(t.why)}${followups(t)}<ul>${t.hints.map(h => `<li>${h}</li>`).join('')}</ul></div></details>`;
      div.querySelector('input').addEventListener('change', e => { checked[t.id] = e.target.checked; update(); save(); });
      sec.appendChild(div);
    }
    main.appendChild(sec);
  }
  const acl = document.getElementById('aclist');
  AC.forEach((txt, i) => { const li = document.createElement('li'); li.id = 'ac-' + (i + 1); li.innerHTML = `<span class="dot no-terms">${i + 1}</span><span class="txt">${md(txt)}</span>`; acl.appendChild(li); });
  // The aside lists the tasks with follow-ups under each party, in PARTIES order, then any party PARTIES leaves out.
  const fuItems = TASKS.flatMap(t => (t.followups || []).map(f => ({ task: t, party: fuItem(f).party || 'Others' })));
  const order = typeof PARTIES === 'undefined' ? [] : PARTIES;
  document.getElementById('fulist').innerHTML = [...new Set([...order, ...fuItems.map(f => f.party)])].map(party => {
    const tasks = [...new Set(fuItems.filter(f => f.party === party).map(f => f.task))];
    return tasks.length ? `<li class="fu-party"><strong>${esc(party)}</strong><ul>${tasks.map(t => `<li><a href="#task-${t.id}">${md(t.title)}</a></li>`).join('')}</ul></li>` : '';
  }).join('');
  document.getElementById('fucard').hidden = !fuItems.length;
}

function renderReads() {
  const ul = document.getElementById('reads'); ul.innerHTML = '';
  for (const r of READS) {
    const li = document.createElement('li');
    li.innerHTML = r.url ? `<a href="${esc(r.url)}">${esc(r.title)}</a>: ${md(r.what)}` : `<strong>${esc(r.title)}</strong>: ${md(r.what)}`;
    ul.appendChild(li);
  }
}

function update() {
  let done = 0;
  const full = {};
  for (const s of STAGES) {
    const list = TASKS.filter(t => t.stage === s.id), n = list.filter(t => checked[t.id]).length;
    done += n; full[s.id] = n === list.length;
    const g = diagram.node[s.id].g;
    g.querySelector('.fill').setAttribute('width', list.length ? (W * n / list.length) : 0);
    g.querySelector('.nt').textContent = `${n} / ${list.length} done`;
    g.classList.toggle('done', full[s.id]);
    document.getElementById('sc-' + s.id).textContent = `${n} of ${list.length} done`;
  }
  for (const e of Object.values(diagram.edge)) { const live = full[e.from] && full[e.to]; e.g.classList.toggle('done', live); e.vis.setAttribute('marker-end', live ? 'url(#arrok)' : 'url(#arr)'); }
  for (const t of TASKS) { document.getElementById('cb-' + t.id).checked = !!checked[t.id]; document.getElementById('task-' + t.id).classList.toggle('checked', !!checked[t.id]); }
  AC.forEach((_, i) => {
    const list = TASKS.filter(t => t.ac.includes(i + 1)), n = list.filter(t => checked[t.id]).length;
    const li = document.getElementById('ac-' + (i + 1));
    li.classList.toggle('met', n === list.length); li.classList.toggle('some', n > 0 && n < list.length);
    li.title = `${n} of ${list.length} linked tasks done`;
  });
  document.getElementById('count').textContent = `${done} of ${TASKS.length} tasks done`;
  document.getElementById('meterfill').style.width = (100 * done / TASKS.length) + '%';
}

function setSync(msg) { document.getElementById('sync').textContent = msg; }

let saving = Promise.resolve();
function save() {
  const snapshot = { ...checked };
  try { localStorage.setItem(DOC, JSON.stringify(snapshot)); } catch (e) {}
  if (!dbRef) return;
  saving = saving.then(() => dbRef.set({ checked: snapshot })).then(() => setSync('Saved'), () => setSync('The page couldn’t save. Your ticks are kept in this browser only.'));
}

buildDiagram(); buildTasks(); renderReads();
markTerms(document.querySelector('.wrap'));
try { const local = JSON.parse(localStorage.getItem(DOC) || 'null'); if (local) checked = { ...checked, ...local }; } catch (e) {}
update();
// A browser that restores form state on reload or back-navigation overwrites the boxes after this script runs, so redraw them from the saved ticks.
window.addEventListener('pageshow', update);
setSync('Saved in this browser');

(async () => {
  const db = await window.claude?.use?.('db');
  if (!db) { setSync('Saved in this browser only'); return; }
  dbRef = db.doc(DOC);
  const timer = setTimeout(() => setSync('The saved progress can’t be loaded yet'), 10000);
  dbRef.onSnapshot(snap => {
    if (!snap.metadata?.fromCache) clearTimeout(timer);
    const data = snap.exists ? snap.data() : null;
    if (data && data.checked && typeof data.checked === 'object') {
      for (const t of TASKS) if (typeof data.checked[t.id] === 'boolean') checked[t.id] = data.checked[t.id];
      update();
    }
    setSync(snap.metadata?.hasPendingWrites ? 'Saving…' : 'Saved');
  }, () => { clearTimeout(timer); setSync('Saved in this browser only'); });
})();
