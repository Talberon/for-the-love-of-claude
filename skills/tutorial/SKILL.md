---
name: tutorial
description: Build a study page for a subject the user names. One private HTML artifact holds an interactive step-through diagram, a five-minute article and a 10-question multiple-choice quiz, all written to the user's tidy-prose rules. Use when the user runs /tutorial, or asks to learn, study or be taught a subject, or wants an explainer with a diagram and a quiz, such as "teach me how X works" or "help me understand the flow of Y". Not for summarizing a branch (use branch-summary) or for one-off questions answered in chat. The skill runs in a subagent that can't see the conversation, so pass the subject, the worked example and anything the page must reflect, such as uncommitted changes, in the argument.
context: fork
agent: general-purpose
background: false
---

# Tutorial

Make one page that teaches a single subject well enough that the reader can pass a quiz on it. The page has three tabs, and each tab has its own job:

1. **Diagram.** The reader walks the mechanism one step at a time and sees what crosses each boundary. It comes first, so the reader has a picture of the whole mechanism before reading about its parts.
2. **Article.** The reader learns the mechanism in five minutes or less, one short page at a time.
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

The house style wins over the Artifact tool's page rules, including its dark-mode guidance.

Start from the template, not from scratch. `~/.claude/skills/tutorial/examples/tutorial.src.html` is a whole tutorial page about an online checkout. Its pasted files handle the tabs, the article's pages, the diagram's drawing and animation, the inspector and the quiz. The diagram files come from the `diagram` skill. You write only the content:

- the masthead, the article pages and the footer, in the markup;
- one concept colour line per concept, at the end of the `<style>`;
- `GLOSS`, `FLOW` and `QUIZ`, in the page data block, whose comments give each format.

Build the page as the Building a page section of `~/.claude/skills/tidy-page/SKILL.md` says, and follow its Look and Concept pills sections. Replace every example concept, colour, glossary entry, node, step and question with ones for your subject.

### 4.1 Page structure

The template has three tabs, Diagram, Article and Quiz, routed on the hash (`#diagram`, `#article`, `#quiz`), so the reader can link straight to the quiz. The page opens on Diagram.

- Give the page a two-to-four-word title naming the subject, such as "Checkout Payment Flow". Put the explanation in the publish `description`.
- Make example values that aren't real look realistic. Ids, timestamps, IPs and version strings are typical examples.
- Put a footer on the page. The footer names the sources and versions you read, and says that the example values are examples.

### 4.2 Article (900–1,300 words)

- Split the article into pages, as the template does. Each page is a `<div class="apage" id="p-<name>" data-title="<label>">` inside the Article view, and `pages.js` adds the page row at the top and the pager at the bottom of each page.
  - The first page holds "In brief" and the concept key, and nothing else.
  - Each later page holds one heading and its section. Keep each page under about 250 words, and split a longer section under two headings.
  - Give each page a `data-title` of two to four words, such as "Charging the card". The page row and the pager show it.
  - Put the "Sources" line on the last page.
- Open with a short "In brief" paragraph that states the whole mechanism in three or four sentences. Follow the paragraph with the concept key from section 4.5.
- Follow the order the mechanism runs in. Use headings that name what happens ("The cart builds the order"), not generic labels ("Overview"). Under each heading, show the row of concept pills for that section (section 4.5).
- Cover the failure paths and the defaults that change behaviour, because those are what readers get wrong.
- Put file names, functions and config keys in `code`. Link each section to its diagram steps with a `data-go` link, such as "Diagram steps 5–8".
- End with a short "Sources" line that names the files, versions or commits, and URLs you read.

### 4.3 Interactive diagram

The diagram shows data and calls moving between systems, so the reader can watch the flow instead of reading it. Draw it to `~/.claude/skills/diagram/SKILL.md`, which this section narrows:

- Choose one of the three step-through forms in the order that skill gives. A static figure isn't enough, whatever the form.
- The template's Diagram tab holds the `#flow-root` and calls `initFlow(FLOW)`. Write `FLOW` to the skill's step and scenario rules.
- Link each article section to its diagram steps, as section 4.2 says.
- Write the step labels and inspector text for a reader who hasn't read the article yet. Explain each term at its first use, or rely on its tooltip.

### 4.4 Quiz (10 questions)

- Each question has four options and exactly one correct answer. Spread the correct answers across A to D.
- Test the mechanism, not trivia. Good questions ask what happens when something fails, where a value comes from, which component decides, or why two similar cases give different results. Ask at most two questions that only recall a name or number.
- Make every distractor plausible, an answer that a reader with a common misconception would pick. Don't use "all of the above" or joke options.
- Give each question an explanation of one to three sentences and a `revisit` pointer to the article section or diagram step.
- The template grades each answer on click, keeps the score bar and the result line, and keeps answers in page state only.

### 4.5 Terms: tooltips and concept pills

Follow `~/.claude/skills/tooltip/SKILL.md` and the Concept pills section of `~/.claude/skills/tidy-page/SKILL.md`. On a tutorial page, those rules apply as follows:

- The Article and Diagram tabs get tooltips. The Quiz tab has none, because the quiz tests whether the reader knows the terms.
- Mark terms in article text and inspector text.
- The concept key goes right after "In brief", and each article heading gets a row of pills.
- In the Diagram tab, concept names are pills in the inspector text only.

## 5. Check before publishing

Reread every piece of text once against tidy-prose, and look especially at step descriptions and quiz explanations. Then check these points:

- The build script reports no problems.
- Every quiz answer matches the article and the diagram. A quiz that contradicts the page is the worst defect this page can have.
- Each "Revisit:" pointer names a step or section that exists in the scenario it refers to. A section link targets the heading's `s-` id, and the page that holds the heading opens.
- The article has one page per heading after "In brief", and every page has a `data-title`.
- The diagram passes the Check section of `~/.claude/skills/diagram/SKILL.md`.
- Every abbreviation in the Article and Diagram tabs has a glossary entry, and every glossary entry is used.
- No sentence lists three or more items inline, apart from the exceptions in the tidy-page Lists rules.
- Each major concept has one colour everywhere on the page, and that colour never matches a semantic or accent colour.

Fix what you find in one pass, then publish.

## 6. Deliver

Publish with the Artifact tool. Run a `quickstart` with intent `other`, then publish the `<name>.html` that the build script wrote. If the Artifact tool isn't available, give the absolute path of that file.

In the chat reply, give these parts:

- the link;
- one line on what each tab covers, with the number of article pages;
- the scenarios the diagram offers;
- any facts you could not verify or version differences you found;
- a note that the page is private until the user shares it.

Don't repeat the page's content.
