import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { backgroundDoc, componentExample, componentGroups, componentUrl, slug } from "../playground/component-data.ts";
import { componentMarkdown } from "../playground/component-markdown.ts";
import * as publicApi from "../dist/index.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const write = (path, content) => writeFile(new URL(path, root), content);
const { name, version, homepage } = JSON.parse(await read("package.json"));
const entries = [...componentGroups.flatMap(({ components }) => components), backgroundDoc];
const components = entries.map((entry) => {
  const { name } = entry;
  const exports = entry.exports.split(",").map((symbol) => symbol.trim());
  for (const symbol of exports) {
    if (!Object.hasOwn(publicApi, symbol)) {
      throw new Error(`${name} references a missing public export: ${symbol}`);
    }
  }
  return {
    name,
    exports,
    documentation: `${homepage}${componentUrl(name)}`,
    description: entry.description,
    example: componentExample(entry),
    snippetTypeChecked: true,
    props: Object.fromEntries(entry.props),
  };
});

// Compile the same examples that appear in the catalog and playground.
const snippetDir = await mkdtemp(fileURLToPath(new URL("dist/catalog-snippets-", root)));
try {
  await Promise.all([
    writeFile(join(snippetDir, "tsconfig.json"), JSON.stringify({
      extends: "../../tsconfig.json",
      compilerOptions: { noUnusedLocals: false, paths: {} },
      include: ["*.tsx"],
    })),
    ...components.map(({ name, example }) =>
      writeFile(join(snippetDir, `${slug(name)}.tsx`), example + "\n")),
  ]);
  const tsc = fileURLToPath(new URL("node_modules/typescript/bin/tsc", root));
  execFileSync(process.execPath, [tsc, "-p", snippetDir], { stdio: "inherit" });
} finally {
  await rm(snippetDir, { recursive: true, force: true });
}

const recipes = await Promise.all(
  [
    {
      title: "Date range popover with a preset",
      file: "date-range-popover.tsx",
      tasks: ["Pick a reporting period across two months or choose a date range preset"],
    },
    {
      title: "Validated project form",
      file: "project-form.tsx",
      tasks: ["Require a nonblank project name before submitting a form"],
    },
    {
      title: "Modal project form",
      file: "project-dialog.tsx",
      tasks: ["Validate a form in a dialog and restore focus on close"],
    },
    {
      title: "Project list with loading and empty states",
      file: "project-list.tsx",
      tasks: ["Show loading, empty, and populated project lists with row actions"],
    },
    {
      title: "App Shell block",
      file: "app-shell.tsx",
      tasks: ["Build an app shell with an inset desktop sidebar and a mobile navigation sheet"],
    },
    {
      title: "Top navigation App Shell block",
      file: "top-navigation-app-shell.tsx",
      tasks: ["Build an app shell with horizontal workspace navigation and an optional supporting column"],
    },
    {
      title: "Auth layout options",
      file: "auth-layout.tsx",
      tasks: ["Choose a centered card, a split panel, or a split centered card for an authentication form"],
    },
    {
      title: "Sign-in block",
      file: "sign-in.tsx",
      tasks: ["Build a sign-in form with an email address and password"],
    },
    {
      title: "Sign-up block",
      file: "sign-up.tsx",
      tasks: ["Build a sign-up form with a name, email address, and password"],
    },
    {
      title: "Project management workflow",
      file: "project-management.tsx",
      tasks: ["Create and edit projects from a list using a shared dialog"],
    },
    {
      title: "Fixed, searchable, and free-text pickers",
      file: "pickers.tsx",
      tasks: [
        "Choose a region from a short fixed list",
        "Search a list of supported frameworks",
        "Suggest cities while allowing users to enter a custom city",
      ],
    },
  ].map(async ({ title, file, tasks }) => ({
    id: slug(title),
    title,
    tasks,
    code: await read(`docs/recipes/${file}`),
  })),
);

const taskIndex = recipes.flatMap(({ id, tasks }) => tasks.map((task) => ({
  task,
  recipeId: id,
})));

const componentDecisions = [
  {
    title: "Choosing a picker",
    options: [
      { components: ["Select"], when: "Users choose one value from a short fixed list.", recipeId: "fixed-searchable-and-free-text-pickers" },
      { components: ["Combobox"], when: "Users search a fixed list and select one of its values.", recipeId: "fixed-searchable-and-free-text-pickers" },
      { components: ["Autocomplete"], when: "Users can select a suggestion or enter their own text.", recipeId: "fixed-searchable-and-free-text-pickers" },
    ],
  },
  {
    title: "Rendering a project list",
    options: [
      { components: ["Table"], when: "Your app renders its own rows and actions.", recipeId: "project-list-with-loading-and-empty-states" },
      { components: ["DataTable"], when: "TanStack Table v8 manages the row model for sorting, filtering, or pagination.", recipeId: "project-list-with-loading-and-empty-states" },
    ],
  },
  {
    title: "Placing a form",
    options: [
      { components: ["Field", "Input", "Button"], when: "Users need the surrounding page while editing. Place the form inline.", recipeId: "validated-project-form" },
      { components: ["Dialog", "Field", "Input", "Button"], when: "An action opens a focused editing task. Return focus to that action on close.", recipeId: "modal-project-form" },
    ],
  },
];

const recipesById = new Map(recipes.map((recipe) => [recipe.id, recipe]));
const catalogExports = new Set(components.flatMap((component) => component.exports));
for (const decision of componentDecisions) {
  for (const option of decision.options) {
    if (!recipesById.has(option.recipeId)) {
      throw new Error(`Missing recipe "${option.recipeId}" for "${decision.title}"`);
    }
    for (const name of option.components) {
      if (!catalogExports.has(name)) {
        throw new Error(`Missing catalog export "${name}" for "${decision.title}"`);
      }
    }
  }
}

const stylesheet = await read("dist/styles.css");
const colorTokens = [...new Set(
  [...stylesheet.matchAll(/^\s*--color-(sato-[\w-]+):/gm)].map((match) => match[1]),
)].sort();
if (!colorTokens.length) throw new Error("No Sato color tokens found in dist/styles.css");

const colorUtilities = colorTokens.map((token) => ({
  token,
  background: `bg-${token}`,
  text: `text-${token}`,
  border: `border-${token}`,
}));

const styling = "Use Sato semantic color utilities such as bg-sato-base, text-sato-ink-strong, and border-sato-line for themed layouts.";

const catalogComponents = components.map((entry) => ({
  ...entry,
  markdown: componentMarkdown({ ...entry, props: Object.entries(entry.props) }),
}));

const markdown = [
  `# ${name} ${version} component catalog`,
  "This catalog includes every playground component reference and the curated recipes. The published TypeScript declarations define the full API.",
  [
    "## Find a recipe by task",
    "",
    ...taskIndex.map(({ task, recipeId }) => `- [${task}](#${recipeId})`),
  ].join("\n"),
  [
    "## Choose a component",
    ...componentDecisions.map(({ title, options }) => [
      `### ${title}`,
      "",
      ...options.map(({ components, when, recipeId }) => {
        const names = components.map((name) => `\x60${name}\x60`).join(", ");
        const { title } = recipesById.get(recipeId);
        return `- **${names}**. ${when} [${title}](#${recipeId})`;
      }),
    ].join("\n")),
  ].join("\n\n"),
  styling,
  [
    "## Semantic color utilities",
    "| Background | Text | Border |",
    "| --- | --- | --- |",
    ...colorUtilities.map(({ background, text, border }) =>
      `| \x60${background}\x60 | \x60${text}\x60 | \x60${border}\x60 |`),
  ].join("\n"),
  ...components.map((entry) => componentMarkdown({ ...entry, props: Object.entries(entry.props), heading: "##" })),
  ...recipes.map(({ title, code }) => `## ${title}\n\n\x60\x60\x60tsx\n${code.trimEnd()}\n\x60\x60\x60`),
].join("\n\n");

await Promise.all([
  write("dist/component-catalog.json", JSON.stringify({ schemaVersion: 1, name, version, styling, colorUtilities, components: catalogComponents, taskIndex, componentDecisions, recipes }, null, 2) + "\n"),
  write("dist/component-catalog.md", markdown + "\n"),
]);
