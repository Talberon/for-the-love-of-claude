---
name: breakdown
description: Break one long Markdown document into a folder of short documents. The folder holds a root README.md that gives the overview and reading order, numbered subpages that each take about five minutes to read, and a GLOSSARY.md that each subpage links its terms to. All text follows the user's tidy-prose rules, and a final check confirms that no content or meaning was lost. Use when the user runs /breakdown, or asks to split, break up or chunk a long doc, design doc or spec into smaller pages. Not for tidying a single file in place (use tidy-prose) or for summarizing (use branch-summary or tutorial).
---

# Breakdown

Turn one long document into a folder a reader can work through in five-minute sittings, without losing anything the original said. The output has three parts:

1. **`README.md`**: the entry point. It gives the overview, the reading order, and anything every subpage depends on.
2. **Numbered subpages**: the body of the original, split into chunks of about five minutes' reading each.
3. **`GLOSSARY.md`**: one entry for each term or abbreviation the reader may not know. Each subpage links a term's first use to the term's entry.

The argument is the path to the source document. If the user gave none and the workspace has no obvious candidate, ask for one and stop.

## 1. Read the source and inventory it

Read the whole source before writing anything. Then write a private inventory, kept in the scratchpad and not shown to the user, of everything a reader could lose in a split:

- every heading
- every list and table, with its item count
- every code block
- every definition, decision, open question and numbered rule
- every cross-reference, such as "see invariant 11" or "the ten object types"

The final check in step 6 runs against this inventory. Counted lists matter most. If the source says "ten object types", the output must list all ten somewhere a reader of the README can find them.

## 2. Plan the split

- Aim for about 1,000 to 1,300 words per subpage, which takes about five minutes to read. Split on the source's own topic boundaries, not at a word count. A subpage of 600 words is fine when the topic ends there.
- Keep content in the order the source gives it, unless a later section defines something an earlier one needs.
- Put into `README.md` the content that every subpage depends on: the framing, the core inventory (for example, a table listing each object type with a "Defined in" link to its section), shared structures, and worked examples that span several subpages.
- Name subpages `1-short-slug.md`, `2-short-slug.md` and so on, in reading order. Build each slug from the subpage's main topics.
- Put the output in a new folder named after the source document, next to the source. Don't modify or delete the source. The user decides what happens to the source afterwards.

If the source is short enough to read in five minutes, say so and ask whether to split it anyway.

## 3. Write to the tidy-prose rules

Read `~/.claude/skills/tidy-prose/SKILL.md` before writing, and read it fresh each time, so later edits to it carry over. Apply its Length, Word choice and Sentence structure rules to every piece of text: headings, paragraphs, table cells, list items and glossary definitions. The scope and Reporting sections of tidy-prose don't apply here. If the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter rule, the repo's rule wins.

**Tidy the wording, but keep the meaning.** Tidying can quietly change a claim. Watch for these shifts in particular:

- a hedge removed or added, such as "not necessarily" becoming "not"
- a list's emphasis changed, such as "new, stateful and separable" losing an item
- a quoted phrase or slogan reworded, such as "their data, their rules"
- a "should" becoming a "must", or the reverse

When a tidier wording might change the meaning, keep the original wording.

Leave code blocks, field names, config keys, identifiers and quoted examples exactly as the source has them.

## 4. Build the files

### README.md

- Start with an H1 that names the subject, followed by the source's status and version lines if it has them.
- Add a "Documents" section: a numbered list of the subpages, each with a link and one line saying what the subpage covers. Say that each one takes about five minutes to read.
- Follow with the shared content from step 2.

### Subpages

- Start each subpage with an H1, then the line `Part of the [<subject>](README.md), v<version>.` Leave out the version if the source has none.
- Keep the source's heading levels below the H1.
- Turn each cross-reference into a relative link with an anchor, such as `[invariant 11](4-invariants.md)` or `[Package](3-connectors.md#package)`.

### GLOSSARY.md

- Start with an H1 "Glossary", then the "Part of the …" line, then one sentence saying that each term's first use in the other documents links to the term's entry here.
- Give each term its own `##` heading, in alphabetical order, with the definition as a paragraph under the heading. Don't use a table: table rows have no anchors to link to.
- Include only terms that appear in the documents. Pick technical terms, domain terms and abbreviations a new reader may not know. Leave out everyday words and the document's own object names when a section already defines them.
- Write each definition in one or two sentences to tidy-prose. An abbreviation's definition starts with the expanded name, as in "Transport Layer Security. The protocol that …"
- Capitalize the first letter of each heading, and keep the original case of abbreviations.

### Linking terms

- In each file other than `GLOSSARY.md`, link the **first** use of each glossary term to its entry: `[TLS](GLOSSARY.md#tls)`. In `README.md` the link is the same.
- Build anchors with GitHub's slug rules: lowercase, drop punctuation other than hyphens, and replace spaces with hyphens. "SPIFFE ID" becomes `#spiffe-id`. GitHub and the VS Code preview both use these slugs. Obsidian matches heading text instead, so links to multi-word headings open the glossary at the top there.
- Don't add link titles (`"…"` hover text). A definition belongs in one place, and copies of it in link titles go stale and clutter the source.
- Don't link inside headings, code spans, code blocks, existing links, or the "Part of …" line.
- Linking is mechanical, so do it with a short script rather than by hand. Save the script to the scratchpad with the Write tool, not a shell heredoc.

### Tables

Keep each table's existing pipe style. If a table had its pipes aligned in columns before you inserted links, re-pad it afterwards so every row is the same width again. Otherwise markdownlint's MD060 rule flags it.

## 5. Flag, don't fix

While reading, note any place where the source contradicts itself, such as an example that breaks the source's own rule. Keep the source's wording in the output and list each contradiction in the chat reply, with the file and line. The author decides how to resolve it.

## 6. Check before reporting

- **Inventory:** walk the step 1 inventory and confirm that each item appears in the output. Count the items in each list and table.
- **Meaning:** compare each tidied sentence that carries a claim with the source's sentence, and list every place where the meaning may have shifted.
- **Links:** confirm that every `GLOSSARY.md#…` anchor matches a heading, and that every glossary entry is linked from at least one file. Remove entries nobody links to.
- **Lint:** check VS Code's diagnostics, or run markdownlint if it is installed, and fix what it reports.
- **Length:** run `wc -w` on the output files. Report any subpage far outside the target.

Fix what you find in one pass.

## 7. Report

In the chat reply, list:

- the folder and each file, with its word count
- any content the check found missing, and how you restored it
- every possible meaning shift, quoting the source's wording next to the new wording, so the user can choose
- every contradiction from step 5

Don't commit. The user commits when they're ready.
