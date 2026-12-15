import type { ReactNode } from "react";
import { RiDownload2Line, RiFileShield2Line, RiHistoryLine, RiTerminalBoxLine, type RemixiconComponentType } from "@remixicon/react";
import { CodeHighlighted, Link } from "../src";
import { version } from "../package.json";
import changelog from "../CHANGELOG.md?raw";
import license from "../LICENSE?raw";
import { slug } from "./component-data";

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
  sections: readonly DocumentationSection[];
}

const releases = changelog.trim().split(/^## /m).slice(1).map((release) => {
  const [label, ...lines] = release.split("\n");
  return {
    id: "release-" + slug(label),
    label,
    content: lines.join("\n").trim().split(/\n\s*\n/).map((block) => {
      const bullets = block.split(/^\s*[-*] /m);
      return bullets.length > 1 && bullets[0].trim() === "" ? (
        <ul key={block} className="list-disc space-y-1 ps-5">
          {bullets.slice(1).map((bullet) => <li key={bullet}>{bullet.trim()}</li>)}
        </ul>
      ) : <p key={block}>{block}</p>;
    }),
  };
});

export const documentationPages: readonly DocumentationPage[] = [
  {
    href: "#/installation",
    name: "Installation",
    Icon: RiDownload2Line,
    description: "Add Sato UI to a React app and load its styles.",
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
    sections: [
      {
        id: "development",
        label: "Development",
        content: (
          <>
            <p>Run these npm commands from the Sato UI repository. Use Node.js 24.15 or newer in the Node 24 LTS line for development and tests.</p>
            <CodeHighlighted copyable code={`npm ci
npm run dev
npm run typecheck
npm test`} />
            <p>The development server runs the Playground with live examples.</p>
          </>
        ),
      },
      {
        id: "build-and-package",
        label: "Build and package",
        content: (
          <>
            <CodeHighlighted copyable code={`npm run build             # library output in dist/
npm run build:playground  # static site in dist-playground/
npm pack --dry-run        # list package contents
npm pack                  # create sato-ui-${version}.tgz`} />
            <p><code>npm pack</code> builds the library first. See <Link href="#/installation" variant="subtle">Installation</Link> for adding the package to an app.</p>
          </>
        ),
      },
    ],
  },
  {
    href: "#/changelog",
    name: "Changelog",
    Icon: RiHistoryLine,
    description: "Release notes for Sato UI.",
    sections: releases,
  },
  {
    href: "#/licensing",
    name: "Licensing",
    Icon: RiFileShield2Line,
    description: "License information for Sato UI and its dependencies.",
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
        content: <p>Dependencies such as Base UI, Remix Icon, and Tiptap are distributed under their own licenses. See the license files in the installed packages.</p>,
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
