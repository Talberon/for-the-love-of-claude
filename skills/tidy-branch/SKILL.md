---
name: tidy-branch
description: Tidy everything the current branch changed since it left the default branch, before review. Fixes comments that describe implementation or history, flags near-duplicate functions and tightens human-facing prose, in chunks of one commit each. Takes `manual` (the default), which pauses after each chunk so the developer reviews and commits it, or `auto`, which commits each chunk itself so the developer reviews the final diff. Use when the user runs /tidy-branch, or asks to polish, tidy, clean up or do a pass over a branch, or to get one ready for review or a PR, even if they don't name this skill. Not for uncommitted work alone (use tidy-staged) or for splitting the branch into commits or PRs by concept (use tidy-history).
argument-hint: "[manual|auto]"
---

# Tidy branch

Clean up what the current branch changed since it left the default branch, in chunks that one commit each can describe, such as "drop historical comments in the checkout module".

## Mode

The argument picks the mode. With no argument, or one other than `auto`, the mode is `manual`.

- **`manual`**: after each chunk, stop and list the files it touched, so the developer can stage those exact paths and commit them. Wait for them to say continue. Don't run a second chunk before the developer commits the first.
- **`auto`**: commit each chunk yourself and go straight on to the next. The developer reviews the whole result at the end.

## Working rules

These hold in both modes.

- **Never rebase, amend or push.** In `manual` mode, also never stage or commit: the developer makes every commit and the index is theirs.
- **Follow the repo's own rules first.** Read `AGENTS.md` or `CLAUDE.md` and any glossary it points to before editing. Where those rules are stricter or more specific than this skill, they win.

## 1. Find the scope

The base is the default branch: the branch `origin/HEAD` points to, or `main` if there's no remote. If the developer names another base and it looks wrong, ask before using it.

```bash
git symbolic-ref --short refs/remotes/origin/HEAD   # e.g. origin/main
git merge-base <base> HEAD
git diff <merge-base>...HEAD --stat
git log --oneline <merge-base>..HEAD
```

The scope is the diff from the merge base to `HEAD`: every change the branch made since it left the default branch.

Uncommitted edits in the working tree belong to the developer. Read them for context, but leave them out of your chunks unless the developer asks you to include them. In `auto` mode, if the working tree has uncommitted edits, ask the developer to commit or stash them before you start. Otherwise your commits would pick them up. Suggest `tidy-staged` if they want those edits tidied first.

Review only the lines the branch added or changed. Leave the rest of each file alone, even when it breaks the same rules. Edits outside the diff make the branch harder to review.

## 2. Review the changed lines

Read every changed hunk and note each problem below. Group the findings into chunks before you edit anything.

### Comments state the contract

Load the `tidy-comments` skill and apply its rules to the comments and doc comments on the changed lines, rather than working from memory, because its rules can change. Its scope section doesn't apply here: this skill sets the scope.

### Special-case logic needs a justification

Look for a function the branch added that nearly repeats an existing one, especially one with a synonym name (`getOrder` beside `fetchOrder`, `isReady` beside `isLoaded`). Search the codebase for the existing function before you call it a duplicate.

Also look for branches that handle one value specially (`if (id === 'home')`) where a general rule could cover it.

These are design questions, so report them rather than fixing them. For each one, name both functions or code paths and say what differs between them.

- In `manual` mode, ask the developer whether to merge them or keep both. If they keep both, write the reason in a comment.
- In `auto` mode, don't pause for them. List them in the final report.

### Prose is quick to read

Load the `tidy-prose` skill and apply its rules to the text a person reads on the changed lines: docs, READMEs, test names, and log and error messages.

## 3. Fix one chunk at a time

Order the chunks so the mechanical ones come first, such as comment deletions, then prose, then anything that needs a decision. For each chunk:

1. Make the edits.
2. Run the cheapest relevant check, such as the package's lint or type check, if the edit touched code.
3. Finish the chunk for the mode:
   - In `manual` mode, report a one-line summary, the files touched and anything you were unsure about. Then stop and wait.
   - In `auto` mode, stage only the files the chunk touched and commit them. Write the message to the `tidy-prose` rules and the repo's commit conventions. Then start the next chunk.

## 4. Finish

In `auto` mode, once every chunk is committed, report:

- the commits you made, oldest first, as `git log --oneline` shows them;
- the command to review them together: `git diff <first-commit>^..HEAD`;
- anything you were unsure about, and every design question from step 2.

In both modes, once every chunk is committed, suggest running the `tidy-history` skill to split the branch into one commit, or one PR, per concept.
