import skill from "../skills/sato-ui/SKILL.md?raw";
import skillPrinciples from "../skills/sato-ui/references/design-principles.md?raw";
import { description, homepage } from "../package.json";
import { componentExample, componentGroups, componentUrl } from "./component-data";
import { componentExamples } from "./component-examples";
import { componentMarkdown } from "./component-markdown";
import { documentationPages } from "./documentation-pages";

export const markdownPages = new Map([
  ...componentGroups.flatMap(({ name: group, components }) => components.map((component) => {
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
