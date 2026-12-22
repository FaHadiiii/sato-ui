# Changelog

## Unreleased

### Added

- Event Calendar with month, week, day, and list views, multi-day and overlapping events, selectable days and half hours, a layout for narrow spaces, keyboard navigation and shortcuts, a menu that searches events and commands, and localized dates. Apps can let people view, add, edit, duplicate, and delete events, with Undo.
- Command Palette items accept `shortcut` to show a key, and `limit` caps how many matches are drawn.
- Date Picker accepts `dayMarker` to mark days, such as those with events.
- Popover accepts `anchor` and `finalFocus`, and works without a trigger when controlled.

## 0.1.2 · 2026-12-16

Adds responsive App Shell and Auth blocks, new navigation and file controls, and a dedicated Background gallery.

### Added

- App Shell blocks with sidebar and top navigation, plus Auth blocks with three layouts for sign-in and sign-up, optional provider actions, and desktop, tablet, and mobile previews.
- Navbar with rich dropdown panels, Stepper with numbered, dot, segmented, and progress layouts, and Bento for responsive multi-span grids.
- File Picker and File Uploader with a native picker, drag-and-drop selection, file type and size filtering, and compact, avatar, and gallery layouts.
- Background with Dither, Dot Grid, and Waves patterns, theme-aware rendering, and reduced-motion support.
- File-tree source previews and Copy Page actions for blocks, with published Markdown and prompt links for Claude and ChatGPT.

### Changed

- Sidebar uses a scroll-edge fade by default. The playground preview grid now fills short rows and draws a continuous dotted perimeter.
- Card previews include KPI, product, and project summary patterns.
- The rich-text editor is documented as WYSIWYG and exported as `Wysiwyg`. Existing `WysiwygEditor` imports remain available.

### Fixed

- Auth form links switch inside the device preview, and the preview waits for the correct theme before revealing its contents.

## 0.1.1 · 2026-12-16

Adds an offline workflow for building with Sato UI, plus Date Picker improvements and expanded playground documentation.

### Added

- `sato docs`, `sato search`, and `sato check colors` for offline component lookup, recipe discovery, and color utility validation.
- A Markdown and JSON catalog with 48 type-checked component references, workflow recipes, component selection guidance, and Sato color utilities.
- The installable `sato-ui` skill and a playground guide with paired design examples.
- `llms.txt`, shareable Markdown pages, and playground actions to copy page content or links and open AI chats.

### Changed

- `DatePicker` uses Sato `Select` for month and year navigation and shares a selection highlight across single, multiple, and range modes.
- `DatePicker` supports consecutive months, selection limits, and a `footer` for guidance or presets. The reporting range example includes a `Last 7 days` shortcut.

### Fixed

- The playground dev server now serves Markdown files and their Vite module imports separately.

## 0.1.0 · 2026-12-15

First release of Sato UI, an ESM React component library styled with Tailwind CSS v4 and Sato design tokens.

- Components for actions, inputs, navigation, overlays, feedback, content, and data display.
- Dialog, Layer Dialog, and Sheet for modal workflows. Command Palette provides searchable keyboard navigation.
- WYSIWYG Editor with a composable toolbar, HTML output, and form integration.
- Horizontal bar, column, line, area, and donut charts. Table and DataTable support static markup and TanStack Table v8 integrations.
- Shared light and dark tokens for surfaces, ink, borders, status, and chart colors.
- Dark playground with keyboard search, live examples, copyable code, API references, and a scroll-aware table of contents.
