---
name: tidy-history
description: Check a finished branch's commit history against its base and suggest how to split it. Suggests replaying the changes on a new branch with one commit per concept when commits cross conceptual boundaries, and a stacked PR when the branch addresses more than one concept. Use when a feature is complete and committed, and the user asks whether the history is ready for review.
disable-model-invocation: true
---

# Tidy history

Check whether a finished branch's commits split cleanly by concept, so each commit and each PR can be reviewed alone.

## Working rules

- **Suggest only.** Never create branches, commit, rebase or push unless the developer asks you to.
- **Run only on committed work.** If the working tree has uncommitted edits, ask the developer to commit them or confirm they belong outside the branch before you start.

## 1. Find the scope

The base is `main` unless the developer names another branch. If a base they name looks wrong, ask before using a different one.

```bash
git merge-base <base> HEAD
git log --reverse --stat <merge-base>..HEAD
```

Read the diff of any commit whose message and file list do not make its concept clear.

## 2. Name the concepts

List the concepts the branch addresses, such as a bug fix, a refactor, a new feature or a docs change. A concept is a change one commit message can describe without "and".

## 3. Check the history

- **A commit that crosses concepts**, such as a bug fix mixed with an unrelated rename. Suggest replaying the changes on a new branch with one commit per concept. List the commits in order, and the files or hunks that go in each.
- **More than one concept on the branch.** Suggest a stacked PR: one branch per concept, each based on the one before. List the branches in order and the commits on each.

If every commit holds one concept and the branch holds one concept, say the history is ready for review and stop.
