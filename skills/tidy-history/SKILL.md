---
name: tidy-history
description: Group everything the current branch changed since it left the default branch into concepts, and replay the changes on the same branch with one commit per concept, adding a branch per concept when a reviewer would judge the concepts separately. Takes `manual` (the default), which stages each commit and pauses so the developer reviews and commits it, or `auto`, which commits each one itself so the developer reviews the result. Keeps the original history on a backup branch. Use when the user runs /tidy-history, or a feature is complete and committed and the user asks whether its history is ready for review. Not for cleaning up the changes themselves (use tidy-branch or tidy-staged).
argument-hint: "[manual|auto]"
disable-model-invocation: true
---

# Tidy history

Group the branch's diff by concept and replay it on the same branch, so each commit and each PR can be reviewed alone. A backup branch keeps the original history.

## Mode

The argument picks the mode. With no argument, or one other than `auto`, the mode is `manual`.

- **`manual`**: show the plan and wait for the developer to approve it. Then stage one commit at a time, list what it holds and suggest a message, and wait for the developer to commit it and say continue.
- **`auto`**: replay the branch and commit each concept yourself. The developer reviews the result at the end.

## Working rules

These hold in both modes.

- **Back up before you replay.** Create the backup branch before you reset anything, and never move or delete it. The developer deletes it once they're happy with the replay.
- **Don't run on the default branch.** If the current branch is the default branch, stop and say so.
- **Never push or delete a branch.** If the branch was already pushed, tell the developer that pushing the replay needs a force push, and leave that to them.
- **Run only on committed work.** If the working tree has uncommitted edits, ask the developer to commit or stash them before you start.
- **Follow the repo's own rules first.** Read `AGENTS.md` or `CLAUDE.md` for commit conventions before writing a message.

## 1. Find the scope

The base is the default branch: the branch `origin/HEAD` points to, or `main` if there's no remote. If the developer names another base and it looks wrong, ask before using it.

```bash
git symbolic-ref --short refs/remotes/origin/HEAD   # e.g. origin/main
git merge-base <base> HEAD
git diff <merge-base>...HEAD
git log --reverse --oneline <merge-base>..HEAD
```

The scope is the diff from the merge base to `HEAD`. Group that diff, not the existing commits: a concept may be spread over several commits, and one commit may hold several concepts. Read the commit messages only for what they say about intent.

## 2. Name the concepts

List the concepts the diff addresses, such as a bug fix, a refactor, a new feature or a docs change. A concept is a change one commit message can describe without "and".

Assign every hunk to one concept. When a hunk serves two, say which lines go where, or name the concept it can't be split from.

## 3. Plan the history

Order the concepts so each one builds only on those before it, such as a refactor before the feature that uses it. Then pick the shape:

- **One concept.** If the existing commits already hold it cleanly, say the history is ready for review and stop. Otherwise, plan one commit.
- **More than one concept.** Plan one commit per concept on the current branch.
- **Concepts a reviewer would judge separately**, such as an unrelated bug fix beside a feature. Plan a stack: one commit or more per concept, and a branch named `<branch>-<n>-<concept>` at the last commit of each concept but the final one. The current branch is the top of the stack.

For each commit, give its message and the files or hunks it holds. Write each message to the `tidy-prose` rules.

In `manual` mode, show the plan and wait for the developer to approve or change it. In `auto` mode, go straight on.

## 4. Build the commits

Back up the branch, then move it to the merge base. A mixed reset keeps the branch's files in the working tree and leaves the index at the merge base, so nothing is staged:

```bash
git branch <branch>-backup
git reset --mixed <merge-base>
```

If `<branch>-backup` already exists, ask the developer for another name rather than overwrite it.

Then, for each commit in the plan:

1. Stage what the commit holds. Stage a whole file, or a file's deletion, with `git add`. When a file's hunks span several commits, write that file's version for this commit to a temporary file and stage it with `git update-index --cacheinfo 100644,$(git hash-object -w <file>),<path>`.
2. Check the staged diff with `git diff --cached` against the plan.
3. Finish the commit for the mode:
   - In `manual` mode, list what is staged and suggest the message. Then stop until the developer commits and says continue.
   - In `auto` mode, commit with the planned message and go on.
4. When the commit ends a concept in a stack, create its branch at `HEAD` with `git branch <branch>-<n>-<concept>`.

## 5. Check and report

Once every commit is in, confirm that the replay lost nothing. `git diff <branch>-backup HEAD` must print nothing. If it prints anything, report the difference rather than fix it with an extra commit.

Report:

- the replayed commits oldest first, as `git log --oneline` shows them, and the stack branches if there are any;
- the result of the check above;
- any hunk you were unsure where to put;
- the backup branch's name, and that `git reset --hard <branch>-backup` restores the original history.
