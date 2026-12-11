---
name: tidy-staged
description: Tidy the documentation, code comments and variable names in the current project's uncommitted changes, by applying the tidy-docs and tidy-comments rules and renaming single-letter variables in the changed and new files only. Asks before touching any other file, which it does only when a change contradicts documentation elsewhere. Use when the user runs /tidy-staged, or asks to tidy, clean up or review the docs and comments in their uncommitted work or working tree, even if they don't name this skill. Not for a branch's committed changes (use tidy-branch), for splitting them by concept (use tidy-history) or for one named file (use tidy-docs or tidy-comments).
---

# Tidy staged

Apply the `tidy-docs` and `tidy-comments` rules to the uncommitted changes in the current project. The scope is the files those changes touch, and nothing else. Change only documentation, comments and the names of local variables and parameters, never the code's behaviour.

## 1. Find the scope

- Run `git status --porcelain` to list the staged, unstaged and untracked files. Untracked files that `.gitignore` excludes are out of scope.
- For each modified file, read `git diff HEAD -- <file>` to see which lines changed. A new file is changed in full.
- Leave out generated files, lockfiles, vendored code and binary files.
- If nothing is uncommitted, say so and stop.

The changed files are the scope. Within a modified file, tidy the lines the change added or edited. Also fix a nearby line in the same file when the change made it wrong, such as a comment above a function whose behaviour changed, or a README paragraph that describes a removed option.

## 2. Load the rules

Load the `tidy-docs` and `tidy-comments` skills and read them fresh, because their rules can change. Both skills load `tidy-prose` themselves. Their own scope sections don't apply here: this skill sets the scope.

- Apply `tidy-docs` to documentation in the scope: READMEs, guides, files under `docs/`, design docs, changelogs and HTML doc pages.
- Apply `tidy-comments` to code comments and doc comments in the scope.
- Leave other text that ships in code alone, such as log messages, error messages and test names, because changing it can break tests or callers. List anything there that breaks the `tidy-prose` rules in the report instead.

## 3. Name variables

Give each variable and parameter the change adds a name that says what it holds, such as `order` rather than `o`, or `timeout` rather than `t`. This covers function and method parameters, local variables and the parameters of callbacks.

- Keep a single-letter name only where convention expects one:
  - a loop index or counter, such as `i`, `j` and `k`;
  - the item variable of a loop whose body is a few lines, such as `x` in a three-line loop over `items`;
  - the parameter of a one-line callback, such as `x` in `items.map(x => x.id)`;
  - a name with a fixed meaning in its field, such as `x` and `y` for coordinates;
  - a short name the language's style guide prescribes for a specific role.
- Rename only what the change added or edited. Don't rename an exported or public name, a field, or anything a caller outside the file can see, because that breaks callers. List those in the report instead.
- Update every use of a renamed variable in its scope, and every doc comment that names it.
- Follow a stricter naming rule from the repo's `AGENTS.md`, `CLAUDE.md`, style guide or lint config.

## 4. Keep to the scope

Prefer edits to the changed files. Edit another file only when one of the changes contradicts that file's documentation, such as a README elsewhere that documents a flag the change removed.

When you find such a contradiction:

1. Stop before editing the other file.
2. Tell the user which file contradicts which change, and quote the line.
3. Ask whether they want the scope to grow to that file.
4. Edit the file only if they agree. Otherwise, list the contradiction in the report.

Don't edit another file only to tidy it, to rename a term to match the change, or to apply a rule it already breaks. List those in the report instead.

## 5. Check

- Don't stage, commit or revert anything. The user commits the result.
- If you edited code files, run the project's typecheck or lint if it has a quick one, because some tools parse doc comments.
- If you renamed a variable, also run the tests of the packages you touched.
- Reread each edited file's diff once, to confirm every edit touches only docs, comments or the names of local variables and parameters.

## Report

Give the parts that the `tidy-docs` and `tidy-comments` Reporting sections ask for, as one list:

- the files touched;
- the public symbols that gained a doc comment, and the comments you deleted, grouped by reason;
- any rewrite where you were unsure the meaning or the contract survived;
- any claim you couldn't check against the code;
- any idea the project names in two ways, and any rule stated elsewhere that a doc showed to be wrong;
- each contradiction you found in a file outside the scope, and whether the user agreed to widen the scope to it;
- any log message, error message or test name that breaks the `tidy-prose` rules;
- the variables you renamed, and any single-letter public name you left for the user.
