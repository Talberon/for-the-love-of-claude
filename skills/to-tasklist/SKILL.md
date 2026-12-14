---
name: to-tasklist
description: Turn one Jira ticket into a private HTML tasklist artifact. The page holds a diagram of the pipeline the ticket delivers, the ticket's acceptance criteria and a task list grouped by stage. Each task says why it matters, where to look and what to follow up outside the repo, ticks save for everyone who opens the page, and later changes are marked as updates. Use when the user runs /to-tasklist with a Jira key or URL, or asks to turn a ticket into a checklist, task list or tracker page, even if they don't name this skill. Not for a study page (use tutorial) or a branch overview (use branch-summary).
---

# To tasklist

Turn one Jira ticket into a page that tracks the ticket's work until it's done. The page has four parts:

- a diagram of the stages the ticket's work passes through, which fill in as tasks are ticked;
- the acceptance criteria, each marked met or partly met from the tasks linked to it;
- a task list grouped by stage, where each task says why it matters and where to look;
- a footer that names the sources and commits the page was written from.

The argument is a Jira key, such as `SHOP-142`, or a ticket URL.

## The template

`~/.claude/skills/to-tasklist/examples/tasklist.src.html` is the page for a made-up ticket. Start from it, not from scratch. Its markers paste in the house style, the `diagram` skill's files and `tasklist.js`, which holds the progress diagram, the task list, the tick saving, the update subpanes and the follow-up panel. You write only the content:

- the header and the footer;
- everything between `Page data` and `End of page data` in the script, whose comments give each format.

Build the page as the Building a page section of `~/.claude/skills/tidy-page/SKILL.md` says.

## 1. Read the ticket

- If the user gave no ticket, ask for one and stop.
- Load the Atlassian tools with ToolSearch, then read the ticket's description, acceptance criteria, comments, parent epic, subtasks and linked tickets.
- Read each linked ticket that blocks this one, or that this one depends on.
- If the ticket has no acceptance criteria, derive them from the description. Say so in the page header and in the reply.

## 2. Research from sources, not memory

Follow section 2 of `~/.claude/skills/tutorial/SKILL.md`. A tasklist adds these steps:

- Record the repo, branch and commit of the code you read, for the footer.
- Read the docs the ticket links. If you can't read a doc, list it in the footer and mark the tasks that depend on it as needing a decision.
- List any fact you couldn't verify in the reply.

## 3. Plan the stages and the tasks

**Stages.** Pick four to eight stages: the components the ticket's work passes through, in the order the data or the request flows. Put the main flow on the top row. Put side flows, such as pull request checks or a service that waits on another, on a second row.

**Labels.** Give each task a short kebab-case label, such as `reg-fetch`. The user names tasks by their labels, and the labels key the saved ticks, so never rename a label once the page is published.

**Acceptance criteria.** Link every criterion to at least one task, and every task to at least one criterion by number.

**Status.** Give each task one status:

| Status | When |
| --- | --- |
| `done` | The code or config exists on the main branch. This doesn't mean it has run in an environment |
| `part` | Some of the work exists. The task's text says what is missing |
| `todo` | Nothing exists yet |
| `decide` | The work needs a decision first. The task names who decides |
| `block` | The work waits on another ticket. The `block` label in `S` names that ticket |

A `done` task starts ticked.

**Scope.** Mark a task with `scope` only when it is outside the first working version:

- `deferrable` means the first working version may not need the task. The user decides whether to include it, so don't decide for them.
- `after-mvp` means the task is deferred or superseded.
- Give each scoped task a `scopeNote` that says why.

**Titles.** Write a title as an instruction for work, such as "Export refunds in the nightly file". For a settled decision, start the title with "Decided:" or "Agreed:". For an open decision, start it with "Decide".

**Why, and where to look.** The `why` text says what is true now and what to do. For a decision, it says who decided, on what date, which options were rejected and why. A line that starts with `- ` becomes a bullet, and text in backticks becomes code. The `hints` list names the places to look: files with line numbers, tickets, docs, other artifacts and commands. Hints are HTML.

**Follow-ups.** A follow-up is work someone has to do outside the repo and its code, such as:

- talking to a stakeholder;
- asking another team or person to change or decide something;
- raising a point with another component's owners;
- acting on a side effect in another repo or system.

A link to a change request isn't a follow-up. Asking the request's owner to agree to the request or answer a question about it is one. Put each follow-up in the task's optional `followups` list, never in `why` or `hints`. Write each item as `{ party, text }`:

- `party` names who acts: a person, a team, a repo's owners, or another ticket and its developer, such as "Payments team" or "SHOP-150 owner". Use one name for each party across the page.
- `text` is the work, in the same markup as `why`.

List every party in `PARTIES` in the page data, most involved first. The page shows a task's follow-ups in a blue panel headed "Follow up outside this repo", each item led by its party. A card in the aside lists the tasks with follow-ups under each party, in `PARTIES` order, so a task with two parties appears under both.

## 4. Write the page

- **Wording:** read `~/.claude/skills/tidy-prose/SKILL.md` fresh, and apply it to every piece of visible text, including the task text in the script. Write lists to the Lists rules in section 4 of `~/.claude/skills/tidy-page/SKILL.md`. Use the names the project already uses, as the "Reuse existing terms" rules in `~/.claude/skills/tidy-docs/SKILL.md` say.
- **Title:** give the page a `<title>` of two to four words, such as "SHOP-142 Refund Ledger".
- **Saved ticks:** set `DOC` to `progress/<ticket key in lower case>`.
- **Diagram:** the page's diagram is the progress diagram in `~/.claude/skills/diagram/SKILL.md`, and follows that skill's rules. Write `STAGES`, `EDGES`, `REGIONS` and `DIAGRAM_LABEL` in the page data. Lay the stages out on the template's grid: boxes 150 by 64, the top row at `y=90` with stages 270 apart, and the second row at `y=240`.
- **Glossary:** follow `~/.claude/skills/tooltip/SKILL.md`. A tasklist has no concept pills, so every `GLOSS` entry has three fields.
- **Companion pages:** list them in `READS`, such as explainers or change requests, with what each one is for.

## 5. Check, then publish

Run the checks in section 7 of `~/.claude/skills/tidy-page/SKILL.md` and in the Check section of `~/.claude/skills/diagram/SKILL.md`, and add these:

- Every task label is unique, and every task's `stage` exists.
- Every criterion has a task, every stage has a task, and every edge joins two stages.
- Every follow-up sits in `followups`, and no `why` or `hints` holds one.
- Every follow-up has a `party`, and every party is in `PARTIES`.

Fix what you find in one pass. To publish a new page, follow the Artifact tool's steps for a new artifact. The page declares the `db` capability, so it saves ticks for everyone. Load the `artifact-capabilities` skill before you pass `capabilities`. Use the icon `checklist`.

## Updating a published tasklist

- **Read, back up and republish** as sections 1 and 7 of `~/.claude/skills/tidy-page/SKILL.md` say. Read before every publish, because another session may have edited the page. After each publish, read the page's data once to confirm the saved ticks are still there.
- **Edit the page data.** Change the page data block and the header and footer in the published HTML, and leave the pasted code as it is. To pick up a newer template, move the page's data, header and footer into a fresh copy of `tasklist.src.html` and build it.
- **Mark changes.** Start each paragraph or bullet you add or change in a task's `why` or `followups` with `[Updated <day> <Month>] `, such as `[Updated 4 December] `. Mark every changed item, even when several share a date. The page doesn't show a pill on each item. It gathers a section's items that share a date into one subpane at the end of that section, labelled once at the top, such as "Updated 4 Dec". A section with updates from several dates gets one subpane per date, newest first. A task added after the first publish gets the same mark on its first line. Leave unchanged text unmarked.
- **Move follow-ups.** If a task's `why` or `hints` holds a follow-up, move the item into `followups` and delete it from where it was. Mark the moved item only if its wording changes.
- **Give follow-ups a party.** If a page has follow-ups written as plain strings, turn each into `{ party, text }`, add `PARTIES`, and pick up the newer template so the aside groups them. Adding a party doesn't change the wording, so it needs no mark.
- **Keep labels.** Never rename or delete a task the user may have ticked. If a task is superseded, keep it, set its `scope` to `after-mvp`, and start its `why` with "Superseded on <date>." followed by what replaced it.
- **Record decisions.** Write each decision into its task's `why`, with who made it and when, and change the task's status to match.
- **Drop dead history.** Remove text about work that wasn't kept, such as an abandoned first attempt. Keep only what still applies.
- **Refresh sources.** When you read a newer commit or a new doc, update the footer.

## Report

In the chat reply, give these parts:

- the link, and a note that the page is private until the user shares it;
- the stages, and the number of tasks for each status;
- the `deferrable` tasks the user needs to decide on;
- the decisions the page marks as open, and who decides each one;
- the docs you couldn't read, and any facts you couldn't verify.
