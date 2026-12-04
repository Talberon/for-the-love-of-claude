---
name: amnesia
description: Remove history from text so it states only what is true now. Cuts reversed decisions, rejected options, corrections, conversation history and exceptions to rules. Use when the user runs /amnesia or asks to remove history from text, and when writing text another agent or a new reader will load, such as CLAUDE.md, AGENTS.md, skills, prompts, plans, handoffs, tickets, comments and docs. Not for changelogs, release notes, decision records, migration guides, commit messages or PR descriptions.
---

# Amnesia

Rewrite text as if the current state had always been true. History wastes an agent's context and pulls it back toward the old behaviour.

## Scope

- The scope is the text the user names. If the user names nothing, the scope is the lines the uncommitted changes add or edit.
- While this skill is loaded, apply it to any text you write.
- Skip changelogs, release notes, decision records, migration guides, commit messages and PR descriptions.
- If the repo's `AGENTS.md` or `CLAUDE.md` sets a stricter rule, follow the repo's rule.

## Remove

- Change words: "now", "no longer", "anymore", "still", "again", "previously", "originally", "used to", "replaced", "new", "updated", "recently", "going forward", "as of".
- Reversed decisions and rejected options. Keep the choice that stands.
- Corrections, such as "UPDATE:", "Correction:", struck-through text and apologies.
- Amendments, such as "Edit:" or "ignore step 3". Rewrite the text the amendment changes, then delete the amendment.
- Exceptions and overrides. Merge each exception into its rule so the rule states its real condition.
- Conversation history, such as "as discussed" or "per your feedback". Keep the decision.
- Dates and versions that mark a change. Keep one the current state depends on.

## Rewrite

- State the current state in the present tense, as a fact or a command. Check it against the code or config when you can.
- Keep a reason that explains the current state. Delete a reason that explains why an old state was dropped.
- Keep a prohibition only when a new reader would otherwise do the forbidden thing.
- Don't point to the history, as in "see the git log".
- If you can't tell which state is current, ask the user.

| Before | After |
| --- | --- |
| The build now uses Vite instead of Webpack. | The build uses Vite. |
| Always squash commits. Exception: don't squash on release branches. | Squash commits on feature branches. Merge release branches without squashing. |
| 3. Read the key from `config.json`. … UPDATE: ignore step 3, use the environment. | 3. Read the key from the `API_KEY` environment variable. |
| IMPORTANT: never commit `.env` files again. | Don't commit `.env` files, because they hold secrets. |

## Report

List the files touched, any state you couldn't confirm as current, and each prohibition you kept.
