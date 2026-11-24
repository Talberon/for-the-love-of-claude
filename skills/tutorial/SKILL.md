---
name: tutorial
description: Build a study page for a subject the user names. One private HTML artifact holds a five-minute article, an interactive step-through diagram and a 10-question multiple-choice quiz, all written to the user's tidy-prose rules. Use when the user runs /tutorial, or asks to learn, study or be taught a subject, or wants an explainer with a diagram and a quiz, such as "teach me how X works" or "help me understand the flow of Y". Not for summarizing a branch (use branch-summary) or for one-off questions answered in chat.
---

# Tutorial

Make one page that teaches a single subject well enough that the reader can pass a quiz on it. The page has three parts, and each part has its own job:

1. **Article.** The reader learns the mechanism in five minutes or less.
2. **Interactive diagram.** The reader walks the mechanism one step at a time and sees what crosses each boundary.
3. **Quiz.** The reader checks their understanding, and each wrong answer points back to the part to reread.

The subject is the skill's argument. A subject can be code in the current workspace ("how `authorize()` reaches the PDP"), a system or protocol ("OAuth 2.0 authorization code flow") or a general topic.

## 1. Pin down the subject

- If the user gave no subject, ask for one and stop.
- If the subject is too broad for five minutes ("Kubernetes"), pick the one mechanism the user most likely means, say which one you picked in a single line, and go ahead. Ask only if two readings are equally likely and would produce different pages.
- If the user named a concrete example (a function, a permission, a request), build the whole page around that example. A worked example teaches better than a general description.

## 2. Research from sources, not memory

Every claim on the page must come from something you read in this session.

- **Code in the workspace:** follow the real call path from the entry point through every boundary and back. Read the code that actually runs. For a dependency, read the installed copy in `node_modules` or the lockfile's pinned version, not only the upstream source, and note when the two differ. Record the file and function for each step, the commit or version you read, and the config defaults that change behaviour.
- **Project knowledge:** load any skill whose description covers the subject (for example the `udf-context:*` skills for UDF repos) before reading code, because those skills name the right repos and the known gotchas.
- **Outside the workspace:** use WebSearch and fetched pages. Prefer specs and official docs. Note each source's URL.
- Find the failure paths as well as the happy path. Branches such as "denied", "timed out" or "cache hit" are where most understanding, and most quiz questions, come from.
- For a large code path, you may hand the reading to an Explore agent. Do the writing yourself.

Keep a short list of facts you could not verify. Leave those facts off the page, or mark each one as unverified on the page.

## 3. Write to the tidy-prose rules

Read `~/.claude/skills/tidy-prose/SKILL.md` before writing, and read it fresh each time so later edits carry over. Apply its Length, Word choice and Sentence structure rules to every piece of text on the page: headings, article paragraphs, diagram labels, step titles and descriptions, quiz questions, options and explanations, and the chat reply. The scope and Reporting sections of tidy-prose don't apply here. If the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter rule, the repo's rule wins.

Rules that matter most on this page:
- Give every clause a subject. Step descriptions tend to drop subjects ("Logs the error and returns"). Name the component that acts.
- Name the thing again instead of writing "it", "this" or "that".
- Explain each term the reader may not know the first time it appears, in a short clause.
- Don't use colon-then-reveal sentences or em-dash asides.

## 4. Build the three parts

Load the `artifact-diagramming` skill before drawing. Follow the Artifact tool's own page rules for theming, layout and fonts.

### Article (900–1,300 words)

- Open with a short "In brief" paragraph that states the whole mechanism in three or four sentences.
- Follow the order the mechanism runs in. Use headings that name what happens ("The PEP builds the request"), not generic labels ("Overview").
- Cover the failure paths and the defaults that change behaviour, because those are what readers get wrong.
- Put file names, functions and config keys in `code`. Link each section to its diagram steps ("Steps 5–8").
- End with a short "Sources" line: the files, versions or commits, and URLs you read.

### Interactive diagram

The reader follows things visually. The diagram should show data and calls moving between systems, so the reader can watch the flow instead of reading it. Choose the form in this order:

1. **Animated flow diagram (the default).** Draw each system or component as a node placed in space, with edges for the paths calls and data take between nodes. For the current step, animate a packet travelling along the edge from caller to callee, labelled with what it carries, such as `POST /evaluation` or `{ decision: true }`. A reply travels back along the same edge in a different style. A failure is a packet that stops partway with a visible break. Nodes light up while they're working. Draw it as inline SVG from a data array in script, and animate with `requestAnimationFrame` or the Web Animations API.
2. **3D node-based relationship diagram.** Use this form when the subject is more about how many parts connect than about one ordered path, such as a platform's services or a data model. Use three.js from jsDelivr, pinned to `three@0.147.0` (`build/three.min.js`, then `examples/js/controls/OrbitControls.js`), which still ships the non-module builds. Let the reader orbit, zoom and reset the view. Keep node labels as HTML overlays positioned from the 3D coordinates each frame, so the labels stay sharp and readable. Stepping still works the same way: packets travel along the 3D edges for each step.
3. **State diagram.** Use this form only when the subject really is a set of states and transitions, such as a lifecycle or a protocol state machine. Animate the token moving from state to state.

Whatever the form, the diagram must show the mechanism in motion. A static picture with numbered labels isn't enough.

- **Layout:** put the diagram on the left and a step inspector on the right, side by side. Make the inspector sticky, with its own scroll when the text is long. Below about 1000px wide, stack the inspector under the diagram. Let the diagram scroll sideways in its own box instead of shrinking text below about 11px.
- **Stepping:** the current step's edge and nodes are highlighted, past edges stay solid, and future edges are faded. Put the Prev and Next buttons and a "step n of N" counter at the top of the inspector. Also step with the ← and → keys and by clicking any node or edge. Each step plays its packet animation once when the reader arrives on the step, and a "Replay step" control plays it again.
- **Play mode:** a Play/Pause button runs the whole scenario as a continuous pipeline, with packets moving hop by hop and the inspector following along. Pause on the step the reader stopped on. Offer a speed control, such as 0.5×, 1× and 2×.
- **Reduced motion:** when `prefers-reduced-motion` is set, don't move packets. Show the packet resting at the end of its edge and highlight the edge instead.
- **Inspector content for each step:** a title, a pill showing "A → B", "A → B · reply" or "inside A", the file and function (or the spec section), two or three short paragraphs, and one code panel with the real payload, snippet or log record crossing that step.
- **Scenarios:** add a switcher with two to four scenarios when the mechanism branches, such as success, a policy refusal and a dependency failure. Each scenario changes the steps that differ. Use the same semantic colours throughout: one for success, one for refusal, one for failure. Switching scenario keeps the reader on the same step when that step exists in both scenarios.
- **Boundaries:** shade the region that runs in one process or trust zone, and label the shaded region.
- Label every edge with what travels along it, such as `POST /access/v1/evaluation` or `200 { decision: false }`. Show the current step's label on its packet, and keep the other labels quieter so the moving packet stands out.
- Below the diagram, add a short outcome table when the scenarios end in different results, such as one status code per scenario.

### Tooltips for terms and abbreviations

In the Article and Diagram tabs, give every technical term and abbreviation a tooltip with a short definition, such as PEP, PDP, OPA, JWT, AuthZEN or obligation. The Quiz tab has no tooltips, because the quiz tests whether the reader knows the terms.

- Keep the definitions in one glossary object in the page script, keyed by term. Each definition is one or two sentences written to tidy-prose. For an abbreviation, the definition starts with the expanded name, as in "Policy Decision Point. The service that ..."
- Mark every occurrence in article text and inspector text, not only the first. The reader may open any step first.
- Mark a term with a dotted underline. Show the tooltip on hover, on keyboard focus and on tap, so it works on touch screens, where the `title` attribute does nothing. Make each marked term focusable (`tabindex="0"`), link it to its tooltip with `aria-describedby`, and let Escape or a tap elsewhere close it.
- Keep each tooltip inside the viewport. Flip it above or below the term, and narrow it at phone width.
- In the SVG, add a `<title>` child to each node and to each label that contains a glossary term, so the browser shows the definition on hover. In a 3D diagram, give the HTML label overlays the same tooltips as the article.
- Inside code panels, don't mark terms. Code stays exactly as it appears in the source.

### Quiz (10 questions)

- Each question has four options and exactly one correct answer. Spread the correct answers across A to D.
- Test the mechanism, not trivia. Good questions ask what happens when something fails, where a value comes from, which component decides, or why two similar cases give different results. Ask at most two questions that only recall a name or number.
- Make every distractor plausible: an answer a reader with a common misconception would pick. Don't use "all of the above" or joke options.
- Grade on click. Lock the question, colour the right and wrong options, and show an explanation of one to three sentences plus a "Revisit:" pointer to the article section or diagram step.
- Show a sticky score bar with a ten-segment progress track and a "Start over" button. Show a short result line after all ten answers, and list the questions to review.
- Keep answers in page state only. Don't save them to storage.

### Page structure

- Use one page with three tabs: Article, Diagram and Quiz. Route the tabs on the hash (`#article`, `#diagram`, `#quiz`) so the reader can link straight to the quiz. Open on Article.
- Give the page a two-to-four-word title naming the subject, such as "PDP Authorization Flow". Put the explanation in the publish `description`.
- Example values that aren't real, such as ids, timestamps, IPs and version strings, must look realistic. Say in the footer that they are examples.
- The footer names the sources and versions you read.

## 5. Check before publishing

Reread every piece of text once against tidy-prose, and look especially at step descriptions and quiz explanations. Then check:
- Every quiz answer matches the article and the diagram. A quiz that contradicts the page is the worst defect this page can have.
- Each "Revisit:" pointer names a step or section that exists in the scenario it refers to.
- Each scenario's steps are numbered consecutively and end with what the caller receives.
- Every abbreviation in the Article and Diagram tabs has a glossary entry, and no glossary entry goes unused.

Fix what you find in one pass, then publish.

## 6. Deliver

Publish with the Artifact tool. That means a `quickstart` with intent `other`, then writing the HTML to the scratchpad and publishing it. If the Artifact tool isn't available, write a self-contained `.html` file to the scratchpad and give its absolute path.

In the chat reply, give the link, one line on what each part covers, the scenarios the diagram offers, and any facts you could not verify or version differences you found. Say that the page is private until the user shares it. Don't repeat the page's content.
