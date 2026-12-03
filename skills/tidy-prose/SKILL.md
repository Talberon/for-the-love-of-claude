---
name: tidy-prose
description: Tighten human-facing prose so it reads quickly and clearly. Covers comments, doc comments such as TSDoc, KDoc or DocC, docs, READMEs, commit messages, test names, and log and error messages. Use when the user asks to tidy, tighten, proofread, copy-edit or clean up the wording of text, a doc or a comment, even if they don't name this skill.
---

# Tidy prose

Rewrite text a person reads so they understand it at once. The text in scope is whatever the user names. If they name nothing, it is the prose the current branch added or changed relative to `main`. Leave the rest of each file alone.

Test names count as prose. A test name states the behaviour it checks as a sentence a reader understands without opening the test.

Where the repo's `AGENTS.md`, `CLAUDE.md` or glossary sets a stricter or more specific rule, the repo's rule wins.

## Length

- Keep each section short enough to understand at once. A whole document should take five minutes or less to read. Cut it or split it rather than compress it.
- Don't overexplain. Delete sentences that restate the heading or the code.
- Give each paragraph one topic, and put the most important fact first. A reader who stops after the first sentence still learns the main point.

## Word choice

- Avoid claudeisms: "robust", "seamless", "leverage", "ensure", "comprehensive", "it's worth noting", "not just X but Y", em-dash asides, and lists of three adjectives.
- Avoid jargon the reader may not know. Use the repo glossary's term where one exists.

## Sentence structure

- Give every clause a subject. "Returns early when empty." becomes "The function returns early when the list is empty."
- Spell conditions out. A noun phrase can hide a condition: "pass the fallback address" really means "pass the billing address if the user gave no shipping address". Write the condition.
- Use the active voice when you know who acts. "The config is loaded at startup" becomes "The server loads the config at startup."
- Don't stack more than three nouns. "user session token refresh handler" becomes "the handler that refreshes a user's session token".
- Write one instruction per sentence, as a command. "You should clone the repo and then install the dependencies" becomes "Clone the repo. Install the dependencies."
- Put a condition before the instruction it controls, so the reader knows whether the instruction applies before reading it. "Delete `dist/` if the build fails" becomes "If the build fails, delete `dist/`."
- Name the thing again rather than referring back to it. Replace "the former", "the latter", "this", "it", "do so" and "the same" with the noun whenever the reader would have to look back to resolve them.

## Reporting

After editing, list the files touched and any rewrite where you were unsure the meaning survived.
