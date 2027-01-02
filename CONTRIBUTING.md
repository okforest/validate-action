# Contributing

Thanks for helping grow OKForest. The organization-wide guide
([okforest/.github](https://github.com/okforest/.github/blob/main/CONTRIBUTING.md))
covers licensing (Apache 2.0, inbound = outbound), Conventional Commits, and
example-data rules. This file covers this repository.

## Setup

    pnpm install
    pnpm build && pnpm test && pnpm typecheck && pnpm check

All four gates must pass before a PR; CI runs the same commands. `main` is
protected (the "Protect main" ruleset): changes land through pull requests
once `check` and both `self-test` jobs (Linux and Windows) pass. macOS is
tested weekly instead, since GitHub is short of macOS runners: run the
[macOS workflow](https://github.com/okforest/validate-action/actions/workflows/macos.yaml)
by hand before a release that changes how the action reads files, loads
D2, or downloads Betterleaks. Repository admins can bypass the ruleset, for small direct commits and for
merging "Version Packages" PRs, whose checks never run (GitHub runs no
workflows for PRs that a workflow opens). `pnpm install` fetches the pinned pnpm and Node versions automatically
(`packageManager` and `devEngines` in `package.json`).

**Never commit `dist/`.** GitHub runs an action straight from the repository
at the tag a workflow names, with no install or build step, so `dist/` is the
code users run, but it only needs to exist on release tags. It is gitignored
on `main`: `pnpm build` writes it (plus `dist/licenses.txt`) for local runs and
CI, whose self-test runs the action on that build, and CI's release job
commits that same build onto each release tag.

## Layout

| Path                                 | What it is                                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `action.yaml`                        | The action's inputs, outputs, and runtime (`node24`, `dist/index.js`).                                            |
| `src/main.ts`                        | The run: scan for secrets, read the tree, validate, then outputs, annotations, the job summary, and pass or fail. |
| `src/secrets.ts`, `betterleaks.toml` | The secrets scan, and its rules.                                                                                  |
| `src/betterleaks-pin.ts`             | The Betterleaks release it downloads, with checksums, written by `pnpm pin:betterleaks` (committed).              |
| `src/base.ts`                        | What a pull request adds: checks the commit it goes on top of, and marks what was there.                          |
| `src/summary.ts`, `src/locations.ts` | The job summary, and workspace paths and links for findings.                                                      |
| `scripts/copy-d2.mjs`                | Copies D2 into `dist/d2/` when the action is built.                                                               |
| `dist/`                              | The generated bundle GitHub runs: gitignored, built by `pnpm build`, committed only onto release tags.            |
| `fixtures/clean`, `fixtures/broken`  | Trees the self-test runs the action on: Linux and Windows in CI, macOS weekly.                                    |

## Updating dependencies

- **`@okforest/validate`** (the rules): bump it in `pnpm-workspace.yaml`,
  `pnpm install`, `pnpm build`, and update test expectations if the rules'
  findings changed. **When an okforest/cli release changes rules, the parser,
  or the report, follow it with a release here** (bump, plus a changeset), or
  Action users keep the old rules. A cli release without such changes (like
  0.2.2) can wait for the next one.
- **D2** ships in `dist/d2/`, copied from `node_modules` by the build, so
  upgrading it is the same as any other dependency. Each upgrade adds about
  6 MB to the release tags.
- **Betterleaks** isn't an npm package, so Dependabot can't track it. A weekly
  workflow (`betterleaks.yaml`) opens an issue when there's a new release. Run
  `pnpm pin:betterleaks`, which writes its version and checksums to
  `src/betterleaks-pin.ts`, then the tests, which run that version on examples.
  New rules can fail a user's CI on old content: read its release notes, scan a
  few real trees with it, and say in the changeset what it newly finds.
- **Dependabot** checks npm daily. A new `@okforest/validate` (with
  `@okforest/okf`) gets its own PR within a day of the cli release: add its
  changeset (the rules that changed, linking the cli's release notes) and
  merge it, then the Version Packages PR. Everything else is one grouped PR,
  kept up to date; it passes CI like any other, and merging it releases
  nothing: add a changeset when the update should reach users.

## Releasing

Releases go through Changesets: add a changeset (`pnpm changeset`) with your
change, and merging it to `main` opens a "Version Packages" PR. Merging that
PR (an admin bypass, as above) releases the version. CI runs on the merged
commit, and only when `check` and every `self-test` pass does its release job
run: it commits the `dist/` artifact that the self-test just ran on Linux
and Windows (not a new build) on top of the merged commit (on no
branch), tags that commit `v1.2.3`, moves the major tag (`v2`) to it, and
creates the GitHub Release from the version's `CHANGELOG.md` section. Nothing
is published to npm.

**Immutable releases.** The repository has release immutability on (Settings →
Releases), from v1.1.1: once a release is published, its tag (`v1.2.3`) can't
be moved or deleted, so `@v1.2.3` always means the same code. Fix a bad
release with a new patch release, not by moving its tag. Titles and notes can
still be edited. The major tag (`v2`) is a plain tag, not a release, so the
release job still moves it; the job warns if a new release didn't come out
immutable.

**Marketplace.** The Action is listed on the
[GitHub Marketplace](https://github.com/marketplace/actions/okforest-validate),
and each new release appears there on its own (v1.0.1 did). Only the first
listing was manual, since GitHub has no API for it: open the release, choose
**Edit**, tick **Publish this Action to the GitHub Marketplace**, accept the
Marketplace Developer Agreement, and update the release.

**Major versions.** A breaking change to inputs, outputs, or what fails the
step needs a major version (`v3`): users pinned to `v2` keep getting 2.x.
