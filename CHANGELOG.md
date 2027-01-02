# validate-action

## 2.1.1

### Patch Changes

- b604cc2: The job summary's list of problems from before a pull request is headed **Pre-existing** rather than "Already there", as the [OKForest App](https://www.okforest.ai/docs/app/) labels them.

## 2.1.0

### Minor Changes

- 634801a: A pull request now fails only for the problems it adds, not for those already on the branch it's going into ([#70](https://github.com/okforest/validate-action/issues/70)).
  
  - The older ones are listed apart in the job summary, aren't annotated on the pull request, and have `existing: true` in the JSON report. The outputs still count everything.
  - A pull request that changes the tree's settings, a type's schema, or its OKF version passes even when older pages break the new rules, with a warning that says how many problems it leaves.
  - This needs `fetch-depth: 0` on `actions/checkout`, as the secrets scan does. Without it, everything counts, as before.
  - Pushes still check everything, and secrets always fail the run.
  
  To count everything on pull requests too, set `enforce: all`.
- cf3ec7c: Bundles `@okforest/validate` 0.25.0 (was 0.23.0), the same rules as the [OKForest CLI 0.25.0](https://github.com/okforest/cli/releases/tag/okforest%400.25.0), and D2.js 0.5.2.
  
  - A tree can change the rules it's checked by, with `rules` in `.okforest/settings.yaml`: each can be `off`, `info`, `warning`, or `error`, except that what OKF requires is always an error. The log and the job summary say how many rules the tree relaxes, and the report lists every one it changes, in `adjusted`.
  - `okforest/human-actor` warns when a `human:` actor looks like a group, such as `human:finance-team`.
  - In an OKF 0.3 tree, a timestamp without its seconds, or without a colon in its offset, is now an error (`okf/datetime`), as OKF 0.3 says.
  - A type schema's `pattern` that can't be checked in linear time, such as one with a backreference, is now an error on the schema, and a pattern can no longer hang a run.
  - Front matter such as `title: *Important*` is an error where it's written, rather than stopping the whole run.

## 2.0.1

### Patch Changes

- 8903ba8: The action's description and messages say "secrets scan" rather than "secret scan", matching the `secrets-scan` input. Nothing else changes.

## 2.0.0

### Major Changes

- 7d09ab8: Scans the repository and its Git history for secrets, such as passwords and API keys, before validating ([#62](https://github.com/okforest/validate-action/issues/62)). It runs [Betterleaks](https://github.com/betterleaks/betterleaks) 2.0.3, downloaded and checksum-verified, with a rule of ours for passwords written in text.
  
  **Breaking:** a secret now fails the step, even with `fail-on: never`, and so does a scan that can't finish, for example on a runner that can't reach GitHub. Set `secrets-scan: false` for v1's behavior.
  
  To upgrade, change `@v1` to `@v2` and set `fetch-depth: 0` on `actions/checkout`, so the scan covers the full history. If your workflow already runs Betterleaks, remove those steps and `.betterleaks.toml`. See [Moving from v1](https://github.com/okforest/validate-action#moving-from-v1).

### Minor Changes

- 3764a51: D2 now ships with the action instead of being downloaded from npm when a tree has a `d2` block ([#65](https://github.com/okforest/validate-action/issues/65)), so D2 diagrams are checked even on a runner that can't reach npm. The action's own download is larger (about 8 MB, from 2 MB).

## 1.10.1

### Patch Changes

- 28faaa7: Bundles `@okforest/validate` 0.22.3 (was 0.22.1), the same rules as the [OKForest CLI 0.22.3](https://github.com/okforest/cli/releases/tag/okforest%400.22.3). In an OKF 0.3 tree, `okf/broken-link` now warns about a `sources[].resource` path written from the tree's root without its leading `/`, such as `policies/refunds.md` in a concept in another folder, as it already did for the other path fields. The new warnings fail a run only with `fail-on: warning`.
  
  Diagram checks run on D2.js 0.5.1 (downloaded and verified, as before), the version those rules now expect.

## 1.10.0

### Minor Changes

- 75238aa: Bundles `@okforest/validate` 0.22.1, the same rules as the [OKForest CLI 0.22.1](https://github.com/okforest/cli/releases/tag/okforest%400.22.1), and checks D2 diagrams with D2.js 0.5 ([D2 v0.12](https://github.com/d2lang/d2/releases/tag/v0.12.0)).
  
  - The `diagrams` setting is retired, since OKForest now always draws Mermaid diagrams with Mermaid itself: `okforest/settings-keys` warns that it's an unknown setting, so remove it from `.okforest/settings.yaml`.
  - D2 diagrams are read as D2 v0.12 reads them: named ports and connections to connections pass, and a shape named `layout` must be quoted.

## 1.9.0

### Minor Changes

- 1b06293: Bundles `@okforest/validate` 0.21.0 and Mermaid 13, the same rules as the [OKForest CLI 0.21.0](https://github.com/okforest/cli/releases/tag/okforest%400.21.0). Every Mermaid diagram type is now checked, pie charts and git graphs included, where they were reported as not checked; a Mermaid syntax error is annotated in Mermaid 13's words at its line and column; and a diagram over one of Mermaid's limits is reported as not checked. The action is smaller too (`dist/` about 7.6 MB, from 11 MB).

## 1.8.1

### Patch Changes

- 7261488: Bundles `@okforest/validate` 0.20.6 (was 0.20.4), the same rules as the [OKForest CLI 0.20.6](https://github.com/okforest/cli/releases/tag/okforest%400.20.6), with the same findings. Diagram checks run on D2 0.4.0 (downloaded and verified, as before), the version those rules now expect.

## 1.8.0

### Minor Changes

- 1f6eb23: Bundles `@okforest/validate` 0.20.4 (was 0.18.0), the same rules as the [OKForest CLI 0.20.4](https://github.com/okforest/cli/releases/tag/okforest%400.20.4):
  
  - **`okforest/claude-md`** (warning): a `CLAUDE.md` in the tree is asked to become an `AGENTS.md`, the open convention that agents of every provider read.
  - **`okf/draft-verified`** (warning): a concept with `status: draft` that's verified as it stands contradicts itself; mark it `stable` if the review approved it.
  - **`okf/index-entries` also warns when one list in an `index.md` has the same page twice.**
  - **`okf/broken-link`'s explanation weighs both link forms**, relative and from the tree's root.
  
  Diagram checks run on D2 0.3.0 (downloaded and verified, as before) and Mermaid 12.4.0. The new warnings fail a run only with `fail-on: warning`.

## 1.7.0

### Minor Changes

- a03babc: Bundles `@okforest/validate` 0.18.0 (was 0.17.0), the same rules as the [OKForest CLI 0.18.0](https://github.com/okforest/cli/releases/tag/okforest%400.18.0): three rules so a tree's types don't drift from its pages.
  
  - **`okforest/type-file-name`** (warning): a type's schema and template in `.okforest/types/` are named for it (`customer-profile.schema.json` for `Customer Profile`).
  - **`okforest/unused-type`** (info): a type no concept gives any more, as a renamed type or a split tree leaves.
  - **`okforest/undeclared-type`** (info): in a tree with type schemas, a type its concepts give that has none.
  
  The two notes are info, and the warning fails a run only with `fail-on: warning`.

## 1.6.0

### Minor Changes

- 1a931cd: Bundles `@okforest/validate` 0.17.0 (was 0.16.1), the same rules as the [OKForest CLI 0.17.0](https://github.com/okforest/cli/releases/tag/okforest%400.17.0):
  
  - **Under OKF 0.3, markdown without frontmatter or a `type` isn't a concept** (§3.2): it's reported once, as `okf/not-a-concept` (warning), and checked no further, as before; a run's concept count leaves it out.
  - **`okf/broken-link` checks a path field without a leading `/` under OKF 0.3** (`resource`, `computation`, `executor.resource`, `attester.resource`, `superseded_by`), which resolves from its page's folder (§6.2). When the path would resolve from the tree's root, as OKF 0.2's examples wrote it, the annotation says to add the `/`. Trees on 0.2 are checked as before.
  - **`okforest/okf-version-current` links the upgrade guide**, [Upgrade a tree to OKF 0.3](https://www.okforest.ai/docs/guides/upgrade-to-okf-0-3/).
  
  A tree on 0.3 may gain `okf/broken-link` warnings for such path fields, which fail a run only with `fail-on: warning`.

## 1.5.1

### Patch Changes

- bbe67ce: Bundles `@okforest/validate` 0.16.1 (was 0.16.0): on a tree that declares OKF 0.3, `okf/extension-key` suggests plain `x-` names (`owner` → `x-owner`) rather than `x-<producer>-<name>`. OKF 0.3 promises never to define a key starting with `x-`, so that's what keeps a tree's own fields apart from a later version's; they belong to the tree's knowledge, not to a tool or company name that can change. Any key starting with `x-` is still accepted. ([okforest 0.16.1](https://github.com/okforest/cli/releases/tag/okforest%400.16.1))

## 1.5.0

### Minor Changes

- 3f000aa: Bundles `@okforest/validate` 0.16.0 (was 0.15.0), the same rules as the OKForest CLI 0.16.0, which checks each tree by the OKF version its root `index.md` declares. OKF now lives at [open-knowledge-format/open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format).
  
  - **A tree that declares `okf_version: "0.3"` gets OKF 0.3's rules**: a `.md` file without frontmatter or a `type` isn't a concept (`okf/not-a-concept`, warning), so a `README.md` no longer needs `ignore:`; frontmatter keys OKF doesn't define are named `x-<producer>-<name>` (`okf/extension-key`, warning); `log.md` has no frontmatter (`okf/log-frontmatter`, error); the root `index.md` may give the bundle's `title`, `description`, and `license`; and each attested computation's parameter needs a `type`.
  - **A tree on 0.2, or no version, keeps 0.2's rules**, and is told that 0.3 is current, to move when it's ready (`okforest/okf-version-current`, warning). A tree that declares a newer version than the bundled validator knows is told to update the action.
  - `okf/datetime` accepts a date, the start of that day in UTC.
  - `okf/status` is a warning, not an error, for a status OKF doesn't define; under 0.3 it also checks `superseded_by`.
  - `okf/actor` accepts any `<scheme>:<id>`, such as `team:fpa`, and checks a source's `author` too.
  - `okforest/slug` accepts underscores (`n_day_active_users`).
  
  Every tree on 0.2 gains one warning, which fails a run only with `fail-on: warning`.
  
  `dist/licenses.txt` lists the licenses of the third-party packages bundled into the action again; in 1.4.0 it was empty, after the bundler changed how it marks each module.

## 1.4.0

### Minor Changes

- 24c9d88: Bundles `@okforest/validate` 0.15.0 (was 0.6.1), the same rules as the OKForest CLI 0.15.0:
  
  - Mermaid diagrams whose parser needs a browser, flowcharts among them, are reported as not checked (`okforest/diagram-unchecked`, info) instead of failing the run with "Mermaid syntax error: purify_default.addHook is not a function" (#23).
  - `okforest/type-schema` (errors): a type with a JSON Schema at `.okforest/types/<type>.schema.json` has its concepts' fields checked against it. Trees without schemas are unaffected.
  - `okforest/type-template` checks each type's template, `.okforest/types/<type>.template.md`.
  - `okforest/similar-type` and `okforest/similar-tag` (warnings): a type or tag written two ways (`Metric`, `metrics`).
  - `okf/index-scope` (warning): an `index.md` entry that points outside its directory.
  - `okf/index-entries` reports an index that lists nothing only when its directory holds something to list.
  - `.okforest/settings.yaml` gains `diagrams` (`diagrams.mermaid.renderer`), checked by `okforest/settings` and `okforest/settings-keys`.
  
  Mermaid diagrams are checked with Mermaid 12.3 (was 12.2).
  
  A run can fail where it passed before only when a tree has type schemas its concepts don't match. Released as a minor version: OKForest is pre-launch.

## 1.3.1

### Patch Changes

- 3ac8c71: Bundles `@okforest/validate` 0.6.0. The rules and their findings are
  unchanged; each rule's documentation page, which every annotation links to,
  now explains why the rule exists, with an example and its fix.
- 23ba327: Bundles `@okforest/validate` 0.6.1, the same rules release as the OKForest
  CLI; the rules and their findings are unchanged. The README's example
  workflow is `okforest-validate.yaml`, matching what `okforest init` writes.

## 1.3.0

### Minor Changes

- 000573d: Bundles `@okforest/validate` 0.5.0. OKForest's settings move to `.okforest/settings.yaml`, where every setting is optional: `name`, `description`, and `ignore` (`.okforest/tree.yaml` is no longer read). Every markdown file is now a concept except `index.md`, `log.md`, and files under `.okforest/` and `.git/`, as OKF says, so list repository files such as `README.md` under `ignore`. The rules are now `okforest/settings` and `okforest/settings-keys`. Every setting is described at https://www.okforest.ai/docs/settings/. A breaking change released as a minor version: OKForest is pre-launch.

## 1.2.0

### Minor Changes

- 70e7f4c: Bundles `@okforest/validate` 0.4.0: a `.okforest/tree.yml` file is now reported as an error (only `.okforest/tree.yaml` is read, so its settings were silently ignored), and the new `okforest/tree-yaml-keys` rule warns about settings OKForest doesn't know, such as a misspelled key. Every setting is described at https://www.okforest.ai/docs/tree-settings/.

## 1.1.0

### Minor Changes

- e3d24f5: Findings link to their rule's documentation on www.okforest.ai: the job summary's Rule column links each rule's page, each annotation ends with it, and each finding in the JSON report carries `docs`, its URL. Bundles `@okforest/validate` 0.3.0.

## 1.0.3

### Patch Changes

- e7b3556: Releases ship the exact build CI tested: the release runs only after every check and the self-test on Linux, macOS, and Windows pass on the merged commit, and tags that same `dist/`. The action itself is unchanged.

## 1.0.2

### Patch Changes

- 9219eec: Releases are now built from source by the Release workflow: `dist/` is committed only onto each release tag, not to `main`. The action itself is unchanged.

## 1.0.1

### Patch Changes

- ac2f78b: Mermaid diagrams are checked with Mermaid 12.2 (was 12.1), and the bundled validator is `@okforest/validate` 0.2.1 (no rule changes).

## 1.0.0

### Major Changes

- 2a4c2be: First release: validate an OKF v0.2 tree with `@okforest/validate` 0.2, with annotations on each finding's file and line, a job summary listing every finding, the JSON report as an output, `fail-on` to choose what fails the step, and D2 and Mermaid diagram syntax checks (Mermaid bundled; D2 downloaded on demand and checked against a pinned checksum).
