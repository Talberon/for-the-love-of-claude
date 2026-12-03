---
name: tidy-docs
description: Tidy documentation so it describes the current state of the subject in the reader's terms. Covers READMEs, guides, docs folders, design and architecture docs, HTML doc pages and doc comments such as TSDoc, KDoc or DocC. Docs say what is true now, don't present themselves as exceptions to rules stated elsewhere, reuse existing terms, and leave out implementation details unless explaining the code is the doc's only purpose. Everything else follows the tidy-prose rules. Use when the user asks to tidy, review, clean up or rewrite documentation or a README, even if they don't name this skill. Not for commit messages, test names or log messages alone (use tidy-prose).
---

# Tidy docs

Rewrite documentation so a reader learns what is true about its subject today, in words the reader already knows. The docs in scope are whatever the user names. If they name nothing, they are the docs the current branch added or changed relative to `main`. Leave the rest of each file alone.

Documentation here means READMEs, guides, files under `docs/`, design and architecture docs, HTML doc pages and doc comments. A changelog, release note or decision record exists to record what happened, so the rule about the current state doesn't apply to it. The other rules do.

Load the `tidy-prose` skill and apply its rules, rather than working from memory, because its rules can change. Where a rule below is more specific than a `tidy-prose` rule, the rule below wins. Where the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter rule, the repo's rule wins.

## Describe the current state

- Write in the present tense about what exists now. "The command fetches the latest version" describes the current state. "The command now fetches the latest version" describes a change.
- Delete words that describe history or the change itself: "now", "no longer", "previously", "used to", "was changed to", "new", "recently", "instead of the old X". The diff and the commit message hold the history, so the doc doesn't need it.
- Put planned work only under a heading that says it is planned, such as "Not built yet". Don't mix a plan into a description of what exists.
- Check each claim against the code or config it describes. If a claim is no longer true, fix the claim. If you can't tell whether a claim is true, report it rather than guess.

## State the subject's own behaviour, not exceptions

- A doc says what is true for its subject. The doc doesn't present the subject as an exception to a rule stated elsewhere, as in "unlike the other packages", "this breaks the convention in CONTRIBUTING.md" or "this is the one place where".
- If the subject behaves differently from a rule stated elsewhere, describe what the subject does. The reader doesn't need the comparison to use the subject.
- If the subject's behaviour shows that the rule stated elsewhere is wrong or incomplete, report the conflict to the user. Don't work around the rule inside the doc.

## Reuse existing terms

- Before naming an idea, look for the name the repo already uses: the glossary, the other docs, the UI, the command or setting the reader types, then the code. Use that name.
- Don't coin a new term or a synonym for an idea that already has a name. For example, don't call the `build-docs` command "the CLI" when the docs already name the command.
- If the repo uses two names for one idea, use the glossary's name, or the more common one if there is no glossary. Report the other name to the user rather than rename it across the repo.
- Introduce a new term only for an idea that has no name yet, and define the term where it first appears.

## Leave out implementation details

- Describe behaviour as the reader sees it: what goes in, what comes out, what the reader can rely on, and what fails and why.
- Leave out function names, class names, file paths, internal flags and how the code does the work, unless explaining that code is the doc's only purpose. A doc comment, or an architecture doc for one module, exists to explain code, so naming code there is fine.
- Name something from the code when the reader has to type it or find it: a command, a setting, an environment variable, a field in a file the reader writes, an error code or a public API.
- When an implementation detail explains a limit the reader will hit, state the limit and leave out the mechanism. "Each schema is fetched at its latest version" is enough. The reader doesn't need to know which function makes the call.

## Reporting

After editing, list these:

- the files touched;
- any rewrite where you were unsure the meaning survived;
- any claim you couldn't check against the code;
- any rule stated elsewhere that a doc showed to be wrong, and any idea the repo names in two ways.
