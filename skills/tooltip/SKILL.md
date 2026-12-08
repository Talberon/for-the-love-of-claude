---
name: tooltip
description: Give every technical term and abbreviation on an HTML page or artifact a glossary tooltip that works on hover, keyboard focus and tap. Use when the user runs /tooltip or asks to add tooltips, a glossary or term definitions to a page, and when another skill that builds a page says to follow these rules. Not for Markdown glossaries (use breakdown) or for restyling a whole page (use tidy-page).
---

# Tooltip

Give every technical term and abbreviation on the page a tooltip with a short definition. The page is whatever the user names or the calling skill is building.

## Code

The code lives with the `tidy-page` skill. Read these files before you start:

- `~/.claude/skills/tidy-page/examples/terms.js` marks terms, wires them for keyboard and screen readers, titles SVG labels, opens notes and runs the tooltip. Paste it whole and unchanged into the page's script, after the page defines `GLOSS`. The comment at the top of the file gives the `GLOSS` format.
- `~/.claude/skills/tidy-page/examples/markup.html` shows the tooltip container, the hidden definitions and the calls that mark the page.
- `~/.claude/skills/tidy-page/examples/house-style.css` holds the tooltip styles: the `--tip-*` tokens, `.t`, `#tip` and the narrow-screen `#tip` rule. If the page doesn't paste the whole file, copy those rules into the page's `<style>`.

Where the page already has tooltip or glossary code, replace that code with `terms.js`. Don't add a second copy.

A note is a tooltip that isn't a glossary term, such as a likely-bug marker. Give the marker `data-tip="<id>"` and an `aria-label`, and put the note's HTML in a hidden element with that `id`. `terms.js` makes the marker focusable and opens the note in the same tooltip.

## Glossary

- Keep the definitions in one `GLOSS` array in the page script. Reuse the page's own glossary if it has one.
- Write each definition in one or two sentences.
- Start an abbreviation's definition with the expanded name, as in "Transport Layer Security. The protocol that ...".
- Use every glossary entry on the page.
- Give an entry a concept id only on a page with concept pills. The Concept pills section of `~/.claude/skills/tidy-page/SKILL.md` covers those.

## Where to mark

- Mark every occurrence in body text and panel text, not only the first, because the reader may start anywhere.
- Don't mark terms in headings, code panels or a quiz. A quiz tests whether the reader knows the terms.
- Call `markTerms()` on each container of body text. `terms.js` skips headings, code, tables, links and buttons. Add the `no-terms` class to any other element whose text stays unmarked.

## Behaviour

`terms.js` gives each marked term this behaviour. Keep it when you adapt the page:

- A plain term has a dotted underline. A concept pill has no underline, because the fill marks it.
- Each term and pill is focusable and linked to its definition with `aria-describedby`.
- The tooltip opens on hover, keyboard focus and tap. Escape or a tap elsewhere closes it.
- The tooltip stays inside the viewport and narrows at phone width.

## Diagrams

- In an SVG, add a `<title>` child to each node, and call `titleSvgLabels()` on the SVG to title each label that names a glossary term.
- In a 3D diagram, give the HTML label overlays the same tooltips as the text.

## Check

- The page's script parses. The build script in `~/.claude/skills/tidy-page/scripts/` checks this. For a page you pasted by hand, extract the script to the scratchpad and run `node --check`.
- The pasted `terms.js` matches the file in `tidy-page/examples/`.
- Every abbreviation has an entry, and every entry is used.
