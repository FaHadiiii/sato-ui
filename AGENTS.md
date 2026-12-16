# Working on Sato UI

- Use `src/index.ts` and the component's exported TypeScript types to check the public API. Match the package's public imports in consumer examples.
- Reuse components and semantic Sato utilities such as `bg-sato-base` and `text-sato-ink-strong`. Check both `data-mode="light"` and `data-mode="dark"` when changing styles.
- Use one field-aware control per `Field` so its label, description, and error can reach the control. Give icon-only buttons an accessible name.
- Update `playground/component-data.ts` when changing documented usage. Keep complete forms and picker examples in `docs/recipes`.
- Run `npm run typecheck`, `npm test`, and `npm run build`. The package build checks catalog exports and compiles the catalog snippets and recipes against the published declarations.
