---
name: tidy-prose
description: Tighten human-facing prose so it reads quickly and clearly. Covers comments, doc comments such as TSDoc, KDoc or DocC, docs, READMEs, commit messages, test names, and log and error messages. Use when the user asks to tidy, tighten, proofread, copy-edit or clean up the wording of text, a doc or a comment, even if they don't name this skill.
---

# Tidy prose

Rewrite text a person reads so they understand it at once. The scope is what the user names, otherwise the prose the branch changed relative to `main`. Leave the rest alone.

Test names are prose. Each one states the behaviour it checks as a sentence.

Rules in the repo's `AGENTS.md`, `CLAUDE.md` or glossary take precedence over these.

## Length

- Keep a document under five minutes of reading. Cut or split it; don't compress it.
- Delete sentences that restate the heading or the code.
- Give each paragraph one topic, and put the main fact first.
- End a piece when its point is made. Don't close with a summary of what it already said.
- Keep one tense, one way of addressing the reader and one tone throughout a piece.

## Word choice

- Avoid claudeisms: "robust", "seamless", "leverage", "ensure", "comprehensive", "it's worth noting", "not just X but Y", em-dash asides, and lists of three adjectives.
- Avoid jargon. Use the glossary's term where one exists.
- Prefer simple copulas such as "is" or "are" over "serves as", "functions as", "marks", "represents", and use "has" instead of "boasts", "features", "offers", "presents", etc.
- Write absolute dates, such as "4 December 2026".
- Cut small qualifiers such as "a bit", "rather", "quite", "very" and "somewhat".
- Cut a modifier that repeats its word: "blare loudly", "completely finished", "tall skyscraper".
- State claims at their true size. Don't call a change "major", "critical" or "huge" unless it is.
- Use contractions such as "don't" and "it's".

## Sentence structure

- Give every clause a subject, except commands. "Returns early when empty." becomes "The function returns early when the list is empty."
- Write out conditions a noun phrase hides: "the billing address if there's no shipping address", not "the fallback address".
- Use the active voice when you know who acts.
- Don't stack more than three nouns.
- Keep "that" or "which" at the start of a relative clause, especially when the clause's subject is a function named with a verb: "the files that build writes are cached", not "the files build writes are cached". Rewrite any garden-path sentence, one a reader misparses on first read and has to restart.
- Use the verb, not a noun made from it: "decide", not "make a decision"; "validates", not "performs validation of".
- Start a sentence with "But" when its direction turns, instead of placing "however" mid-sentence.
- Write each instruction as a command, one per sentence.
- Put a condition before the instruction it controls.
- Don't write "X, so Y" to claim a consequence. Keep the half the reader needs, or split it, and replace "never" or "always" with the real condition.
- Negate the verb, not its object: "doesn't write a row", not "writes no row".
- Repeat the noun instead of any word that points back to an earlier sentence, such as "it", "this", "both", "neither", "each" or "the former".

## Reporting

After editing, list the files touched and any rewrite where you were unsure the meaning survived.
