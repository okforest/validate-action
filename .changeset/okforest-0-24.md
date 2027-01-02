---
"validate-action": minor
---

Bundles `@okforest/validate` 0.24.0 (was 0.23.0), the same rules as the [OKForest CLI 0.24.0](https://github.com/okforest/cli/releases/tag/okforest%400.24.0), and D2.js 0.5.2.

- A tree can change the rules it's checked by, with `rules` in `.okforest/settings.yaml`: each can be `off`, `info`, `warning`, or `error`, except that what OKF requires is always an error. The log and the job summary say how many rules the tree relaxes, and the report lists every one it changes, in `adjusted`.
- `okforest/human-actor` warns when a `human:` actor looks like a group, such as `human:finance-team`.
- In an OKF 0.3 tree, a timestamp without its seconds, or without a colon in its offset, is now an error (`okf/datetime`), as OKF 0.3 says.
- A type schema's `pattern` that can't be checked in linear time, such as one with a backreference, is now an error on the schema, and a pattern can no longer hang a run.
- Front matter such as `title: *Important*` is an error where it's written, rather than stopping the whole run.
