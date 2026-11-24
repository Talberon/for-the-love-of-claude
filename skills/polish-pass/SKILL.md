---
name: polish-pass
description: Do a cleanup pass over the current branch's changes before review. Fixes comments that describe implementation or history, flags near-duplicate functions and tightens human-facing prose. Use when the user asks to polish, tidy, clean up or do a pass over a branch, or to get one ready for review or a PR, even if they don't name this skill.
---

# Polish pass

Clean up what the current branch changed, in reviewable chunks, so the developer can commit each chunk themselves.

## Working rules

These hold for the whole pass, because the developer reviews and commits every change by hand.

- **Never commit, stage, rebase or push.** The developer makes every commit. Leave the index alone.
- **Pause after each chunk.** A chunk is a set of edits that one commit message can describe, such as "drop historical comments in the player module". After each chunk, stop and list the files it touched so the developer can stage those exact paths. Wait for them to say continue. Pause even when the pass is unfinished.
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

- Delete or rewrite comments that narrate steps ("loop over the tracks and pick the first enabled one").
- Delete comments that describe past behaviour or the change itself: "now", "no longer", "previously", "used to", "changed to", "instead of the old X", "fixed". Code states only the current truth. A comment about history misleads the next reader, so deleting it beats rewording it.
- Keep `TODO` comments that point at a future improvement.

### Special-case logic needs a justification

Look for a function the branch added that nearly repeats an existing one, especially one with a synonym name (`getTrack` beside `fetchTrack`, `isReady` beside `isLoaded`). Search the codebase for the existing function before you call it a duplicate.

Also look for branches that handle one value specially (`if (id === 'home')`) where a general rule could cover it.

These are design questions, so report them rather than fixing them. For each one, name both functions or code paths and say what differs between them. Then ask the developer whether to merge them or keep both. If they keep both, the reason goes in a `REPLACEME:` comment.

### Prose is quick to read

This applies to text a person reads: comments, docs, READMEs, log and error messages.

- Keep each section short enough to understand at once. A whole document should take five minutes or less to read. Cut it or split it rather than compress it.
- Don't overexplain. Delete sentences that restate the heading or the code.
- Avoid claudeisms: "robust", "seamless", "leverage", "ensure", "comprehensive", "it's worth noting", "not just X but Y", em-dash asides, and lists of three adjectives.
- Avoid jargon the reader may not know. Use the repo glossary's term where one exists.
- Give every clause a subject. "Returns early when empty." becomes "The function returns early when the list is empty."
- Spell conditions out. A noun phrase can hide a condition: "pass the fallback track" really means "pass the default track if the user picked none". Write the condition.
- Name the thing again rather than referring back to it. Replace "the former", "the latter", "this", "it", "do so" and "the same" with the noun whenever the reader would have to look back to resolve them.

## 3. Fix one chunk at a time

Order the chunks so the mechanical ones come first, such as comment deletions, then prose, then anything that needs a decision. For each chunk:

1. Make the edits.
2. Run the cheapest relevant check, such as the package's lint or type check, if the edit touched code.
3. Report the chunk: a one-line summary, the files touched, and anything you were unsure about.
4. Stop and wait.

Once the developer has committed every chunk, suggest running the `replay` skill to check whether the commits should be split.
