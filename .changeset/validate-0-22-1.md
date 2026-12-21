---
"validate-action": minor
---

Bundles `@okforest/validate` 0.22.1, the same rules as the [OKForest CLI 0.22.1](https://github.com/okforest/cli/releases/tag/okforest%400.22.1), and checks D2 diagrams with D2.js 0.5 ([D2 v0.12](https://github.com/d2lang/d2/releases/tag/v0.12.0)).

- The `diagrams` setting is retired, since OKForest now always draws Mermaid diagrams with Mermaid itself: `okforest/settings-keys` warns that it's an unknown setting, so remove it from `.okforest/settings.yaml`.
- D2 diagrams are read as D2 v0.12 reads them: named ports and connections to connections pass, and a shape named `layout` must be quoted.
