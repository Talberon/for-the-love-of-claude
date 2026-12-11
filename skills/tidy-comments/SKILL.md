---
name: tidy-comments
description: Tidy code comments so each one states a contract a reader can rely on. Public functions, methods, classes, interfaces and types get an idiomatic doc comment in the language's convention, such as TSDoc, JSDoc, KDoc, DocC, Javadoc, rustdoc, Go doc comments or Python docstrings. Private helpers get no comment unless they do something surprising. Comments never restate the code's logic, carry no examples a refactor would make stale, describe only the current behaviour and make sense without prior knowledge. Prose follows the tidy-prose and tidy-docs rules. Use when the user asks to tidy, review, add, fix or clean up code comments or doc comments, even if they don't name this skill.
---

# Tidy comments

Rewrite code comments so each one tells the reader something true and lasting that the code alone doesn't. The comments in scope are whatever the user names. If they name nothing, they are the comments on code the current branch added or changed relative to `main`. Leave the rest of each file alone.

Load the `tidy-prose` and `tidy-docs` skills and apply their rules, rather than working from memory, because their rules can change. From `tidy-docs`, apply these sections to comments:

- "Describe the current state";
- "State the subject's own behaviour, not exceptions";
- "Reuse existing terms".

A doc comment exists to explain code, so it may name code. Where a rule below is more specific than a rule in either skill, the rule below wins. Where the repo's `AGENTS.md`, `CLAUDE.md`, style guide or lint config sets a stricter rule, the repo's rule wins.

## Decide which code gets a comment

- Give every public function, method, class, interface, type and exported constant a doc comment. Public means visible outside its module or package: exported, `public`, or part of a published API.
- Write the doc comment in the language's own convention, and match the style the repo already uses:
  - TypeScript and JavaScript use TSDoc or JSDoc, with `@param`, `@returns` and `@throws`.
  - Kotlin uses KDoc, and Swift uses DocC.
  - Java uses Javadoc.
  - Rust uses rustdoc, with `# Errors` and `# Panics` sections.
  - Go uses a doc comment that starts with the symbol's name.
  - Python uses a docstring in the style the repo already follows, such as Google or NumPy style.
- Don't comment a private function or helper. The name, the signature and the code explain a private helper.
- Comment a private function or helper only when the helper does something a reader would find surprising. Examples are a workaround for a library bug, an order that must not change, a deliberate performance trade-off or a value that looks wrong but is correct. The comment then says why, in a sentence or two. It isn't a doc comment.
- Delete a comment that only restates the name or the signature, such as "Gets the user" above `getUser()`.

## State the contract, not the logic

- A doc comment says what the caller can rely on:
  - what each parameter means, including its unit, range and whether it may be empty or null;
  - what the function returns;
  - what errors the function throws or returns, and when;
  - any side effects, such as writing a file, sending a request or changing an argument;
  - any guarantee about order, thread safety, retries or caching that the caller depends on.
- Don't describe how the code does the work. "Loops over the orders and sums each total" restates the logic. "Returns the sum of the order totals, in cents" states the contract.
- Test each comment against a refactor. If someone rewrites the body and keeps the contract, the comment must still be true. If the comment would become false, it describes the implementation, so rewrite it as the contract or delete it.
- Leave out the names of private helpers, internal fields and the steps the code takes. Name only what the caller can see: the parameters, the return value, the errors and other public symbols.

## Leave out examples a refactor would make stale

- Don't put code examples in a comment if they call internal functions, depend on how the code is structured or repeat the implementation.
- Include an example only when the signature and the description don't make the call clear, and only when the example uses the documented symbol's public signature. Keep the example to the smallest call that shows the point.

## Make each comment stand on its own

- Describe what the code does now. Leave out history, such as "now", "no longer", "used to", "was changed to", "fixed" and "instead of the old X". The commit message holds the history.
- Don't present the code as an exception to a rule stated elsewhere, as in "unlike the other handlers" or "this breaks the usual pattern". Describe what the code does. If the code shows that the rule stated elsewhere is wrong, report the conflict to the user.
- Write each comment for a reader who hasn't seen the ticket, the pull request or the conversation behind the change. Don't lean on references a reader must chase, such as "see the discussion", "the bug", "as above" or "the usual case". State the fact the reference points at.
- Use the repo's existing terms. Don't coin a new name for an idea that already has one.
- Keep a `TODO` only when the TODO names the future change. Link its ticket when one exists. A `TODO` is the one place a comment may describe planned work.

## Mark unbuilt work as a TODO

- When a comment says that something isn't built, is a stub or works only for now, turn that part into a `TODO` that names the missing work and links its ticket if it has one, such as `TODO(SHOP-142): check the caller's role; until then every caller is allowed.`
- Put the `TODO` on its own line next to the code that is incomplete. Keep it out of a doc comment, so the doc comment states only what the code does today.
- Follow the repo's format for a `TODO`, such as a required prefix or ticket style.
- If a ticket probably covers the work but you can't find it, ask the user for it.

## Reporting

After editing, list these:

- the files touched;
- the public symbols that had no doc comment and now have one;
- the comments you deleted, grouped by reason, such as "restated the code" or "described history";
- any rewrite where you were unsure the contract survived;
- any comment whose claim you couldn't check against the code.
