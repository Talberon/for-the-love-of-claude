---
name: pr-review
description: Review a git branch against its base branch for high-impact correctness bugs in the branch's own changes, and check the branch against its ticket's acceptance criteria. Each suspected bug gets an impact level and a confidence percentage, and verifier subagents try to prove or disprove it before it reaches the report. Only proven, high-impact bugs make the report, which is a private paged HTML artifact laid out like a breakdown, with gaps in the acceptance criteria on their own page. Use when the user runs /pr-review, or asks to review a branch or PR for bugs or check it against its ticket. Not for an overview of what a branch does (use branch-summary) or for style and cleanup (use polish-pass). The skill runs in a subagent that can't see the conversation, so pass the branch, the base and the ticket key or URL in the argument when the user named them.
context: fork
agent: general-purpose
background: false
---

# PR review

Find the bugs a branch adds, prove each one, and check that the branch does what its ticket asks. The report is a short paged HTML artifact with four parts:

1. **Overview**: the verdict, the pages in reading order and a table of the findings.
2. **Bugs**: each proven bug, with its impact, its confidence, the scenario that triggers it and the proof.
3. **Acceptance criteria**: whether the branch meets each criterion in the ticket.
4. **Gaps in the criteria**: behaviour the branch has to handle that no criterion covers.

A short report with one real bug beats a long one. Report nothing just to have something to report. A clean branch gets a report that says so.

The argument may name a branch, a base branch and a ticket. Work out whatever it leaves out.

## 1. Find the range and the ticket

- **Branch:** the one the argument names, otherwise the current branch.
- **Base:** the one the argument names. Otherwise run `git symbolic-ref --short refs/remotes/origin/HEAD` and strip `origin/`, then fall back to whichever of `main` or `master` exists.
- **Range:** compare from the merge base, `<base>...<branch>`, so the review covers only the branch's own work. Review committed work only, and mention uncommitted changes in one line of the reply.
- **Ticket:** the one the argument names. Otherwise look for a key in the branch name, the commit messages and the pull request's description (`gh pr view --json title,body` or the repo's own PR tool). A key looks like `SHOP-142` for Jira, `#142` for a GitHub issue or `AB#142` for Azure Boards.

## 2. Read the ticket

- Load the Atlassian tools with ToolSearch for a Jira key. Use `gh issue view` for a GitHub issue, and `az boards work-item show` for Azure Boards.
- Read the description, the acceptance criteria, the comments and the parent epic. Comments often narrow or change a criterion.
- If the ticket has no acceptance criteria, derive them from the description, and say so on the criteria page and in the reply.
- If no ticket exists or the ticket can't be read, leave out the two criteria pages, and say why on the overview.

## 3. Read the change

Gather the facts in a few broad commands, then read selectively:

```bash
git log --reverse --format='--- %h %s%n%b' <base>..<branch>
git diff --stat=200 <base>...<branch>
git diff <base>...<branch>
```

- Read every changed hunk in full, with enough of the file around it to know what the hunk's inputs can be.
- Read the callers of each changed function, and the code each changed function calls. Most bugs sit where new code meets old code.
- Read the tests the branch adds, and note which paths they don't reach.
- For a very large branch, hand the reading of one area to an Explore agent. Keep the judging yourself.

## 4. List the suspects

While you read, write down each place where the change may give a wrong result. A suspect is a concrete scenario: an input or a state, the path it takes and the wrong outcome. A suspect that you can't state as a scenario isn't one yet.

Keep a suspect only when all of these hold:

- **It's in scope.** The branch adds or changes the faulty lines, or makes an old fault reachable. Leave out bugs that exist on the base branch unchanged.
- **It's about correctness.** The scenario ends in wrong data, a crash, a security hole, a broken contract with a caller or an acceptance criterion the branch fails.
- **It has high impact.** Its impact level, below, is Critical or High.

Leave out style, naming, structure, design choices, missing tests, performance and cleanups, unless one of them causes a wrong result.

Give each suspect an impact level, for what happens if the branch merges without a fix:

| Impact | When |
| --- | --- |
| Critical | The scenario loses or corrupts data, opens a security hole or takes a service down |
| High | The scenario gives a wrong result or a crash that a user or a caller hits in normal use |
| Below high | Anything less, such as a wrong result on a rare path that does little harm. Drop the suspect |

Give each suspect a starting confidence, as a percentage, that the scenario happens as stated.

## 5. Prove each suspect

Spawn one verifier subagent per suspect with the Agent tool, all in one message so they run in parallel. Set `isolation: "worktree"` on each one, so the verifier can write and run tests without touching the user's working tree.

Give each verifier only what it needs, and not your reasoning:

- the repo path, the branch and the range;
- the scenario, as steps;
- the files and lines involved;
- the task, in these words: "Try to make this scenario happen, and try just as hard to show it can't. Prefer a test that fails on the branch. Otherwise trace the path through the code, and name each assumption you couldn't check. Return one verdict, proven, disproven or unclear, the proof, who can reach the scenario and a confidence percentage."

Recheck each suspect's impact level against who the verifier found can reach the scenario. Then set each suspect's final confidence from the proof:

| Confidence | Proof |
| --- | --- |
| 90–100% | A failing test, or a run that reproduces the wrong outcome |
| 75–89% | A trace through the code from input to wrong outcome, with at most one named assumption the verifier couldn't check |
| Below 75% | Anything weaker |

Drop every suspect below 75%, and every suspect a verifier disproved. Count the dropped suspects for the overview, but leave their details out of the report.

## 6. Check the acceptance criteria

For each criterion, in the ticket's order and wording, give one status:

| Status | When |
| --- | --- |
| Met | Code on the branch does what the criterion asks, and you can point to the code or a test |
| Partly met | Some of the criterion is done. The evidence says what is missing, and links the bug if a bug causes the gap |
| Not met | Nothing on the branch does what the criterion asks |
| Can't tell | The criterion depends on something outside the repo. The evidence names what to check |

Then list the **gaps in the criteria** separately. A gap is behaviour the branch has to handle that no criterion states, such as an error path, an empty input, a limit or a default. Say what the branch does for each gap, and leave the decision to the ticket's author. A gap isn't a bug, so it never appears on the Bugs page.

## 7. Write the report

**What the report says.** Describe each bug by its scenario and its wrong outcome. Name only the files, functions and lines a reader needs to find the bug. Don't describe or judge the codebase's design, its patterns or its structure, and don't suggest redesigns. A fix appears only as the smallest change that removes the bug.

**Layout.** Read `~/.claude/skills/breakdown/SKILL.md`, and lay the report out as its section 4 lays out a folder, with each file as one page of the artifact:

- The Overview page plays the part of `README.md`. It holds the verdict, a callout for each Critical bug, a numbered "Pages" list with one line per page and a findings table.
- Each other page plays the part of a numbered subpage, and takes about five minutes to read. If the Bugs page runs past 1,300 words, split it on finding boundaries into "Bugs 1", "Bugs 2" and so on.
- The Glossary page plays the part of `GLOSSARY.md`. The first use of each term on every other page links to the term's entry.

**Wording.** Follow step 3 of `~/.claude/skills/breakdown/SKILL.md`, which applies the tidy-prose rules. Leave code, error messages and the ticket's criteria exactly as the source has them.

**The template.** Start from `~/.claude/skills/pr-review/examples/review.src.html`, and build the page as the Building a page section of `~/.claude/skills/tidy-page/SKILL.md` says. Its markers paste in the house style, `views.js` and `glossary.js`, which renders the Glossary page and links each term's first use. You write only the content:

- the header, with the title, the range, the commit and the review date;
- one `<section class="view">` per page, with its `id` and `data-title`;
- `GLOSS`, in the page data block.

Give each bug an `id` such as `bug-currency`, so the findings table and the criteria page can link to it. Each bug's heading carries two tags, as the template shows:

- the impact level, in red for Critical and amber for High;
- the confidence, in the neutral accent colour.

Under each bug's scenario, an "If not fixed" line says in one sentence what happens once the branch merges, and to whom.

## 8. Check, then publish

Check these points once, and fix what you find in one pass:

- Every reported bug has a scenario, a proof, an impact of Critical or High, a confidence of at least 75% and a location the branch changed.
- No bug restates a gap in the criteria, and no gap restates a bug.
- No sentence comments on design, structure or style.
- Every criterion from the ticket appears once, in the ticket's order.
- Every glossary entry is linked from at least one page.
- The page's script parses. The build script checks this.

Publish the built `<name>.html` with the Artifact tool, following its steps for a new artifact. Give it a `<title>` such as "SHOP-142 Review", and the icon `bug`. If the Artifact tool isn't available, return the file's absolute path, and say that the caller should publish it.

## 9. Report

Return these parts to the caller:

- the link, and a note that the page is private until the user shares it;
- the verdict in one sentence;
- each reported bug, with its impact, its confidence and its proof;
- the number of criteria for each status, and the number of gaps;
- the number of suspects dropped;
- anything you couldn't read, such as the ticket or a linked doc.
