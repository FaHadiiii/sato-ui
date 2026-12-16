---
name: sato-ui
description: Build or review React interfaces using the Sato UI design system. Use when a project depends on sato-ui or the user asks to use Sato components, recipes, or semantic color utilities.
---

# Sato UI

## Choose a component or recipe

Use the installed package as the reference for the app's version. From the consuming app, search by user intent and open the relevant component or recipe:

```sh
npm exec -- sato search "allow custom city"
npm exec -- sato docs Autocomplete
npm exec -- sato docs project-management-workflow
```

For an installed version with an older CLI, check the app's existing Sato usage and the declarations in `node_modules/sato-ui`. For exploration without an installed package, start with the [public docs index](https://fahadiiii.github.io/sato-ui/llms.txt).

## Compose the interface

Use the [Sato UI design principles and examples](references/design-principles.md) when choosing control sizes, corner radii, spacing, visual hierarchy, field feedback, or empty states.

- Import components from `sato-ui`. For initial setup, follow the installed package's `docs/getting-started.md` for the stylesheet and Tailwind source registration.
- Put a single field-aware control inside `Field` so it receives the label, description, and validation state. Choose `Select` for a short fixed list, `Combobox` when users search a fixed list, and `Autocomplete` when users may enter their own text.
- For a focused form in `Dialog`, give it an accessible title, direct initial focus to the first field, and restore focus to the action that opened it. Use `DialogClose` for Cancel and keep invalid submissions open with a field error.
- Use Sato semantic utilities for themed colors. Look up valid names in the bundled catalog. Examples include `bg-sato-base`, `text-sato-ink-subtle`, and `border-sato-line`.

## Review the change

Run the app's typecheck and check the changed files with `npm exec -- sato check colors src/App.tsx`, substituting their real paths. Fix reported undefined utilities using the installed catalog. Review dynamically built classes in the rendered UI. When changing an interaction, verify keyboard operation and focus behavior, and check both theme modes for color changes when the app supports them.
