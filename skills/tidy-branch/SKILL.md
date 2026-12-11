---
name: tidy-branch
description: Do a cleanup pass over the current branch's changes before review. Fixes comments that describe implementation or history, flags near-duplicate functions and tightens human-facing prose. Use when the user asks to polish, tidy, clean up or do a pass over a branch, or to get one ready for review or a PR, even if they don't name this skill.
---

# Tidy branch

Clean up what the current branch changed, in reviewable chunks, so the developer can commit each chunk themselves.

## Working rules

These hold for the whole pass, because the developer reviews and commits every change by hand.

- **Never commit, stage, rebase or push.** The developer makes every commit. Leave the index alone.
- **Pause after each chunk.** A chunk is a set of edits that one commit message can describe, such as "drop historical comments in the checkout module". After each chunk, stop and list the files it touched so the developer can stage those exact paths. Wait for them to say continue. Pause even when the pass is unfinished.
- **Prefix every comment you write with `REPLACEME:`.** This covers new comments and comments you reword. The developer decides the final wording. Deleting a comment needs no marker.
- **Follow the repo's own rules first.** Read `AGENTS.md` or `CLAUDE.md` and any glossary it points to before editing. Where those rules are stricter or more specific than this skill, they win.

## 1. Find the scope

The scope is the diff between the current branch and its base. The base is `main` unless the developer names another branch. If a base they name looks wrong, ask before using a different one.

```bash
git merge-base <base> HEAD
git diff <merge-base>...HEAD --stat
git log --oneline <merge-base>..HEAD
```

Uncommitted edits in the working tree belong to the developer. Read them for context, but leave them out of your chunks unless the developer asks you to include them.

Review only the lines the branch added or changed. Leave the rest of each file alone, even when it breaks the same rules. Edits outside the diff make the branch harder to review.

## 2. Review the changed lines

Read every changed hunk and note each problem below. Group the findings into chunks before you edit anything.

### Comments state the contract

A comment, TSDoc included, says what the code promises its caller: inputs, outputs, invariants, and why a decision that looks odd is correct. It does not walk through how the code does the work, because the code already says that and the comment will rot when the code changes.

- Delete or rewrite comments that narrate steps ("loop over the items and pick the first one in stock").
- Delete comments that describe past behaviour or the change itself: "now", "no longer", "previously", "used to", "changed to", "instead of the old X", "fixed". Code states only the current truth. A comment about history misleads the next reader, so deleting it beats rewording it.
- Keep `TODO` comments that point at a future improvement.

### Special-case logic needs a justification

Look for a function the branch added that nearly repeats an existing one, especially one with a synonym name (`getOrder` beside `fetchOrder`, `isReady` beside `isLoaded`). Search the codebase for the existing function before you call it a duplicate.

Also look for branches that handle one value specially (`if (id === 'home')`) where a general rule could cover it.

These are design questions, so report them rather than fixing them. For each one, name both functions or code paths and say what differs between them. Then ask the developer whether to merge them or keep both. If they keep both, the reason goes in a `REPLACEME:` comment.

### Prose is quick to read

Apply the `tidy-prose` skill's rules to the text a person reads on the changed lines: comments, docs, READMEs, test names, and log and error messages. Load the `tidy-prose` skill rather than working from memory, because its rules can change.

## 3. Fix one chunk at a time

Order the chunks so the mechanical ones come first, such as comment deletions, then prose, then anything that needs a decision. For each chunk:

1. Make the edits.
2. Run the cheapest relevant check, such as the package's lint or type check, if the edit touched code.
3. Report the chunk: a one-line summary, the files touched, and anything you were unsure about.
4. Stop and wait.

Once the developer has committed every chunk, suggest running the `tidy-history` skill to check whether the commits should be split.
