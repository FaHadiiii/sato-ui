# Sato UI

Our React design system: accessible components from [Base UI](https://base-ui.com), styled with Tailwind CSS v4 and semantic design tokens.

## Structure

```
src/
  styles/styles.css       design tokens + Tailwind @theme mapping
  lib/cn.ts               class name merge helper
  components/<name>/      one folder per component (+ tests)
  index.ts                public exports
playground/               local showcase (npm run dev)
```

## Scripts

```sh
npm run dev        # playground at http://localhost:5173
npm test           # vitest
npm run typecheck  # tsc --noEmit
npm run build      # dist/ (JS, .d.ts, styles.css)
```

## Using it in an app

Consume the package from your workspace or private registry, then wire the styles in your app entry CSS:

```css
@source "../node_modules/@sato/ui/dist/**/*.{js,jsx,ts,tsx}";
@import "@sato/ui/styles";
@import "tailwindcss";
```

Set the color mode on `<html>`:

```html
<html data-mode="dark">
```

Import components and wrap your app root with `isolation: isolate` (popover portals render in `document.body`):

```tsx
import { Button, Input, Badge } from "@sato/ui";
```

## Icons

Sato uses [Remix Icon](https://remixicon.com) via `@remixicon/react` (peer dependency). Icons sit inside components and inherit the `[&_svg]` sizing:

```tsx
import { RiAddLine } from "@remixicon/react";
import { Button } from "@sato/ui";

<Button>
  <RiAddLine />
  Create worker
</Button>;
```

## Tokens

All styling uses semantic `sato-*` tokens (never raw colors):

- Surfaces: `canvas`, `base`, `elevated`, `recessed`, `tint`, `overlay`
- Ink: `ink`, `ink-strong`, `ink-subtle`, `ink-inactive`, `ink-placeholder`, `ink-inverse`
- Accent: `accent`, `accent-hover`, `accent-ink`, `accent-tint`
- Status: `danger`, `success`, `warning`, `info` (+ `-tint`, `danger-hover`)
- Lines: `line`, `hairline`, `focus`
- Radii: `sato-sm`, `sato-control`, `sato-card`
- Shadow: `sato-card`

Tokens are defined in `src/styles/styles.css` with `light-dark()` and adapt via `data-mode="light" | "dark"`. The default accent is a neutral grey; override `--sato-accent` (and related tokens) per theme to add color.

Primary buttons and selected segmented tabs share a raised neutral gradient. Danger buttons derive their gradient, inset highlight, and border from the danger token.

## Adding a component

1. Create `src/components/<name>/<name>.tsx` with a `cva` variant map and `cn()`.
2. Use Base UI primitives for interactive behavior (dialog, select, popover, etc.).
3. Add `<name>.test.tsx` and export from `src/index.ts`.
4. Add it to the playground.

Keep items here when they are agnostic primitives. App-specific compositions belong in each app as "blocks".

## Playground reference

The playground sidebar links to section overviews and component references. The Sidebar reference uses the live navigation beside it as its example.

## TanStack Table integration

Install `@tanstack/react-table` v8 in the consuming app. Configure sorting, filtering, and pagination on the table instance, then pass it to `DataTable`. For static markup, use the plain `Table` wrapper.

```tsx
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { DataTable } from "@sato/ui";

const table = useReactTable({
  data,
  columns,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
});

return <DataTable table={table} flexRender={flexRender} caption="Projects" />;
```
