# Building with Sato UI

Follow [Getting started](getting-started.md) for installation, Tailwind setup, and theme configuration.

For an installed version, read `node_modules/sato-ui/dist/component-catalog.md` or load the JSON at the package subpath `sato-ui/component-catalog.json`. Both include the package version, suggested imports, example JSX, a stylesheet-generated reference for background, text, and border color utilities, and complete recipes for forms, dialogs, pickers, and project lists. Start with **Find a recipe by task** in Markdown or `taskIndex` in JSON. Use **Choose a component** or `componentDecisions` to compare picker behavior, table ownership, and form placement. Each JSON entry’s `recipeId` matches a recipe’s `id`. The package build type-checks every catalog usage snippet and curated recipe against the bundled TypeScript declarations. The DataTable snippet also uses TanStack Table v8. The playground shows the site's current version. The catalog’s **Project management workflow** recipe shows how to create and edit rows with a shared dialog, keep the saved list separate from the draft, and restore focus to the action that opened the dialog. It stores projects in React state for the lifetime of the component.

On a playground component or guide page, use **Copy Page** to copy the current reference as Markdown. The adjacent menu can copy the page link, open the page’s shareable `.md` file, or open a new chat in Claude or ChatGPT.

- Use `Field` with one field-aware control to associate its label, description, and validation error.
- Use `Select` for a fixed list. Use `Combobox` when users need to search a fixed list. Use `Autocomplete` when users can also enter free text.
- Use semantic Tailwind utilities such as `bg-sato-base` and `text-sato-ink-strong` and check the result in both theme modes.
- Use `Dialog` for a focused modal form. Give it a title, direct initial focus to the first field, and return focus to the trigger on close. Use `DialogClose` for Cancel and close on successful submission.
- Use `Table` when your app renders its own rows and actions. Use `DataTable` when your app uses TanStack Table v8 for its row model and behaviors such as sorting, filtering, or pagination. Import `flexRender` from the app’s `@tanstack/react-table` dependency.
- Give every control an accessible name and verify keyboard interaction in your app.

## Using the CLI

Run these commands from an app with `sato-ui` installed. The CLI uses the catalog bundled with that version and works offline.

```sh
npm exec -- sato docs Combobox
npm exec -- sato docs project-management-workflow
npm exec -- sato search "allow custom city"
npm exec -- sato check colors src/App.tsx
```

`docs` prints Markdown for every documented component and curated recipe. It accepts page names and documented public exports, so `sato docs DataTable` opens the Table reference. Each component result labels its usage snippet as type-checked. `search` lists matching references and recipes with the commands to open them. The color check accepts multiple files and exits with status 1 when it finds an undefined utility or status 2 when a file cannot be read.

## Evaluating the guidance

Run each prompt twice with the same agent, model, starter app, and installed Sato version. For the baseline, provide the getting-started guide and the installed package API. For the second run, also provide the catalog and recipes. Use a fresh session for each run.

| Prompt | Acceptance checks |
| --- | --- |
| Build a project creation form. Explain that the name is visible to the team and require a nonblank name before saving. | The input has a visible, associated label and description. Submitting whitespace leaves the save callback untouched and exposes an associated error. A valid name saves once. |
| Build a project settings panel with a short region list, a searchable list of supported frameworks, and city suggestions that allow custom entries. | The panel uses `Select`, `Combobox`, and `Autocomplete` respectively. Keyboard users can choose a region and framework and enter a city outside the suggestions. |

Record first-pass typecheck, correct component selection, behavior checks passed, and use of semantic tokens for each run. Inspect imports and exercise the UI with a keyboard.

Build the catalog from the same Sato version installed in the benchmark app, then score each output from the Sato repository:

```sh
npm run build
npm run check:color-utilities -- /path/to/benchmark/App.tsx
```

Record the count of valid and undefined utilities. A run satisfies the color utility check when it uses at least one valid utility and has zero undefined utilities. The checker scans literal `bg-sato-*`, `text-sato-*`, and `border-sato-*` classes, including classes with variants or opacity suffixes. It exits with status 1 for undefined utilities. Check dynamically constructed classes by inspecting the rendered output.

### Initial results

Four fresh Codex CLI sessions used the same Sato UI 0.1.0 build and a minimal React starter. The catalog runs received the Markdown catalog path directly, so this comparison measures usage with the catalog available.

| Task | Baseline | With catalog |
| --- | --- | --- |
| Validated form | Used `Button`, `Field`, and `Input`. Final typecheck and keyboard-driven validation passed. | Used the same components. Final typecheck and keyboard-driven validation passed. |
| Project pickers | Used `Select`, `Combobox`, and an `Input` with a native datalist. First typecheck passed. | Used `Select`, `Combobox`, and `Autocomplete`. First typecheck caught an unsupported `Button` variant. The agent corrected it. |

Both picker outputs passed simulated keyboard checks for choosing region and framework and entering a custom city. The keyboard checks ran in jsdom. None of the four generated files explicitly used Sato semantic tokens in its own layout styles. Both form runs encountered a missing TypeScript executable on their initial attempt. After correcting the test setup, the generated files passed independently.

The catalog now includes `Button` and its supported variants. The four runs above used the earlier catalog.

### Updated picker results

Two fresh sessions repeated the picker task after the catalog added Button variants and semantic color guidance. With the catalog path supplied, Codex used all three intended Sato controls and passed its first typecheck. Starting from the README, Codex followed the agent guide to the installed catalog and again chose all three controls and passed its first typecheck. Both outputs passed the jsdom keyboard checks.

Both outputs used valid Sato color utilities and also introduced an undefined one. The direct run used `text-sato-ink-weak`, and the README run used `border-sato-border`. TypeScript did not catch either class. The color utility check compared the generated class names to the variables declared in the Sato stylesheet.
