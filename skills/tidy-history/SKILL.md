---
name: tidy-history
description: Group everything the current branch changed since it left the default branch into concepts, and suggest a history with one commit per concept, or a stack of PRs when the branch holds more than one concept. Use when the user runs /tidy-history, or a feature is complete and committed and the user asks whether its history is ready for review. Not for cleaning up the changes themselves (use tidy-branch or tidy-staged).
disable-model-invocation: true
---

# Tidy history

Group the branch's diff by concept, so each commit and each PR can be reviewed alone.

## Working rules

- **Suggest only.** Never create branches, commit, rebase or push unless the developer asks you to.
- **Run only on committed work.** If the working tree has uncommitted edits, ask the developer to commit them or confirm they belong outside the branch before you start.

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

## 3. Suggest the history

Order the concepts so each one builds only on those before it, such as a refactor before the feature that uses it.

- **One concept.** If the existing commits already hold it cleanly, say the history is ready for review and stop. Otherwise, suggest squashing it into one commit, with a message.
- **More than one concept.** Suggest replaying the diff on a new branch with one commit per concept. For each commit, give the message and the files or hunks it holds.
- **Concepts a reviewer would judge separately**, such as an unrelated bug fix beside a feature. Suggest a stack of PRs: one branch per concept, each based on the one before. List the branches in order and the commits on each.

If the developer asks you to carry out the suggestion, build the new branches from the merge base. Leave the current branch untouched for the developer to compare against.
