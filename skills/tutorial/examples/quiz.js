/* Multiple-choice quiz for a tutorial page.
   Paste this whole file, unchanged, into the page's script after text.js.
   Call initQuiz(QUIZ) once, where QUIZ is the page's question data
   (tutorial.html documents the format), and give the page one empty
   <div id="quiz-root"></div> inside the Quiz view.

   - Each option grades on click. The question locks, the right option turns
     green, a wrong pick turns red, and the explanation and Revisit link show.
   - A sticky bar shows the score, one track segment per question and a
     "Start over" button.
   - Once every question is answered, a result line lists the questions to
     review, each linked to its question.
   - Answers stay in page state only, so a reload starts the quiz again. */

function initQuiz(QUIZ) {
  const root = document.getElementById('quiz-root');
  const LETTERS = 'ABCD';
  let picked;

  function revisit(r) {
    if (!r) return '';
    const attrs = r.go ? `href="#diagram" data-go="${esc(r.go)}"` : `href="${esc(r.href)}"`;
    return `<p class="revisit">Revisit: <a ${attrs}>${inline(r.text)}</a></p>`;
  }

  function build() {
    picked = QUIZ.map(() => null);
    root.innerHTML = `
      <div class="qbar">
        <span class="qscore" aria-live="polite"></span>
        <div class="qtrack" aria-hidden="true">${QUIZ.map(() => '<span></span>').join('')}</div>
        <button type="button" class="qreset">Start over</button>
      </div>
      <ol class="qlist">${QUIZ.map((q, i) => `
        <li class="q" id="q${i + 1}">
          <p class="qq">${inline(q.q)}</p>
          <div class="opts">${q.options.map((o, j) => `<button type="button" class="opt" data-j="${j}"><span class="ql">${LETTERS[j]}</span><span>${inline(o)}</span></button>`).join('')}</div>
          <div class="qexp" hidden></div>
        </li>`).join('')}
      </ol>
      <div class="qresult" hidden></div>`;
    root.querySelectorAll('.q').forEach((li, i) => li.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => answer(i, +b.dataset.j))));
    root.querySelector('.qreset').addEventListener('click', () => { build(); root.scrollIntoView({ block: 'start' }); });
    score();
  }

  function answer(i, j) {
    if (picked[i] !== null) return;
    picked[i] = j;
    const q = QUIZ[i], li = root.querySelector('#q' + (i + 1)), right = j === q.answer;
    li.querySelectorAll('.opt').forEach((b, k) => {
      b.disabled = true;
      if (k === q.answer) b.classList.add('right'); else if (k === j) b.classList.add('wrong');
    });
    const ex = li.querySelector('.qexp');
    ex.innerHTML = `<p class="verdict ${right ? 'ok' : 'fail'}">${right ? 'Correct.' : `Not quite. The answer is ${LETTERS[q.answer]}.`}</p>${blocks(q.why)}${revisit(q.revisit)}`;
    ex.hidden = false;
    score();
  }

  function score() {
    const done = picked.filter(p => p !== null).length;
    const right = picked.filter((p, i) => p === QUIZ[i].answer).length;
    root.querySelector('.qscore').textContent = `${right} right · ${done} of ${QUIZ.length} answered`;
    root.querySelectorAll('.qtrack span').forEach((s, i) => {
      s.className = picked[i] === null ? '' : picked[i] === QUIZ[i].answer ? 'got' : 'missed';
    });
    const res = root.querySelector('.qresult');
    res.hidden = done < QUIZ.length;
    if (res.hidden) return;
    const missed = QUIZ.map((_, i) => i).filter(i => picked[i] !== QUIZ[i].answer);
    const links = missed.map(i => `<a href="#q${i + 1}">${i + 1}</a>`);
    const list = links.length < 2 ? links.join('') : links.slice(0, -1).join(', ') + ' and ' + links[links.length - 1];
    res.innerHTML = missed.length
      ? `<p><strong>You got ${right} of ${QUIZ.length} right.</strong> Review ${missed.length === 1 ? 'question' : 'questions'} ${list}.</p>`
      : `<p><strong>You got all ${QUIZ.length} right.</strong></p>`;
  }

  build();
}
