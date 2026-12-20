# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Obsidian plugin that generates Jira-like incremental IDs (`DN-1`, `DN-2`, …). Users define ID "definitions" (name, prefix, separator, optional leading zeros) in the settings tab. Each definition gets an `Insert {name}` editor command, and Templater users can call `app.insertIncrementalId('<prefix>')` (increments, then returns the ID) or `app.insertCurrentIncrementalId('<prefix>')` (returns the current ID without incrementing).

## Commands

```bash
npm install
npm run dev            # esbuild one-off dev build -> main.js (inline sourcemaps)
npm run build          # tsc type-check (no emit) + production esbuild bundle -> main.js
npx jest               # run all tests (CI uses this; there is no npm test script)
npx jest src/generate-incremental-id.test.ts   # single test file
npx jest -t "<test name>"                       # single test by name
npm run eslint         # lint src/**/*.ts (CI gate); eslint:fix to autofix
npm run prettier:fix   # format src/**/*.ts
npm run commit         # commitizen (conventional commits)
```

CI (`.github/workflows/ci.yml`) runs lint, jest, then build on Node 20.

## Architecture

- `src/main.ts` only re-exports `IncrementalIdPlugin` (`src/incremental-id-plugin.ts`), the bundle's entry point.
- **Startup order in `onload`**: load configuration → register commands → run migrations → add settings tab → attach the Templater helpers to the global `app` object (via `@ts-ignore`; there is no typed API for this).
- **`IncrementalIdConfiguration`** (`src/configuration/`) owns the persisted state (`IncrementalIdPluginConfiguration`: `idDefinitions` + `appliedMigrations`), stored in the vault's `data.json` through `plugin.loadData/saveData`. Saved data is shallow-merged over `DEFAULT_CONFIGURATION`. `getIncrementId` changes and saves the counter before returning the definition; `getCurrentId` only reads.
- **`generateIncrementalId`** is a pure formatter (`prefix + separator + iteration`, with optional zero padding). It never mutates the counter. This is the file covered by unit tests.
- **`CommandHandler`** registers and removes one editor command per definition. The settings tab (`src/settings/incremental-id-plugin-setting-tab.ts`) calls `commandHandler.add(old, new)` / `remove(def)` when definitions change, and runs `isIdDefinitionValid` before saving. Validation errors are shown through `Logger` (Obsidian `Notice`s), not thrown.
- **Migrations** (`src/migrations/`) upgrade older saved configuration data. To add one: create a class extending `BaseMigration` (file name prefixed with a timestamp), and add it to the `migrations` array in `src/migrations/index.ts`. `runMigrations` runs every migration whose `name` is not in `appliedMigrations`, but it does **not** record or save them itself. Each migration's `up()` must push `this.name` onto `appliedMigrations` and call `config.save()`.

Command IDs: a command is registered with `id: prefix`, and Obsidian stores it as `<plugin id>:<prefix>`, which is what `CommandHandler.getCommandId` returns for removal. Keep the registered `id` as the bare prefix, because users' hotkeys are bound to it.
## Testing

Jest with `ts-jest`. `jest.config.js` maps the `obsidian` import to `test/mocks/obsidian.ts`, a minimal hand-written stub (`Notice`, `App`, and empty `Plugin` / `PluginSettingTab` classes). Code under test that touches other Obsidian APIs needs the mock extended. Test files use both `*.test.ts` and `*.spec.ts`, placed next to the source file.

## Code style

Prettier: single quotes, trailing commas, 120-column lines. ESLint enforces 2-space indentation, Prettier formatting, no unused variables and no `any`. Only `src/**/*.ts` is linted and formatted. Root build scripts use tabs.

Don't add comments that explain what the code does or why a change was made. Put explanations in the commit message or PR description instead. Keep tool directives such as `// eslint-disable-next-line` and `// @ts-ignore`.

## Releases

Releases are automated, so don't bump versions by hand:
- Every push to `master` runs `.github/workflows/version-bump.yml`. It runs `standard-version` (`npm run release`), which reads conventional commit messages to bump `package.json`, `package-lock.json`, `manifest.json` and `versions.json`, updates `CHANGELOG.md`, then tags and pushes. `versions.json` is updated by `scripts/versions-updater.cjs`, which adds the new version at the top of the file.
- Pushing the tag triggers `release.yml`, which builds the plugin and attaches `main.js`, `manifest.json` and `styles.css` to a GitHub release.
- Commit messages must follow Conventional Commits (`feat:`, `fix:`, `ci:`, `chore:` …) because they drive the version bump.
- `main.js` is a build output and is gitignored. Never edit it.
