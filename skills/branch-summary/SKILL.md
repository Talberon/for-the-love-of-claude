---
name: branch-summary
description: Write a plain-language, five-minute HTML overview of what a git branch changes compared with its base branch, with the changes grouped into categories and a diagram only where it helps. Use this whenever the user asks to summarize, describe, explain or write up "the changes on this branch", "what this branch does", "what changed vs master/main", or wants something to review before a PR or to hand a reviewer, even if they don't say "HTML" or "summary". Not for reviewing code for bugs (use code-review) or writing a commit message.
---

# Branch summary

Produce a short, readable page that tells someone what a branch changes and why. Write it for a reader who knows the codebase in general but hasn't followed this branch. They should be able to read the whole page in about five minutes and come away knowing what kinds of change it makes, where the risk is, and what to look at.

## 1. Find the base and the range

- If the user names a base ("compared to develop"), use it.
- Otherwise detect the default branch: `git symbolic-ref --short refs/remotes/origin/HEAD` (strip `origin/`), then fall back to whichever of `main` or `master` exists locally.
- Compare from the merge base (`<base>...HEAD`), so the page describes this branch's own work and leaves out anything that landed on the base later.
- If the working tree has uncommitted changes, say whether you included them. By default, summarize only committed work and mention the uncommitted changes in one line.

## 2. Gather the facts

Do this in a few broad commands. Don't go file by file.

```bash
git log --reverse --format='--- %h %s%n%b' <base>..HEAD   # the commit messages and bodies are the best source of intent
git diff --shortstat <base>...HEAD
git diff --dirstat=files,2 <base>...HEAD                  # where the work is concentrated
git diff --stat=200 <base>...HEAD -- <paths outside the new areas>   # what existing code changed
git diff --shortstat <base>...HEAD -- '*test*'            # test volume (adjust the pattern to the repo)
```

Then read selectively:
- Any README or design doc the branch adds. It often states the architecture outright.
- The main interfaces or entry points of new modules (a few files, not all of them).
- The full diff of **existing** files the branch modifies, since that's where regressions come from. Diffs to existing code are usually small, so read them.
- Feature flags, config defaults, dependency or version bumps, migrations and public API changes. Check their default values. A flag that ships turned on is a decision the reader needs to see.

For a very large branch, you can hand the reading to an Explore agent. Keep the categorizing and writing yourself.

## 3. Categorize by the nature of the change

Group by what *kind* of change it is, not by commit or by directory. Choose categories that fit this branch. These are common ones:

- New capability (new modules, screens, endpoints, data layers)
- Integration seams: how the new code plugs into the existing code
- Changes to existing behaviour, especially anything that applies without a flag
- Design or UI alignment
- Bug fixes (say what was broken, in user-visible terms where possible)
- Build, dependencies, configuration
- Refactors with no behaviour change
- Tests (where the coverage is concentrated, and where it's thin)

Usually four to seven categories. Merge small ones. A category with a single bullet usually belongs inside another.

## 3a. Note likely bugs

While you read the diff, note any change that looks wrong. This isn't a full code review, so don't hunt file by file. Note what the reading turns up, such as:

- a value the new code ignores that it seems to need
- a check that covers one case but not its sibling
- an encoding that lets two different inputs give the same output
- a contract with code outside the repo that nothing checks

Before you keep a suspect, check it against the code and the tests. Drop it if a test or the code shows it works. For each one you keep, write down which part you confirmed in the code and which part you inferred.

## 4. Write it

Follow the rules in the user's `tidy-prose` skill (`~/.claude/skills/tidy-prose/SKILL.md`). Read that file before writing and apply its Length, Word choice and Sentence structure rules to every sentence on the page, including headings, diagram labels and the chat reply. Read it fresh each time, not from memory, so later edits to it carry over. Its scope and Reporting sections don't apply here: the scope is the page you're writing, and the reply is described in step 6. If the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter rule, the repo's rule wins, as tidy-prose itself says.

- Start with a short "short version" paragraph. Then the categories, each a short paragraph and/or a few bullets. End with "What to look at when reviewing": two to five concrete pointers (risky defaults, behaviour changes outside the flag, the files holding the most logic, thin test coverage).
- Put anything the reader must not miss, such as a default that changes what users see, in a callout near the top as well as in the review list.
- Name things the way the team does, and put class and file names in `code`. Explain what a change *does* before explaining how it's built.
- Aim for roughly 900–1,300 words, which fits tidy-prose's five-minute limit. If you're going over, cut detail, not categories.
- Include a small stats line: commits, files, lines added and removed, test volume.
- Stay factual. Only describe what you verified in the diff or the commit messages. If something is inferred, say so.

### The template

Start from `~/.claude/skills/branch-summary/examples/summary.src.html` rather than build a page from scratch. Its pasted files handle the pages, the page links, the pager, the tooltips and the diagram drawing. The diagram files come from the `diagram` skill. You write only the content:

- the header, with the title, the subtitle and the stats line;
- one `<section class="view">` per page, with its `id` and `data-title`;
- the hidden notes for the likely bugs;
- `GLOSS` and `DIAGRAMS`, in the page data block.

Build the page as the Building a page section of `~/.claude/skills/tidy-page/SKILL.md` says.

### Diagrams

Add a diagram only when a structure is easier to see than to read. Typical examples are how new code connects to old code, a request flow, or a before/after layout. One diagram is usually enough, and zero is fine. Draw it to `~/.claude/skills/diagram/SKILL.md`:

- Describe each static figure in `DIAGRAMS`, keyed by its `<svg>` id, as the template does.
- For a request flow, use the step-through form, and set it up as section 4 of that skill says. Add markers for `flow.css`, `text.js` and `flow.js`, because the template pastes none of them. Put the `#flow-root` on a page whose section has the `wide` class.

### Tooltips

Follow `~/.claude/skills/tooltip/SKILL.md`. Give each technical term and abbreviation in the prose and the diagram a tooltip. Leave class and file names in `code` unmarked.

### Likely bugs

Mark each likely bug from step 3a with a red asterisk where the page describes the affected code.

- Write each asterisk as `<sup class="bug" data-tip="bug-<name>" aria-label="Likely bug">*</sup>`, as the template does. `terms.js` makes the asterisk focusable and opens its note on hover, keyboard focus and tap, table cells included.
- Write each note as a hidden element whose `id` matches the asterisk's `data-tip`. Give the note the bold first line "Likely bug". Write the body in two to four sentences that say what goes wrong, when it goes wrong and which part is confirmed in the code. Put names in `<code>`.
- Keep the stats line's ending, "A red * marks a likely bug. Hover over it or tap it for details."
- Mention the likely bugs in the chat reply, with how sure you are of each.

### Pages

Split the page into one page per concept, with one category from step 3 on each page.

- Make "Overview" the first page, holding the short version and the callout. Make "Review" the last page, holding the tests and "What to look at when reviewing".
- Give each page a short `data-title`. The page links and the pager show it, as in "← Overview" and "The compile →".
- The template shows the header on every page, one page at a time, routed on a plain `#name`. The stats line stays visible everywhere, because it explains the asterisk.

## 5. Tidy pass

Before publishing, reread the draft once against the tidy-prose rules. Check especially for:
- clauses without a subject, which are common in bullets ("Adds the hook" should name what adds it)
- "it", "this" or "the former" that make the reader look back to find the noun
- banned words and em-dash asides
- sentences that restate a heading
- the checks in the Check section of `~/.claude/skills/tooltip/SKILL.md`
- every heading, paragraph and table row on exactly one page
- the checks in the Check section of `~/.claude/skills/diagram/SKILL.md`, if the page has a diagram
- an asterisk on every likely bug you kept, each with its tooltip

Fix what you find in one pass, then publish.

## 6. Deliver

Publish the page with the Artifact tool (it starts private), following that tool's instructions. Usually that means a `quickstart` with intent `other`, then publishing the `<name>.html` that the build script wrote. Use a title like `<ticket or branch> <short topic>`, e.g. "KFC-267 Feature Modules". If the Artifact tool isn't available, give the absolute path of that file, or copy it wherever the user asks.

In the chat reply, give the link, a one-line recap of the categories, and the one or two items most worth the user's attention. Don't repeat the whole page.
