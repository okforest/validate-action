---
"validate-action": minor
---

D2 now ships with the action instead of being downloaded from npm when a tree has a `d2` block ([#65](https://github.com/okforest/validate-action/issues/65)), so D2 diagrams are checked even on a runner that can't reach npm. The action's own download is larger (about 8 MB, from 2 MB).
