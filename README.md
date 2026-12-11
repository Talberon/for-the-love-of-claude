# For the love of Claude

This repo contains a `CLAUDE.md` and various skills that I implore you install and make use of to make our lives as code reviewers and maintainers less painful.

I often jump between codebases that I'm less familiar with due to the nature of my job where I move from project-to-project and need to contribute to (and ideally _improve_) client codebases. With AI agents being so ubiquitous and writing _way too much code_ to pore over manually, these skills help me de-slopify (to an extent) the generated text that has been oozing into every surface of modern business documentation and code. I hope this helps you too.

## Skills

Below is a summary of the skills in this repo, in roughly the order in which I use them from most-to-least:

| Skill | What it does |
| --- | --- |
| [`tidy-prose`](skills/tidy-prose/SKILL.md) | Tightens comments, docs, commit messages and other text a person reads. |
| [`tidy-docs`](skills/tidy-docs/SKILL.md) | Makes documentation describe the current state in the reader's terms: no history, no exceptions to rules stated elsewhere, no new names for existing ideas and no implementation details the reader doesn't need. |
| [`tidy-comments`](skills/tidy-comments/SKILL.md) | Makes code comments state the contract: idiomatic doc comments on public code, no comments on private helpers unless they do something surprising, no restated logic and no examples a refactor would make stale. |
| [`amnesia`](skills/amnesia/SKILL.md) | Removes history from text, such as reversed decisions, corrections and exceptions to rules, so it states only what is true now. |
| [`tidy-staged`](skills/tidy-staged/SKILL.md) | Applies `tidy-docs` and `tidy-comments` to the docs and comments in the uncommitted changes, and asks before touching any other file. |
| [`tidy-history`](skills/tidy-history/SKILL.md) | Groups a finished branch's changes by concept and replays them on the same branch with one commit, or one PR, per concept, keeping the original on a backup branch. `manual` (the default) pauses for you to commit each one, and `auto` commits them for you to review at the end. |
| [`tutorial`](skills/tutorial/SKILL.md) | Builds a study page with a short article, a step-through diagram and a 10-question quiz on a subject you name. |
| [`tidy-page`](skills/tidy-page/SKILL.md) | Restyles an existing HTML page or artifact to match the tutorial pages, with tidier wording, bullet lists and glossary tooltips. |
| [`diagram`](skills/diagram/SKILL.md) | Draws diagrams on HTML pages in one style, from animated step-through flows to static figures, with labelled arrows and shaded regions. |
| [`tooltip`](skills/tooltip/SKILL.md) | Gives every technical term and abbreviation on an HTML page a glossary tooltip that works on hover, keyboard focus and tap. |
| [`tidy-branch`](skills/tidy-branch/SKILL.md) | Cleans up a branch's changes before review, one commit per chunk. `manual` (the default) pauses for you to commit each chunk, and `auto` commits them for you to review at the end. |
| [`breakdown`](skills/breakdown/SKILL.md) | Splits one long Markdown document into a folder of short pages with a README and a glossary. |
| [`branch-summary`](skills/branch-summary/SKILL.md) | Writes a five-minute HTML overview of what a branch changes compared with its base branch. |
| [`pr-review`](skills/pr-review/SKILL.md) | Finds and proves high-impact bugs in a branch's changes, checks the branch against its ticket's acceptance criteria, and lists gaps in those criteria. |
| [`to-tasklist`](skills/to-tasklist/SKILL.md) | Turns a Jira ticket into a tasklist page with a stage diagram, the acceptance criteria and a task list whose ticks save for everyone. |
