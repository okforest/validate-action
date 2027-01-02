---
"validate-action": minor
---

A pull request now fails only for the problems it adds, not for those already on the branch it's going into ([#70](https://github.com/okforest/validate-action/issues/70)).

- The older ones are listed apart in the job summary, aren't annotated on the pull request, and have `existing: true` in the JSON report. The outputs still count everything.
- A pull request that changes the tree's settings, a type's schema, or its OKF version passes even when older pages break the new rules, with a warning that says how many problems it leaves.
- This needs `fetch-depth: 0` on `actions/checkout`, as the secrets scan does. Without it, everything counts, as before.
- Pushes still check everything, and secrets always fail the run.

To count everything on pull requests too, set `enforce: all`.
