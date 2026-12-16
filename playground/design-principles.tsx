import type { ReactNode } from "react";
import { Banner, Button, Card, Empty, Field, Input } from "../src";
import source from "../skills/sato-ui/references/design-principles.md?raw";
import { slug } from "./component-data";

const [title, ...principles] = source.trim().split(/^## /m);
export const designPrinciplesMarkdown = [
  title.trim().replace(/^# /, "## "),
  ...principles.map((section) => `### ${section.trim()}`),
].join("\n\n");

function SettingsSpacing({ textGap, actionGap }: { textGap: string; actionGap: string }) {
  return (
    <div className={`grid ${actionGap} rounded-sato-card border border-sato-line bg-sato-base p-3`}>
      <div className={`grid ${textGap}`}>
        <h3 className="font-semibold text-sato-ink-strong">Notifications</h3>
        <p>Choose which project updates your team receives.</p>
      </div>
      <Button variant="secondary" size="sm" className="justify-self-start">Manage notifications</Button>
    </div>
  );
}

function renderInlineCode(text: string) {
  return text.split(/(`[^`]+`)/).map((part, index) =>
    part.startsWith("`") ? <code key={index} className="text-sato-ink">{part.slice(1, -1)}</code> : part,
  );
}

const previews: Record<string, readonly [ReactNode, ReactNode]> = {
  "give-the-primary-action-the-strongest-emphasis": [
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary">Cancel</Button>
      <Button>Save changes</Button>
    </div>,
    <div className="flex flex-wrap gap-2">
      <Button>Cancel</Button>
      <Button>Save changes</Button>
    </div>,
  ],
  "keep-field-labels-and-errors-attached": [
    <Field label="Project name" error="Use at least three characters.">
      <Input defaultValue="QA" />
    </Field>,
    <div className="grid gap-4">
      <Input aria-label="Project name" placeholder="Project name" />
      <Banner tone="danger">Project name is invalid.</Banner>
    </div>,
  ],
  "use-themed-surfaces-and-readable-type": [
    <Card variant="outline" className="pb-4" heading="Reporting"
      description="Choose a default period for team reports." />,
    <div className="rounded-sato-card bg-white p-4 text-slate-900">
      <p className="font-semibold">Reporting</p>
      <p className="mt-0.5 text-slate-700">Choose a default period for team reports.</p>
    </div>,
  ],
  "make-empty-states-actionable": [
    <Empty heading="No projects yet" description="Create a project to start tracking work.">
      <Button size="sm">Create project</Button>
    </Empty>,
    <Empty heading="No results" />,
  ],
  "align-controls-that-work-together": [
    <div className="flex flex-wrap items-center gap-2">
      <Input className="flex-1 basis-28" aria-label="Project name" placeholder="Project name" />
      <Button variant="secondary">Filter</Button>
    </div>,
    <div className="flex flex-wrap items-center gap-2">
      <Input className="flex-1 basis-28" aria-label="Project name" placeholder="Project name" />
      <Button variant="secondary" size="lg">Filter</Button>
    </div>,
  ],
  "use-radius-tokens-by-role": [
    <Card heading="Project details" variant="outline">
      <Input aria-label="Project name" defaultValue="Studio" />
    </Card>,
    <Card heading="Project details" variant="outline" className="rounded-none">
      <Input aria-label="Project name" defaultValue="Studio" className="rounded-full" />
    </Card>,
  ],
  "use-spacing-to-group-related-content": [
    <SettingsSpacing textGap="gap-0.5" actionGap="gap-4" />,
    <SettingsSpacing textGap="gap-4" actionGap="gap-1" />,
  ],
};

export const designPrincipleSections = principles.map((section) => {
  const [label, description, recommended, avoid] = section.trim().split(/\r?\n\r?\n/);
  const id = slug(label);
  const examples = [
    { title: "Recommended example", description: recommended.replace(/^\*\*Recommended:\*\* /, "") },
    { title: "Example to avoid", description: avoid.replace(/^\*\*Avoid:\*\* /, "") },
  ];

  return {
    id,
    label,
    content: (
      <>
        <p>{renderInlineCode(description)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {examples.map(({ title, description }, index) => (
            <figure key={title} className="grid min-w-0 grid-rows-[auto_1fr] rounded-sato-card border border-sato-line bg-sato-base">
              <figcaption className="grid gap-1 border-b border-sato-hairline px-3 py-2">
                <span className="font-medium text-sato-ink-strong">{title}</span>
                <span>{description}</span>
              </figcaption>
              <div inert className="grid min-h-28 content-center rounded-b-sato-card bg-sato-recessed p-3">
                {previews[id]?.[index]}
              </div>
            </figure>
          ))}
        </div>
      </>
    ),
  };
});
