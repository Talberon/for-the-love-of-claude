# Agent Instructions

This repo holds the source of Claude Code skills, one folder per skill under `skills/`. Each folder holds a `SKILL.md` and sometimes an `examples/` folder.

## Install the skills

Claude Code loads skills from `~/.claude/skills/`, and the skills refer to each other by paths under that folder. Each skill in this repo must be symlinked there.

At the start of a session, and after adding a skill, link every skill that isn't linked yet:

```sh
export MSYS=winsymlinks:nativestrict
for dir in skills/*/; do
  name=$(basename "$dir")
  [ -e ~/.claude/skills/"$name" ] || ln -s "$PWD/skills/$name" ~/.claude/skills/"$name"
done
```

On Windows, run the loop in Git Bash. The `MSYS` setting makes `ln -s` create a real symlink or fail, because Git Bash copies the folder by default. Other systems ignore the setting.

Windows allows symlinks only with Developer Mode on or from an elevated shell. If `ln` fails with "Operation not permitted", ask the user to turn on Developer Mode or approve an elevated shell.

If `~/.claude/skills/<name>` exists but isn't a symlink to this repo, leave it alone and tell the user.

## Add or change a skill

- Put a new skill in `skills/<name>/SKILL.md`, with `name` and `description` in its frontmatter.
- Add a row for the new skill to the table in `README.md`.
- Link the new skill into `~/.claude/skills/`.
- When a skill uses another skill's rules, load that skill rather than copy its rules.
- Run `/amnesia` and `/tidy-prose` on every skill file you write.

## How the skills fit together

- `tidy-page` owns the house style for HTML pages and the code every page shares: styles, text rendering, tooltips and hash-routed views, in `examples/`, and the build script in `scripts/`.
- `diagram` owns every diagram on a house-style page: the rules, the form order, the `--d-*` palette and the drawing and step-through code, in `examples/`. `tutorial`, `tidy-page`, `branch-summary` and `to-tasklist` follow it. Where `diagram` and `tutorial` disagree, `tutorial` wins.
- `tutorial`, `to-tasklist`, `branch-summary` and `pr-review` each keep a template in their own `examples/`, named `<name>.src.html`. A template holds only content and page data, and its `/* PASTE: <path> */` markers stand for shared files. `tidy-page/scripts/build.mjs` replaces the markers and checks the scripts parse.
- Code that only one skill's pages use lives with that skill, such as `tutorial/examples/quiz.js`, `to-tasklist/examples/tasklist.js` and `pr-review/examples/glossary.js`. Code that two or more skills use moves to `tidy-page/examples/`, or to `diagram/examples/` when it draws a diagram.
- `tooltip` holds the glossary tooltip rules. `tidy-page`, `tutorial`, `to-tasklist` and `branch-summary` follow them, and the tooltip code lives in `tidy-page/examples/terms.js`.

## When to use a skill

- Run `/tidy-prose` on any human-facing text you write, such as docs, READMEs, code comments and HTML artifacts.
- Run `/amnesia` on any text another agent or a new reader will load, such as `CLAUDE.md`, skills, prompts and handoffs.
- When the user wants to learn about a subject in a codebase, suggest `/tutorial`.
- When the user wants to plan the work for a Jira ticket, suggest `/to-tasklist`.
- Once a significant amount of work is done and the user is ready to open a pull request, suggest `/tidy-staged`, `/tidy-branch` and `/tidy-history`.
- When the user wants a branch checked for bugs or against its ticket, suggest `/pr-review`.
- When the user wants an overview of a branch to share, suggest `/branch-summary`.
- When the user wants to split a long Markdown document into shorter pages, suggest `/breakdown`.
