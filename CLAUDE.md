# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Obsidian plugin that generates Jira-like incremental IDs (`DN-1`, `DN-2`, …). Users define ID "definitions" (name, prefix, separator, optional leading zeros) in the settings tab. Each definition gets an `Insert {name}` editor command, and Templater users can call `app.insertIncrementalId('<prefix>')` (increments, then returns the ID) or `app.insertCurrentIncrementalId('<prefix>')` (returns the current ID without incrementing).

## Commands

```bash
npm install
npm run dev            # esbuild watch mode -> main.js (inline sourcemaps), rebuilds on change
npm run build          # tsc type-check (no emit) + minified production bundle -> main.js
npx jest               # run all tests (CI uses this; there is no npm test script)
npx jest src/generate-incremental-id.test.ts   # single test file
npx jest -t "<test name>"                       # single test by name
npm run eslint         # lint the repo with eslint-plugin-obsidianmd (CI gate); eslint:fix to autofix
npm run prettier:fix   # format src/**/*.ts
npm run commit         # commitizen (conventional commits)
```

CI (`.github/workflows/ci.yml`) runs lint on Node 24, and jest plus the build on Node 22, 24 and 26. It installs with `npm ci`, so `package-lock.json` must stay in sync with `package.json`.

## Architecture

- `src/main.ts` only re-exports `IncrementalIdPlugin` (`src/incremental-id-plugin.ts`), the bundle's entry point.
- **Startup order in `onload`**: load configuration → register commands → run migrations → add settings tab → attach the Templater helpers to `this.app` (the same object Templater sees as `app`). These helpers, and Obsidian's internal `app.commands`, are declared on `App` through module augmentation in `src/types/index.ts`. Use `this.app` / `plugin.app`, never the global `app`.
- **`IncrementalIdConfiguration`** (`src/configuration/`) owns the persisted state (`IncrementalIdPluginConfiguration`: `idDefinitions` + `appliedMigrations`), stored in the vault's `data.json` through `plugin.loadData/saveData`. Saved data is shallow-merged over `DEFAULT_CONFIGURATION`. `getIncrementId` changes and saves the counter before returning the definition; `getCurrentId` only reads.
- **`generateIncrementalId`** is a pure formatter (`prefix + separator + iteration`, with optional zero padding). It never mutates the counter. This is the file covered by unit tests.
- **`CommandHandler`** registers and removes one editor command per definition. The settings tab (`src/settings/incremental-id-plugin-setting-tab.ts`) calls `commandHandler.add(old, new)` / `remove(def)` when definitions change, and runs `isIdDefinitionValid` before saving. Validation errors are shown through `Logger` (Obsidian `Notice`s), not thrown.
- **Migrations** (`src/migrations/`) upgrade older saved configuration data. To add one: create a class extending `BaseMigration` (file name prefixed with a timestamp), and add it to the `migrations` array in `src/migrations/index.ts`. `runMigrations` runs every migration whose `name` is not in `appliedMigrations`, but it does **not** record or save them itself. Each migration's `up()` must push `this.name` onto `appliedMigrations` and call `config.save()`. A migration's `name` must be a string literal, never `SomeClass.name`: production builds are minified, which renames classes, so a derived name wouldn't match the one stored in users' `data.json` and the migration would run again. `src/migrations/index.test.ts` pins the existing names, so add each new name there.

Command IDs: a command is registered with `id: prefix`, and Obsidian stores it as `<plugin id>:<prefix>`, which is what `CommandHandler.getCommandId` returns for removal. Keep the registered `id` as the bare prefix, because users' hotkeys are bound to it.
## Testing

Jest with `ts-jest`. `jest.config.js` maps the `obsidian` import to `test/mocks/obsidian.ts`, a minimal hand-written stub (`Notice`, `App`, and empty `Plugin` / `PluginSettingTab` classes). Code under test that touches other Obsidian APIs needs the mock extended. `test/setup.ts` stubs Obsidian's global DOM helpers (currently `createFragment`) for the Node test environment. Test files use both `*.test.ts` and `*.spec.ts`, placed next to the source file.

## Code style

Prettier: single quotes, trailing commas, 120-column lines; run through ESLint for `*.ts` files only. ESLint 9 uses a flat config (`eslint.config.mjs`) built on `eslint-plugin-obsidianmd`'s recommended rules, which include type-aware `typescript-eslint` checks. It also lints `manifest.json`, `package.json` (banned dependencies) and `LICENSE`. Its rules that matter most here: no inline `element.style` assignments (use classes in `styles.css`), no `innerHTML` (build DOM with `createEl` / `createFragment`), headings via `Setting.setHeading()`, and descriptions required on `eslint-disable` directives. Root build scripts use tabs and are not linted.

Don't add comments that explain what the code does or why a change was made. Put explanations in the commit message or PR description instead. Tool directives such as `// eslint-disable-next-line` are the exception, and need a `-- reason` description.

## Releases

Releases are automated with release-please (`.github/workflows/release-please.yml`), so don't bump versions or edit `CHANGELOG.md` by hand:
- Every push to `master` updates an open release PR. The PR bumps `package.json`, `package-lock.json`, `manifest.json` (via `extra-files` in `release-please-config.json`) and `.release-please-manifest.json`, and adds the changelog entry.
- Merging the release PR creates a draft GitHub release and its tag (no `v` prefix, as Obsidian requires the tag to equal `manifest.json`'s `version`). The same workflow then lints, tests and builds, attests `main.js` and `styles.css`, uploads `main.js`, `manifest.json` and `styles.css`, and publishes the release.
- release-please opens the PR with `GITHUB_TOKEN`, so CI doesn't run on it.
- Commit messages must follow Conventional Commits (`feat:`, `fix:`, `ci:`, `chore:` …) because they drive the version bump.
- `versions.json` isn't updated automatically. Obsidian only reads it when a user's app is older than `manifest.json`'s `minAppVersion`, so it only needs changes when you raise `minAppVersion`. In that change, add the upcoming version with the new `minAppVersion`, and make sure the last release under the old `minAppVersion` is listed, so older apps can still install it.
- `main.js` is a build output and is gitignored. Never edit it.
