---
"validate-action": minor
---

Bundles `@okforest/validate` 0.21.0 and Mermaid 13, the same rules as the [OKForest CLI 0.21.0](https://github.com/okforest/cli/releases/tag/okforest%400.21.0). Every Mermaid diagram type is now checked, pie charts and git graphs included, where they were reported as not checked; a Mermaid syntax error is annotated in Mermaid 13's words at its line and column; and a diagram over one of Mermaid's limits is reported as not checked. The action is smaller too (`dist/` about 7.6 MB, from 11 MB).
