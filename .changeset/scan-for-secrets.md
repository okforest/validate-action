---
"validate-action": major
---

Scans the repository and its Git history for secrets, such as passwords and API keys, before validating ([#62](https://github.com/okforest/validate-action/issues/62)). It runs [Betterleaks](https://github.com/betterleaks/betterleaks) 2.0.3, downloaded and checksum-verified, with a rule of ours for passwords written in text.

**Breaking:** a secret now fails the step, even with `fail-on: never`, and so does a scan that can't finish, for example on a runner that can't reach GitHub. Set `secrets-scan: false` for v1's behavior.

To upgrade, change `@v1` to `@v2` and set `fetch-depth: 0` on `actions/checkout`, so the scan covers the full history. If your workflow already runs Betterleaks, remove those steps and `.betterleaks.toml`. See [Moving from v1](https://github.com/okforest/validate-action#moving-from-v1).
