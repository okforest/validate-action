---
"validate-action": minor
---

Bundles `@okforest/validate` 0.20.4 (was 0.18.0), the same rules as the [OKForest CLI 0.20.4](https://github.com/okforest/cli/releases/tag/okforest%400.20.4):

- **`okforest/claude-md`** (warning): a `CLAUDE.md` in the tree is asked to become an `AGENTS.md`, the open convention that agents of every provider read.
- **`okf/draft-verified`** (warning): a concept with `status: draft` that's verified as it stands contradicts itself; mark it `stable` if the review approved it.
- **`okf/index-entries` also warns when one list in an `index.md` has the same page twice.**
- **`okf/broken-link`'s explanation weighs both link forms**, relative and from the tree's root.

Diagram checks run on D2 0.3.0 (downloaded and verified, as before) and Mermaid 12.4.0. The new warnings fail a run only with `fail-on: warning`.
