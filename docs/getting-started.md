# Getting started with Sato UI

Sato UI is a React component library built with Tailwind CSS v4 and semantic design tokens. It uses [Base UI](https://base-ui.com/) for interactive primitives, [Remix Icon](https://remixicon.com/) for icons, and [Tiptap](https://tiptap.dev/) for rich text editing.

## Getting started

Sato UI is an ESM package for React 18 or 19 and Tailwind CSS v4. Install `sato-ui` from npm along with its peer dependencies.

```sh
npm install sato-ui @remixicon/react tailwindcss
```

In your app's Tailwind entry CSS, add Sato's stylesheet and register the bundled components as a Tailwind source. Adjust the source path relative to this CSS file.

```css
@import "sato-ui/styles";
@import "tailwindcss";
@source "../node_modules/sato-ui/dist/index.js";
```

Then import components from `sato-ui`.

```tsx
import { RiAddLine } from "@remixicon/react";
import { Button, Field, Input } from "sato-ui";

export function ProjectForm() {
  return (
    <form className="grid max-w-sm gap-3">
      <Field label="Project name">
        <Input name="project" required />
      </Field>
      <Button type="submit">
        <RiAddLine aria-hidden="true" />
        Create project
      </Button>
    </form>
  );
}
```

### Themes and styling

Set `data-mode="dark"` or `data-mode="light"` on the document root. The playground runs in dark mode. The tokens support both modes in consuming apps.

```html
<html lang="en" data-mode="dark">
```

The [stylesheet](../src/styles/styles.css) defines semantic surfaces, ink, borders, status colors, radii, and chart colors. Components use these tokens for color and corner radii. Override CSS variables on your app's theme root to customize the appearance.

## Component documentation

Run the playground to browse category overviews, live examples, copyable code, and prop descriptions. Use **⌘ K** on macOS or **Ctrl K** on other platforms to search.

| Category | Examples |
| --- | --- |
| Actions | Button, Button Group, Clipboard Text |
| Inputs | Field, Select, Date Picker, WYSIWYG |
| Navigation | Sidebar, Tabs, Pagination, Table of Contents |
| Overlays | Dialog, Layer Dialog, Sheet, Popover, Command Palette |
| Feedback | Banner, Toast, Loader, Skeleton Line, Empty |
| Content | Avatar, Badge, Card, Code Highlighted, Kbd |
| Data display | Table, DataTable, Chart, Event Calendar, Meter |

For sortable and filterable data, install `@tanstack/react-table` v8 in your app and pass the configured instance and `flexRender` to `DataTable`. Use `Table` for static semantic markup. Chart supports horizontal bar, column, line, area, and donut plots.

## Development and packaging

Use Node.js 24.15 or later in the Node 24 LTS line for development and tests.

```sh
npm ci
npm run dev        # Playground at http://localhost:5173
npm run typecheck  # TypeScript checks
npm test          # Full test suite
npm run build             # ESM bundle, declarations, and CSS in dist/
npm run build:playground  # Static documentation site in dist-playground/
npm pack --dry-run
```

`npm pack` builds the package through `prepack`. The tarball includes the library, documentation, license, and changelog. See the [changelog](../CHANGELOG.md) for release notes.

## License

Sato UI is released under the [MIT License](../LICENSE). Runtime dependencies, including Remix Icon and Tiptap, are distributed under their own licenses.
