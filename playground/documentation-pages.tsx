import type { ReactNode } from "react";
import { RiBookOpenLine, RiDownload2Line, RiFileShield2Line, RiHistoryLine, RiTerminalBoxLine, type RemixiconComponentType } from "@remixicon/react";
import { CodeHighlighted, Link } from "../src";
import { homepage, repository, version } from "../package.json";
import changelog from "../CHANGELOG.md?raw";
import license from "../LICENSE?raw";
import gettingStarted from "../docs/getting-started.md?raw";
import { slug } from "./component-data";
import { designPrincipleSections, designPrinciplesMarkdown } from "./design-principles";

interface DocumentationSection {
  id: string;
  label: string;
  content: ReactNode;
}

interface DocumentationPage {
  href: string;
  name: string;
  Icon: RemixiconComponentType;
  description: string;
  markdown: string;
  sections: readonly DocumentationSection[];
}

function changelogText(text: string) {
  return text.split(/(`[^`]+`)/).map((part, index) => index % 2 === 0 ? part : (
    <code key={index} className="break-words rounded-sato-sm border border-sato-line bg-sato-recessed px-1.5 py-0.5 text-[0.875em]">
      {part.slice(1, -1)}
    </code>
  ));
}

function changelogBlocks(source: string) {
  return source.trim().split(/\n\s*\n/).filter(Boolean).map((block) => {
    const lines = block.split("\n");
    if (lines.every((line) => /^[-*] /.test(line))) {
      return (
        <ul key={block} className="list-disc space-y-2 ps-5 marker:text-sato-ink-subtle">
          {lines.map((line) => <li key={line}>{changelogText(line.slice(2))}</li>)}
        </ul>
      );
    }
    return <p key={block}>{changelogText(block)}</p>;
  });
}

const releases = changelog.trim().split(/^## /m).slice(1).map((release) => {
  const [label, ...lines] = release.split("\n");
  const [intro, ...groups] = lines.join("\n").split(/^### /m);
  return {
    id: "release-" + slug(label),
    label,
    content: (
      <>
        {changelogBlocks(intro)}
        {groups.map((group) => {
          const [title, ...body] = group.split("\n");
          return (
            <div key={title} className="grid gap-2 border-t border-sato-hairline pt-3">
              <h3 className="font-semibold text-sato-ink-strong">{title}</h3>
              {changelogBlocks(body.join("\n"))}
            </div>
          );
        })}
      </>
    ),
  };
});

const installedCommands = `npm exec -- sato docs Combobox
npm exec -- sato search "allow custom city"
npm exec -- sato check colors src/App.tsx`;
const installedIntro = "Run the Sato CLI from an app with sato-ui installed. It reads the installed catalog and works offline.";

const developmentCommands = `npm ci
npm run dev
npm run typecheck
npm test`;
const buildCommands = `npm run build             # library output in dist/
npm run build:playground  # static site in dist-playground/
npm pack --dry-run        # list package contents
npm pack                  # create sato-ui-${version}.tgz`;
const developmentIntro = "Run these npm commands from the Sato UI repository. Use Node.js 24.15 or newer in the Node 24 LTS line for development and tests.";
const developmentServer = "The development server runs the Playground with live examples.";
const dependencyLicenses = "Dependencies such as Base UI, Remix Icon, and Tiptap are distributed under their own licenses. See the license files in the installed packages.";

const installSkill = "npx skills add FaHadiiii/sato-ui --skill sato-ui";
const skillSource = "skills/sato-ui/SKILL.md";
const skillExamples = `npm exec -- sato search "allow custom city"
npm exec -- sato docs Autocomplete
npm exec -- sato check colors src/App.tsx`;
const skillIntro = "Use the Sato UI skill in a coding agent when building or reviewing an interface with Sato components. It guides component choice, composition, and review using the app’s installed Sato catalog.";
const skillExampleIntro = "For a city picker that accepts custom values, look up Autocomplete. After editing, check the changed UI files for undefined Sato color utilities.";
const shellBlock = (source: string) => `\x60\x60\x60sh\n${source}\n\x60\x60\x60`;

export const documentationPages: readonly DocumentationPage[] = [
  {
    href: "#/installation",
    name: "Installation",
    Icon: RiDownload2Line,
    description: "Add Sato UI to a React app and load its styles.",
    markdown: gettingStarted
      .replace("../src/styles/styles.css", repository.url.replace(/^git\+/, "").replace(/\.git$/, "") + "/blob/main/src/styles/styles.css")
      .replace("../CHANGELOG.md", new URL("markdown/changelog.md", homepage).href)
      .replace("../LICENSE", new URL("markdown/licensing.md", homepage).href),
    sections: [
      {
        id: "install-package",
        label: "Install the package",
        content: (
          <>
            <p>Sato UI works with React 18 or 19 and Tailwind CSS v4. Install it from npm along with its peer dependencies.</p>
            <CodeHighlighted copyable code="npm install sato-ui @remixicon/react tailwindcss" />
          </>
        ),
      },
      {
        id: "configure-styles",
        label: "Configure styles",
        content: (
          <>
            <p>Import Sato’s stylesheet in your Tailwind entry CSS. Adjust the source path relative to that file so Tailwind can find the utilities used by the package.</p>
            <CodeHighlighted copyable code={`@import "sato-ui/styles";
@import "tailwindcss";
@source "../node_modules/sato-ui/dist/index.js";`} />
            <p>Set <code>data-mode="light"</code> or <code>data-mode="dark"</code> on the document root. Browse <Link href="#/colors" variant="subtle">Colors</Link> for the theme tokens.</p>
          </>
        ),
      },
      {
        id: "use-a-component",
        label: "Use a component",
        content: (
          <>
            <CodeHighlighted copyable language="typescript" code={`import { Button } from "sato-ui";

export function ProjectActions() {
  return <Button>Save project</Button>;
}`} />
            <p>Go to the <Link href="#/playground" variant="subtle">Playground</Link> to browse the components and copy examples.</p>
          </>
        ),
      },
    ],
  },
  {
    href: "#/cli",
    name: "CLI",
    Icon: RiTerminalBoxLine,
    description: "Use npm to run, check, build, and package Sato UI from the terminal.",
    markdown: [
      "# CLI",
      "## Installed CLI",
      installedIntro,
      `\x60\x60\x60sh\n${installedCommands}\n\x60\x60\x60`,
      "## Development",
      developmentIntro,
      `\x60\x60\x60sh\n${developmentCommands}\n\x60\x60\x60`,
      developmentServer,
      "## Build and package",
      `\x60\x60\x60sh\n${buildCommands}\n\x60\x60\x60`,
      "The package build runs before publishing or packing.",
    ].join("\n\n"),
    sections: [
      {
        id: "installed-cli",
        label: "Installed CLI",
        content: (
          <>
            <p>{installedIntro}</p>
            <CodeHighlighted copyable code={installedCommands} />
          </>
        ),
      },
      {
        id: "development",
        label: "Development",
        content: (
          <>
            <p>{developmentIntro}</p>
            <CodeHighlighted copyable code={developmentCommands} />
            <p>{developmentServer}</p>
          </>
        ),
      },
      {
        id: "build-and-package",
        label: "Build and package",
        content: (
          <>
            <CodeHighlighted copyable code={buildCommands} />
            <p><code>npm pack</code> builds the library first. See <Link href="#/installation" variant="subtle">Installation</Link> for adding the package to an app.</p>
          </>
        ),
      },
    ],
  },
  {
    href: "#/skill",
    name: "Design skill",
    Icon: RiBookOpenLine,
    description: "Guide coding agents through component selection and UI review.",
    markdown: [
      "# Sato UI design skill",
      skillIntro,
      "## Install the skill",
      shellBlock(installSkill),
      `[Read SKILL.md](${new URL(skillSource, homepage).href})`,
      "## Example workflow",
      skillExampleIntro,
      shellBlock(skillExamples),
      designPrinciplesMarkdown,
    ].join("\n\n"),
    sections: [
      {
        id: "install-skill",
        label: "Install the skill",
        content: (
          <>
            <p>{skillIntro}</p>
            <CodeHighlighted copyable code={installSkill} />
            <Link href={`./${skillSource}`} variant="subtle">Read SKILL.md</Link>
          </>
        ),
      },
      {
        id: "skill-example",
        label: "Example workflow",
        content: (
          <>
            <p>{skillExampleIntro}</p>
            <CodeHighlighted copyable code={skillExamples} />
          </>
        ),
      },
      ...designPrincipleSections,
    ],
  },
  {
    href: "#/changelog",
    name: "Changelog",
    Icon: RiHistoryLine,
    description: "Release notes for Sato UI.",
    markdown: changelog,
    sections: releases,
  },
  {
    href: "#/licensing",
    name: "Licensing",
    Icon: RiFileShield2Line,
    description: "License information for Sato UI and its dependencies.",
    markdown: `# Licensing\n\n${license.trim()}\n\n## Dependency licenses\n\n${dependencyLicenses}\n`,
    sections: [
      {
        id: "mit-license",
        label: "MIT License",
        content: <div className="grid gap-3">{license.trim().split(/\n\s*\n/).slice(1).map((paragraph) => (
          <p key={paragraph}>{paragraph.replace(/\n/g, " ")}</p>
        ))}</div>,
      },
      {
        id: "dependency-licenses",
        label: "Dependency licenses",
        content: <p>{dependencyLicenses}</p>,
      },
    ],
  },
];

export function Documentation({ page }: { page: DocumentationPage }) {
  return (
    <div className="grid min-w-0 gap-7">
      {page.sections.map(({ id, label, content }) => (
        <section key={id} aria-labelledby={id} className="grid min-w-0 gap-3">
          <h2 id={id} tabIndex={-1} className="scroll-mt-6 font-medium text-sato-ink-strong">{label}</h2>
          <div className="grid min-w-0 gap-3 text-sm leading-relaxed text-sato-ink-subtle [&_p_code]:text-sato-ink">
            {content}
          </div>
        </section>
      ))}
    </div>
  );
}
