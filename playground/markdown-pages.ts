import skill from "../skills/sato-ui/SKILL.md?raw";
import skillPrinciples from "../skills/sato-ui/references/design-principles.md?raw";
import { description, homepage } from "../package.json";
import { backgroundDoc, componentExample, componentGroups, componentUrl } from "./component-data";
import { componentExamples } from "./component-examples";
import { componentMarkdown } from "./component-markdown";
import { appShellPages } from "./app-shell-preview";
import { authLayouts, authSourceFiles } from "./auth-block";
import { documentationPages } from "./documentation-pages";

function blockMarkdown(title: string, description: string, usage: string, files: readonly { name: string; source: string }[]) {
  return [
    `# ${title}`,
    description,
    usage,
    ...files.map(({ name, source }) => `## ${name}\n\n\`\`\`tsx\n${source.trimEnd()}\n\`\`\``),
  ].join("\n\n");
}

export const markdownPages = new Map([
  ...[...componentGroups, { name: "Background", components: [backgroundDoc] }].flatMap(({ name: group, components }) => components.map((component) => {
    const route = componentUrl(component.name);
    return {
      route,
      title: component.name,
      group,
      markdown: componentMarkdown({
        ...component,
        documentation: new URL(route, homepage).href,
        example: componentExample(component),
        examples: componentExamples[component.name],
      }),
    };
  })),
  ...appShellPages.map(({ href, label, description, preview, source }) => {
    const title = `App Shell · ${label}`;
    return {
      route: href,
      title,
      group: "Blocks",
      markdown: blockMarkdown(title, description, "Supply your app’s navigation, brand, and content.", [
        { name: `${preview}.tsx`, source },
      ]),
    };
  }),
  ...authLayouts.map(({ href, id, label, description }) => {
    const title = `Auth · ${label}`;
    return {
      route: href,
      title,
      group: "Blocks",
      markdown: blockMarkdown(title, description,
        `Save the shared layout and the form you need in the same directory, then set \`layout="${id}"\` on the form.`,
        authSourceFiles),
    };
  }),
  ...documentationPages.map(({ href, name, markdown }) => ({
    route: href,
    title: name,
    group: "Guides",
    markdown,
  })),
].map(({ route, title, group, markdown }) => [route, {
  path: `markdown${route.slice(1)}.md`,
  markdown: markdown.trimEnd() + "\n",
  title,
  group,
}]));

function docLink(title: string, path: string) {
  return `- [${title}](${new URL(path, homepage).href})`;
}

const pages = [...markdownPages.values()];
const llmsIndex = [
  "# Sato UI",
  "",
  `> ${description}`,
  "",
  "## Start here",
  "",
  ...pages.filter(({ group }) => group === "Guides").map(({ title, path }) => docLink(title, path)),
  docLink("Sato UI skill instructions", "skills/sato-ui/SKILL.md"),
  docLink("Component catalog", "component-catalog.md"),
  docLink("Find a recipe by task", "component-catalog.md#find-a-recipe-by-task"),
  docLink("Choose a component", "component-catalog.md#choose-a-component"),
  docLink("Machine-readable catalog", "component-catalog.json"),
  ...pages.filter(({ group }) => group === "Background").map(({ title, path }) => docLink(title, path)),
  "",
  "## Blocks",
  "",
  ...pages.filter(({ group }) => group === "Blocks").map(({ title, path }) => docLink(title, path)),
  ...componentGroups.flatMap(({ name }) => [
    "",
    `## ${name} components`,
    "",
    ...pages.filter(({ group }) => group === name).map(({ title, path }) => docLink(title, path)),
  ]),
  "",
].join("\n");

export const markdownAssets = [
  { path: "llms.txt", markdown: llmsIndex },
  { path: "skills/sato-ui/SKILL.md", markdown: skill },
  { path: "skills/sato-ui/references/design-principles.md", markdown: skillPrinciples },
  ...pages,
];
