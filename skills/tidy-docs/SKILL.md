---
name: tidy-docs
description: Tidy documentation so it describes the current state of the subject in the reader's terms. Covers READMEs, guides, docs folders, design and architecture docs, HTML doc pages and doc comments such as TSDoc, KDoc or DocC. Docs say what is true now, don't present themselves as exceptions to rules stated elsewhere, reuse existing terms, and leave out implementation details unless explaining the code is the doc's only purpose. Everything else follows the tidy-prose rules. Use when the user asks to tidy, review, clean up or rewrite documentation or a README, even if they don't name this skill. Not for commit messages, test names or log messages alone (use tidy-prose).
---

# Tidy docs

Rewrite documentation so a reader learns what is true about its subject today, in words the reader already knows. The docs in scope are whatever the user names. If they name nothing, they are the docs the current branch added or changed relative to `main`. Leave the rest of each file alone.

Documentation here means READMEs, guides, files under `docs/`, design and architecture docs, HTML doc pages and doc comments. The `amnesia` rules don't apply to a changelog, release note or decision record, because each one exists to record what happened. The other rules do.

Load the `tidy-prose` and `amnesia` skills and apply their rules, rather than working from memory, because their rules can change. The scope sections of those skills don't apply here: this skill sets the scope. Where a rule below is more specific than a `tidy-prose` or `amnesia` rule, the rule below wins. Where the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter rule, the repo's rule wins.

## Describe the current state

- Describe what is true now and leave out history, following the `amnesia` rules.
- Leave out work that isn't built. The code's own `TODO` comments track it, following the `tidy-comments` rules.
- If leaving the work out would mislead a reader, such as a documented setting or command that doesn't work yet, state the limit in one line marked `TODO:`, or `TODO(<ticket>):` when the work has a ticket, next to the thing it limits. A reader then sees the limit where they would trip on it, and the line is found and removed along with the code's `TODO`.
- A doc whose purpose is planning, such as a roadmap or a design proposal, describes planned work freely.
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
