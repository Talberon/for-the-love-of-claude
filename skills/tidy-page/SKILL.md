---
name: tidy-page
description: Patch an existing artifact or HTML page so it follows the user's house style. The house style is Helvetica, one beige pastel theme, roomy spacing, tinted code, a light high-contrast diagram, bullet lists, tidy-prose wording, glossary tooltips and, on pages that explain a mechanism, colour-coded concept pills. Use when the user runs /tidy-page, or asks to tidy, restyle or apply the style guide or house style to a page, or to make a page match the tutorials, even if they don't name this skill. Not for building a new study page (use tutorial) or for prose in code, comments and docs (use tidy-prose).
---

# Tidy page

Patch an existing page so it matches the house style. This file and the `examples/` folder define the house style, and the `tutorial` skill builds its pages to the same style. Change how the page looks and reads, never what the page says or does. The page is whatever the user names: a claude.ai artifact link, a page published earlier in this conversation, or a local `.html` file.

## Starting snippets

Don't rebuild the style from scratch. The `examples/` folder next to this file holds the house style as code. Every house-style page, and every skill that builds one, uses these files:

| File | What it holds | How to use it |
|---|---|---|
| `examples/house-style.css` | The tokens for every colour, font and diagram value, base type and spacing, tinted code, term and pill styles, the tooltip, status tags, reduced motion and narrow-screen rules | Paste it whole and unchanged into the page's `<style>`, then add the page's own rules after it |
| `examples/terms.js` | The glossary tooltips: marking terms and pills in text, pill rows, `<title>`s for SVG labels, and the accessible tooltip | Paste it whole and unchanged into the page's script, after the page's `GLOSS` |
| `examples/study-page.css` | Tabs, the article column, the concept key and pill rows, the concept colours, and the animated flow diagram's nodes and edges | Paste it after `house-style.css` on a page with tabs, concept pills or an animated diagram. Replace the example `--c-*` concept colours |
| `examples/arrowheads.js` | Arrowhead markers coloured from the tokens, for a diagram that script builds | Adapt it to the page's diagram |
| `examples/markup.html` | The opening summary with the concept key, a section heading with its pill row, the tooltip container, and a page script that defines `GLOSS`, pastes `terms.js` and marks the page | Copy the patterns the page needs |

The example subject is an online checkout, with six concepts from gateway to receipt. A published page must be one self-contained file, so paste the files in when you write the page. Don't link to them.

Read the files you need before you edit the page, then adapt them:

- **Keep the shared files whole.** Don't edit `house-style.css` or `terms.js` inside a page. If a page needs a different value, override it in the page's own rules after the pasted file. If every page needs the change, change the file in this folder.
- **Keep the page's own structure.** Rename selectors in `study-page.css` and `markup.html` to match the page's elements, ids and class names, rather than renaming the page's elements to match the snippets.
- **Replace the example content.** The concept ids, the `--c-*` colour pairs and the `GLOSS` entries belong to the example page. Write new ones for the page you're patching.
- **Merge, don't stack.** Where the page already has tooltip or glossary code, replace that code with `terms.js`, rather than adding a second copy beside it.

## 1. Get the page and keep the original

- **A claude.ai link:** read it with the Artifact tool (`action: "read"`). When the result saves the HTML to a file, read that file in full, because a publish to the link is refused until you have. Start from that live version, not from an older local copy.
- **Who can edit:** if the read doesn't say the user can edit ("writer"), publish the result as a new artifact and say so.
- **A local file:** read it in full.
- **Backup:** before you change anything, copy the original to the scratchpad as `<name>.v<N>.html`, where `<N>` is the next unused number. Give that path in the reply.

## 2. Decide what applies

Pick the rules that fit the kind of page:

- **Every page** gets the Look rules (section 3), the writing rules (section 4) and the tooltip rules (section 5).
- **A page that explains a mechanism** gets concept pills (section 6). Tutorials, explainers and design write-ups are examples. A checklist, a dashboard, a form or a tool doesn't, because its parts aren't concepts the reader follows from section to section.
- **A page with a drawn diagram** gets the diagram palette (section 3). A drawn diagram means an SVG, a canvas or a 3D scene.

**Don't change** any of these:
- facts, numbers, data, scenarios or quiz answers;
- the page's structure, interactions, element `id`s or hash routes;
- storage keys or declared capabilities.

**Headings:** keep headings unless tidy-prose requires a change. If you change one, update every link, anchor and pointer that names it, such as a quiz's "Revisit:" line.

If the user asked for only part of this, such as the look or the wording, do only that part.

## 3. Look

These rules override the Artifact tool's default theming, including its dark-mode guidance. The page has one light theme and no dark theme. A viewer whose system is set to dark sees the same palette.

- **Theme:** use the tokens in `examples/house-style.css`. They give one soft pastel palette: a warm beige background, cream panels, warm dark text and a brown accent.
  - Define every colour as a token on `:root`, and set `color-scheme: light`. The page's own colours, such as concept colours or extra status colours, go in a second `:root` block after the pasted file.
  - Remove the page's `prefers-color-scheme: dark` and `[data-theme="dark"]` blocks.
  - Keep `body` on an explicit token background.
- **Fonts:** set headings and body text in Helvetica, with the stack `"Helvetica Neue", Helvetica, Arial, sans-serif`. Set code in a monospace face such as IBM Plex Mono from Google Fonts. Helvetica can't load from Google Fonts, so the page relies on the viewer's system font. Drop any Google Fonts the page no longer uses.
- **Spacing:** set body text at a line height of about 1.8, with about 16px between paragraphs and 4px between bullets. Give dense panels, explanations and tooltips a line height of at least 1.6.
- **Layout:** centre each view's content. Put reading text in a column of about 96 characters, and wide content such as a diagram in a column of up to about 1,200px. Keep every view centred the same way.
- **Code:** give inline code and code panels the `--code-bg` tint, a deeper tan than the page background, so code stands out from prose.
- **Semantic colours:** where the page shows success, refusal or failure, use one colour for each, the same everywhere on the page.
- **Status labels and pills:** draw small labels as inline highlights with no border, outline or underline. The fill is the colour's tint, a little deeper than the pale tint. The text is the full colour and stays readable on the fill.
- **Diagram:** these rules cover every drawn diagram, static or animated.
  - Draw the diagram on its own light, high-contrast palette, the `--d-*` tokens, apart from the tan page tints.
  - Keep strokes, arrowheads and labels dark enough to read, including on faded edges. An arrowhead fades with its edge, so make faded edges dark enough that their arrowheads still show.
  - Give every edge an arrowhead in the colour of its edge. `examples/arrowheads.js` shows the markers.
  - Label every edge with what travels along it, such as `POST /orders` or `200 { status: "paid" }`.
  - Shade each region that runs in one process, environment or trust zone, and label the shaded region.
  - In a static layout, draw edges with right angles, so they don't cross boxes.
  - Keep diagram text at 11px or more.
  - Don't colour diagram nodes by concept.

## 4. Writing

Read `~/.claude/skills/tidy-prose/SKILL.md` before you start, and read it fresh each time so later edits carry over. Apply its Length, Word choice and Sentence structure rules to every piece of visible text: headings, labels, body text, step text, explanations, captions and footers. If the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter rule, the repo's rule wins.

- **Text in code:** text stored in the page's script counts too, such as step descriptions, task notes or quiz explanations. Edit the strings, and make the renderer turn lines that start with `- ` into bullets if it doesn't already.
- **Lists:** write a list as bullets, not as a run-on sentence.
  - Whenever text names three or more items, steps, conditions, options or fields, put each one on its own bullet. Use a numbered list when the order matters.
  - A bullet that says what happens is a full sentence with a subject. A bullet that only names an item can be a short noun phrase.
  - Two exceptions stay inline: a pair of items, and a run of short values in `code`, such as exit codes or enum values. A citation line that names sources can also stay inline.
  - Introduce each list with a sentence that says what the list is.
- **Meaning:** reword only where these rules require it, and keep the meaning. Code, payloads and quoted source text stay exactly as they are.

## 5. Tooltips

Give every technical term and abbreviation a tooltip with a short definition. On a page with a quiz or a test, leave the quiz without tooltips, because the quiz tests whether the reader knows the terms.

- **Glossary:** keep the definitions in one glossary object in the page script, keyed by term. Reuse the page's own glossary if it has one.
  - Each definition is one or two sentences.
  - For an abbreviation, the definition starts with the expanded name, as in "Transport Layer Security. The protocol that ..."
  - Every glossary entry must be used on the page.
- **Where to mark:** mark every occurrence in body text and panel text, not only the first, because the reader may start anywhere. Don't mark terms in headings or code panels. Code stays exactly as it appears in the source.
- **Behaviour:**
  - Mark a plain term with a dotted underline.
  - Make each marked term and each pill focusable (`tabindex="0"`), and link it to its tooltip with `aria-describedby`.
  - Show the tooltip on hover, on keyboard focus and on tap, so it works on touch screens, where the `title` attribute does nothing. Escape or a tap elsewhere closes it.
  - Keep each tooltip inside the viewport. Flip it above or below the term, and narrow it at phone width.
- **Diagrams:** in an SVG, add a `<title>` child to each node, and call `titleSvgLabels()` from `terms.js` to title each label that contains a glossary term. In a 3D diagram, give the HTML label overlays the same tooltips as the text.

## 6. Concept pills (pages that explain a mechanism)

A concept pill gives one of the page's major concepts a colour, so the reader can follow that concept from section to section and see which concepts meet where.

- **Choosing concepts:** pick five to eight major concepts. A major concept is a component, resource or object the mechanism turns on. Don't pick general terms or values.
  - Six or seven is the most the palette holds before a concept colour comes close to green, amber or red.
  - Pick names that aren't everyday words, or pill an everyday word such as "plan" only where it means the concept.
- **Colours:** give each concept one colour for the whole page. Keep the concept colours clearly apart from each other, from the page accent and from the semantic colours. If a concept would need one of those hues, change the page accent to a near-neutral ink instead.
- **Where pills go:**
  - Render every mention of a major concept in body text and bullets as a pill in that concept's colour.
  - A mention in `code` becomes a pill when the code is exactly the concept's name.
  - Headings, code panels, tables and quizzes have no pills.
  - In a step inspector or side panel, render concept names in the panel text as pills.
- **Key and rows:** after the page's opening summary, add a short key that gives each concept its own line naming the concept, its colour and what the concept is. Under each section heading, show a row of pills for the concepts that section uses.
- **Tooltips:** every pill has a tooltip, including the pills in the key and the section rows, so every concept needs a glossary entry. Pills have no dotted underline, because the fill marks them.

## 7. Check, then publish

Check these points once, fix what you find in one pass, then publish:

- The page's script parses. Extract it and run `node --check`, keeping scratch files in the scratchpad.
- No dark-theme blocks remain, and every colour comes from a token.
- The pasted `house-style.css` and `terms.js` match the files in `examples/`.
- No sentence lists three or more items inline, apart from the exceptions in section 4.
- Every glossary entry is used, every abbreviation has an entry, and every pill has a tooltip.
- Each concept has one colour everywhere, and that colour never matches a semantic or accent colour.
- The facts are unchanged. Every link, anchor and "Revisit:" pointer still names something that exists.

Publish with the Artifact tool to the same `url`, or the same file path for a page published in this conversation, so the link doesn't change. Omit `capabilities` so the page keeps the ones it has. For a page that uses the `db` capability, make one read of its data afterwards to confirm the stored records are still there.

## 8. Report

In the chat reply, give these parts:

- the link, and the path of the backup copy;
- what changed, grouped as look, writing, tooltips, concept pills and diagram;
- the concepts you chose and their colours, if the page got pills;
- any rewording beyond turning lists into bullets, especially where you weren't sure the meaning survived;
- any rule you didn't apply, and why;
- a note that the page is private until the user shares it, if it was private before.
