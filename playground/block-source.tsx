import { useId, useState, type ReactNode } from "react";
import { RiFileCodeLine } from "@remixicon/react";
import { Button, CodeHighlighted, SidebarGroup, SidebarTree } from "../src";

interface SourceFile {
  name: string;
  source: string;
}

export function BlockSource({ files, children, heading = "Source", id, folder = "recipes" }: {
  files: readonly [SourceFile, ...SourceFile[]];
  children?: ReactNode;
  heading?: string;
  id?: string;
  folder?: string;
}) {
  const generatedId = useId();
  const headingId = id ?? generatedId;
  const codeId = useId();
  const [selectedName, setSelectedName] = useState(files[0].name);
  const selected = files.find(({ name }) => name === selectedName) ?? files[0];

  return (
    <section aria-labelledby={headingId} className="grid min-w-0 gap-2">
      <h2 id={headingId} tabIndex={-1} className="scroll-mt-6 font-medium text-sato-ink-strong">{heading}</h2>
      {children}
      <div className="grid min-w-0 overflow-hidden rounded-sato-card border border-sato-line bg-sato-base md:grid-cols-[12rem_minmax(0,1fr)]">
        <div role="group" aria-label="Source files" className="min-w-0 border-b border-sato-line bg-sato-recessed p-2 md:border-e md:border-b-0">
          <SidebarGroup label={folder} collapsible>
            <SidebarTree>
              {files.map(({ name }) => (
                <li key={name}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-pressed={name === selected.name}
                    aria-controls={codeId}
                    onClick={() => setSelectedName(name)}
                    className="w-full justify-start gap-2 px-2 aria-pressed:bg-sato-tint aria-pressed:text-sato-ink-strong"
                  >
                    <RiFileCodeLine aria-hidden="true" className="size-4 shrink-0" />
                    <span className="truncate">{name}</span>
                  </Button>
                </li>
              ))}
            </SidebarTree>
          </SidebarGroup>
        </div>
        <div id={codeId} className="min-w-0 p-2">
          <CodeHighlighted key={selected.name} aria-label={selected.name} code={selected.source.trimEnd()} language="typescript" copyable />
        </div>
      </div>
    </section>
  );
}
