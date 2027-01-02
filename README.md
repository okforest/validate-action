# OKForest Validate

[![CI](https://github.com/okforest/validate-action/actions/workflows/ci.yaml/badge.svg)](https://github.com/okforest/validate-action/actions/workflows/ci.yaml)
[![Coverage](https://codecov.io/gh/okforest/validate-action/graph/badge.svg)](https://codecov.io/gh/okforest/validate-action)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-green)](./LICENSE)

A GitHub Action that validates [Open Knowledge Format (OKF)](https://github.com/open-knowledge-format/open-knowledge-format)
trees on every pull request: the OKF specification, by the version each tree
declares (0.2 or 0.3), OKForest conventions, and D2 and Mermaid diagram
syntax. Each finding is annotated on its file and line, the job summary lists
them all, and errors fail the check. First, it [scans for secrets](#secrets-scan)
such as passwords and API keys. Validation runs [`@okforest/validate`](https://github.com/okforest/cli/tree/main/packages/validate),
the same rules as `npx okforest validate`.

```yaml
# .github/workflows/okforest-validate.yaml
name: OKForest Validate

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0 # for the secrets scan, and to compare a pull request with its base
      - uses: okforest/validate-action@v2
```

No Node setup or install step is needed. The action runs on Linux, macOS, and
Windows runners.

## Inputs

| Input          | Default | What it does                                                                               |
| -------------- | ------- | ------------------------------------------------------------------------------------------ |
| `path`         | `.`     | The tree's root folder, relative to the workspace.                                         |
| `fail-on`      | `error` | What fails the step: `error`, `warning` (errors or warnings), or `never` (report only).    |
| `enforce`      | `new`   | On a pull request, what counts toward `fail-on`: `new` findings only, or `all` of them.    |
| `secrets-scan` | `true`  | Scan the repository and its history for secrets before validating. `false` skips the scan. |
| `diagrams`     | `true`  | Check D2 and Mermaid diagram syntax. `false` skips the checks.                             |
| `annotations`  | `true`  | Annotate each finding on its file and line.                                                |
| `summary`      | `true`  | List every finding in the job summary.                                                     |

Warnings and info never fail the step by default. A conformant tree with, say,
a broken link still passes: the OKF specification says never to reject a bundle
for that.

## Outputs

| Output                        | What it is                                                                                          |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `ok`                          | `true` when there are no errors (warnings and info allowed). `false` when secrets are found.        |
| `errors`, `warnings`, `infos` | How many findings of each severity.                                                                 |
| `report`                      | Path to the JSON report: the same document as `okforest validate --format json` (schema version 1). |

When secrets are found the tree isn't validated, so only `ok` is set.

For example, to keep the report with the run:

```yaml
- uses: okforest/validate-action@v2
  id: okf
  with:
    path: knowledge
    fail-on: never
- uses: actions/upload-artifact@v7
  with:
    name: okf-report
    path: ${{ steps.okf.outputs.report }}
```

## Secrets scan

Before validating, the action scans for passwords, API keys, tokens, and
private keys with [Betterleaks](https://github.com/betterleaks/betterleaks):
its built-in rules, plus [one of ours](betterleaks.toml) for passwords written
in text ("the Wi-Fi password is …"). It reads the whole Git repository, not
just `path`: every commit, branch, and tag that was checked out.

- **Set `fetch-depth: 0`** on `actions/checkout`. By default it fetches only
  the latest commit; the action then scans that, and warns that the history
  wasn't checked.
- **Any secret fails the step**, even with `fail-on: never`, and the tree isn't
  validated, since validation messages can quote a page's text. The log,
  annotations, and job summary say where each secret is, never its value.
- **If the scan can't finish, the step fails.** That includes a runner that
  can't download Betterleaks (about 12 MB, from GitHub, checked against the
  checksum pinned in this release) and a partial clone (`filter`).
- **Found secrets are never sent anywhere**, to check whether they work or for
  any other reason.

**If it finds a secret, replace it** (change the password, or revoke the key)
wherever it's used. Deleting it from the page isn't enough: it stays in the Git
history, where the scan will keep finding it. Once it's replaced, rewrite the
history or ignore the old value, as below.

### False positives

Before committing the line, add `betterleaks:allow` to it, in a comment:

```md
Password: correct-horse-example <!-- betterleaks:allow -->
```

Once it's committed, earlier commits still have the line without the comment.
Ignore the value instead: put its fingerprint in a `.betterleaksignore` file at
the repository's root, one per line. To get it, with
[Betterleaks](https://github.com/betterleaks/betterleaks#installation)
installed:

```sh
curl -sSfLO https://raw.githubusercontent.com/okforest/validate-action/v2/betterleaks.toml
betterleaks git . --config betterleaks.toml --redact --silent --output findings.json
jq -r '.findings[] | "\(.location.path):\(.location.start_line) \(.match.fingerprint)"' findings.json
```

## Diagram checks

D2 and Mermaid ship with the action, so nothing is downloaded to check them.

Mermaid 13 checks every diagram type, pie charts and git graphs included. A
diagram over one of Mermaid's limits (such as subgraphs nested over 100 deep)
is reported as not checked.

## Pull requests

A pull request fails only for the problems it adds. Those already on the branch
it's going into are listed apart in the job summary, aren't annotated, and have
`existing: true` in the JSON report. The `ok`, `errors`, `warnings`, and
`infos` outputs still cover everything.

- **It's compared with its target branch**, whatever that's called, never with
  your last push: an error you haven't fixed yet still fails.
- **The whole tree is compared**, so a link you break by deleting a page counts,
  though you didn't edit the page it's on.
- **If you change the rules** (the settings, a type's schema, or the tree's OKF
  version), pages that now break them don't fail the pull request. A warning
  says how many problems it leaves, since the push that merges it checks
  everything.
- **Secrets always fail it**, new or old.

This needs `fetch-depth: 0` on `actions/checkout`. Without it, a warning says
so and everything counts. Everything also counts on a push or any other run,
and on pull requests too with `enforce: all`.

## Changing the rules

A tree can change the rules it's checked by, in its `.okforest/settings.yaml`,
so the action, the CLI, and everyone editing the tree go by the same ones:

```yaml
rules:
  okforest/slug: off
  okf/broken-link: error
```

Each rule can be `off`, `info`, `warning`, or `error`. What OKF requires is
always an error. The log and the job summary say how many rules the tree
relaxes, and the JSON report lists every rule it changes, in `adjusted`.

## Annotations

GitHub keeps at most 10 error, 10 warning, and 10 notice (info) annotations
per step, and 50 per job. The job summary always lists every finding, linked
to its line.

Each finding names its rule, which links to the rule's page on
[www.okforest.ai/docs/rules](https://www.okforest.ai/docs/rules/): from the
job summary's Rule column, at the end of each annotation, and as `docs` on
each finding in the JSON report.

## Moving from v1

`v2` adds the secrets scan. To upgrade:

1. Change `@v1` to `@v2`, and set `fetch-depth: 0` on `actions/checkout`.
2. If your workflow already runs Betterleaks (`okforest init` and the company
   knowledge template add it), remove its version variable, its install and
   scan steps, and `.betterleaks.toml`.

`secrets-scan: false` keeps `v1`'s behavior. Everything else is the same.

## Versions

`okforest/validate-action@v2` follows the latest 2.x release. Pin a release
(`@v2.0.0`) or a commit SHA for fully reproducible runs. See
[CHANGELOG.md](CHANGELOG.md) and the [releases](https://github.com/okforest/validate-action/releases).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [Apache 2.0](LICENSE);
the bundled third-party licenses are in each release's `dist/licenses.txt`
([latest](https://github.com/okforest/validate-action/blob/v2/dist/licenses.txt)).
OKForest™ is a trademark of Preneur LLC ([trademarks](TRADEMARKS.md)).
