---
name: tutorial
description: Build a study page for a subject the user names. One private HTML artifact holds a five-minute article, an interactive step-through diagram and a 10-question multiple-choice quiz, all written to the user's tidy-prose rules. Use when the user runs /tutorial, or asks to learn, study or be taught a subject, or wants an explainer with a diagram and a quiz, such as "teach me how X works" or "help me understand the flow of Y". Not for summarizing a branch (use branch-summary) or for one-off questions answered in chat. The skill runs in a subagent that can't see the conversation, so pass the subject, the worked example and anything the page must reflect, such as uncommitted changes, in the argument.
context: fork
agent: general-purpose
background: false
---

# Tutorial

Make one page that teaches a single subject well enough that the reader can pass a quiz on it. The page has three tabs, and each tab has its own job:

1. **Article.** The reader learns the mechanism in five minutes or less.
2. **Diagram.** The reader walks the mechanism one step at a time and sees what crosses each boundary.
3. **Quiz.** The reader checks their understanding, and each wrong answer points back to the part to reread.

The subject is the skill's argument. A subject can be code in the current workspace ("how `checkout()` reaches the payment gateway"), a system or protocol ("OAuth 2.0 authorization code flow") or a general topic.

## 1. Pin down the subject

- If the argument names no subject, stop and report that the page needs one.
- If the subject is too broad for five minutes ("Kubernetes"), pick the one mechanism the user most likely means, go ahead, and name the mechanism you picked in the report.
- If the user named a concrete example (a function, a permission, a request), build the whole page around that example. A worked example teaches better than a general description.

## 2. Research from sources, not memory

Every claim on the page must come from something you read in this session.

- **Project knowledge:** before reading code, load any skill whose description covers the subject, such as a skill that documents the repo's architecture. Those skills name the right repos and the known gotchas.
- **Code in the workspace:** follow the real call path from the entry point through every boundary and back, and read the code that actually runs. For a dependency, read the installed copy in `node_modules` or the lockfile's pinned version, not only the upstream source, and note when the two differ. Record the file and function for each step, the commit or version you read, and the config defaults that change behaviour.
- **Outside the workspace:** use WebSearch and fetched pages, and prefer specs and official docs. Note each source's URL.
- **Failure paths:** find the failure paths as well as the happy path. Branches such as "denied", "timed out" or "cache hit" are where most understanding, and most quiz questions, come from.
- **Delegation:** for a large code path, you may hand the reading to an Explore agent. Do the writing yourself.

Keep a short list of facts you could not verify. Leave each such fact off the page, or mark it as unverified on the page.

## 3. Write to the tidy-prose rules

Read `~/.claude/skills/tidy-prose/SKILL.md` before writing, and read it fresh each time so later edits carry over. Apply its Length, Word choice and Sentence structure rules to every piece of text on the page, from headings and diagram labels to quiz options and explanations, and to the chat reply. The scope and Reporting sections of tidy-prose don't apply here. If the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter rule, the repo's rule wins.

These rules matter most on this page:

- Give every clause a subject. Step descriptions tend to drop subjects ("Logs the error and returns"), so name the component that acts.
- Name the thing again instead of writing "it", "this" or "that".
- Explain each term the reader may not know in a short clause the first time the term appears. The glossary tooltips in section 4.5 come on top of that clause.
- Don't write colon-then-reveal sentences or em-dash asides.
- Write lists to the Lists rules in the Writing section of `~/.claude/skills/tidy-page/SKILL.md`. Those rules cover the article, the inspector paragraphs, the quiz explanations and the chat reply.

## 4. Build the page

Load the `artifact-diagramming` skill before drawing. Follow the Artifact tool's page rules for layout, except where the house style differs. The house style wins, including over the Artifact tool's dark-mode guidance.

The house style lives with the `tidy-page` skill. Read these files before you build, and start from their code rather than writing the style from scratch:

| File | What it holds |
|---|---|
| `~/.claude/skills/tidy-page/SKILL.md` | The style rules, in the Look, Tooltips and Concept pills sections, and how to use each file, under Starting snippets |
| `~/.claude/skills/tidy-page/examples/house-style.css` | The shared tokens, type, spacing, pills, tooltip and status tags. Paste it whole |
| `~/.claude/skills/tidy-page/examples/study-page.css` | The tabs, article column, concept colours and the animated diagram's nodes and edges |
| `~/.claude/skills/tidy-page/examples/terms.js` | The code that marks terms and pills, fills pill rows, titles SVG labels and runs the tooltip. Paste it whole |
| `~/.claude/skills/tidy-page/examples/arrowheads.js` | The diagram's arrowhead markers |
| `~/.claude/skills/tidy-page/examples/markup.html` | The "In brief" summary with the concept key, a section heading with its pill row, the tooltip container and the page script that marks terms |

The snippets come from a tutorial page about an online checkout. Replace the example concepts, `--c-*` colour pairs and `GLOSS` entries with ones for your subject.

### 4.1 Page structure

- Use one page with three tabs: Article, Diagram and Quiz. Route the tabs on the hash (`#article`, `#diagram`, `#quiz`) so the reader can link straight to the quiz. Open on Article.
- Put the Article and the Quiz in the house style's reading column, and the Diagram, with its inspector and outcome table, in the wide column.
- Give the page a two-to-four-word title naming the subject, such as "Checkout Payment Flow". Put the explanation in the publish `description`.
- Make example values that aren't real look realistic. Ids, timestamps, IPs and version strings are typical examples.
- Put a footer on the page. The footer names the sources and versions you read, and says that the example values are examples.

### 4.2 Article (900–1,300 words)

- Open with a short "In brief" paragraph that states the whole mechanism in three or four sentences. Follow the paragraph with the concept key from section 4.5.
- Follow the order the mechanism runs in. Use headings that name what happens ("The cart builds the order"), not generic labels ("Overview"). Under each heading, show the row of concept pills for that section (section 4.5).
- Cover the failure paths and the defaults that change behaviour, because those are what readers get wrong.
- Put file names, functions and config keys in `code`. Link each section to its diagram steps ("Steps 5–8").
- End with a short "Sources" line that names the files, versions or commits, and URLs you read.

### 4.3 Interactive diagram

The diagram shows data and calls moving between systems, so the reader can watch the flow instead of reading it. A static picture with numbered labels isn't enough, whatever the form. Choose the form in this order:

1. **Animated flow diagram (the default).** Draw each system or component as a node placed in space, with edges for the paths calls and data take between nodes. For the current step, animate a packet travelling along the edge from caller to callee, labelled with what the packet carries, such as `POST /evaluation` or `{ decision: true }`. A reply travels back along the same edge in a different style. A failure is a packet that stops partway with a visible break. Nodes light up while they're working. Draw the diagram as inline SVG from a data array in script, and animate with `requestAnimationFrame` or the Web Animations API.
2. **3D node-based relationship diagram.** Use this form when the subject is more about how many parts connect than about one ordered path, such as a platform's services or a data model. Load three.js from jsDelivr, pinned to `three@0.147.0` (`build/three.min.js`, then `examples/js/controls/OrbitControls.js`), because that version still ships the non-module builds. Let the reader orbit, zoom and reset the view. Draw node labels as HTML overlays positioned from the 3D coordinates each frame, so the labels stay sharp. Stepping works the same way, with packets travelling along the 3D edges.
3. **State diagram.** Use this form only when the subject really is a set of states and transitions, such as a lifecycle or a protocol state machine. Animate a token moving from state to state.

Every form follows these rules:

- **Layout:** put the diagram on the left and a step inspector on the right. Make the inspector sticky, with its own scroll when the text is long. Below about 1000px wide, stack the inspector under the diagram. Let the diagram scroll sideways in its own box instead of shrinking text below about 11px.
- **Stepping:** highlight the current step's edge and nodes, keep past edges solid and fade future edges. Put the Prev and Next buttons and a "step n of N" counter at the top of the inspector. The reader can also step with the ← and → keys and by clicking any node or edge. Each step plays its packet animation once when the reader arrives on the step, and a "Replay step" control plays the animation again.
- **Play mode:** a Play/Pause button runs the whole scenario as a continuous pipeline, with packets moving hop by hop and the inspector following along. Pause stays on the step the reader stopped on. Offer a speed control, such as 0.5×, 1× and 2×.
- **Reduced motion:** when `prefers-reduced-motion` is set, don't move packets. Show the packet resting at the end of its edge and highlight the edge instead.
- **Inspector:** for each step, show these parts:
  - a title;
  - a pill showing "A → B", "A → B · reply" or "inside A";
  - the file and function, or the spec section;
  - two or three short paragraphs;
  - one code panel with the real payload, snippet or log record crossing that step.
- **Scenarios:** when the mechanism branches, add a switcher with two to four scenarios, such as success, a policy refusal and a dependency failure. Each scenario changes only the steps that differ. Switching scenario keeps the reader on the same step when that step exists in both scenarios.
- **Edge labels:** show the current step's label on its packet, and keep the other labels quieter so the moving packet stands out.
- **Outcome table:** when the scenarios end in different results, add a short table below the diagram, such as one status code per scenario.

The diagram also follows the Diagram rules in the Look section of `~/.claude/skills/tidy-page/SKILL.md`: its palette, arrowheads, edge labels and shaded regions.

### 4.4 Quiz (10 questions)

- Each question has four options and exactly one correct answer. Spread the correct answers across A to D.
- Test the mechanism, not trivia. Good questions ask what happens when something fails, where a value comes from, which component decides, or why two similar cases give different results. Ask at most two questions that only recall a name or number.
- Make every distractor plausible, an answer that a reader with a common misconception would pick. Don't use "all of the above" or joke options.
- Grade on click. Lock the question, colour the right and wrong options, and show an explanation of one to three sentences plus a "Revisit:" pointer to the article section or diagram step.
- Show a sticky score bar with a ten-segment progress track and a "Start over" button. After all ten answers, show a short result line and list the questions to review.
- Keep answers in page state only. Don't save them to storage.

### 4.5 Terms: tooltips and concept pills

Follow the Tooltips and Concept pills sections of `~/.claude/skills/tidy-page/SKILL.md`. On a tutorial page, those rules apply as follows:

- The Article and Diagram tabs get tooltips. The Quiz tab has none, because the quiz tests whether the reader knows the terms.
- Mark terms in article text and inspector text.
- The concept key goes right after "In brief", and each article heading gets a row of pills.
- In the Diagram tab, concept names are pills in the inspector text only.

## 5. Check before publishing

Reread every piece of text once against tidy-prose, and look especially at step descriptions and quiz explanations. Then check these points:

- The page's script parses. Extract it to the scratchpad and run `node --check`.
- Every quiz answer matches the article and the diagram. A quiz that contradicts the page is the worst defect this page can have.
- Each "Revisit:" pointer names a step or section that exists in the scenario it refers to.
- Each scenario's steps are numbered consecutively and end with what the caller receives.
- Every abbreviation in the Article and Diagram tabs has a glossary entry, and every glossary entry is used.
- No sentence lists three or more items inline, apart from the exceptions in the tidy-page Lists rules.
- Each major concept has one colour everywhere on the page, and that colour never matches a semantic or accent colour.

Fix what you find in one pass, then publish.

## 6. Deliver

Publish with the Artifact tool. Run a `quickstart` with intent `other`, write the HTML to the scratchpad, then publish the file. If the Artifact tool isn't available, write a self-contained `.html` file to the scratchpad and give its absolute path.

In the chat reply, give these parts:

- the link;
- one line on what each tab covers;
- the scenarios the diagram offers;
- any facts you could not verify or version differences you found;
- a note that the page is private until the user shares it.

Don't repeat the page's content.
