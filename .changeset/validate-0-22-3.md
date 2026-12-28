---
"validate-action": patch
---

Bundles `@okforest/validate` 0.22.3 (was 0.22.1), the same rules as the [OKForest CLI 0.22.3](https://github.com/okforest/cli/releases/tag/okforest%400.22.3). In an OKF 0.3 tree, `okf/broken-link` now warns about a `sources[].resource` path written from the tree's root without its leading `/`, such as `policies/refunds.md` in a concept in another folder, as it already did for the other path fields. The new warnings fail a run only with `fail-on: warning`.

Diagram checks run on D2.js 0.5.1 (downloaded and verified, as before), the version those rules now expect.
