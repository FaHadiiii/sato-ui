import { Background, type BackgroundProps } from "../src";
import { BlockSource } from "./block-source";

const patterns = [
  { variant: "dither", title: "Dither", description: "Pixelated waves that ripple near the pointer or touch." },
  { variant: "dot-grid", title: "Dot Grid", description: "A grid of dots that shifts near the pointer and ripples on tap." },
  { variant: "waves", title: "Waves", description: "Flowing lines that bend around the pointer." },
] as const;

const surface = "min-h-44 w-full rounded-sato-card bg-sato-recessed";

function patternCode(variant: BackgroundProps["variant"]) {
  return `<Background variant="${variant}" className="${surface}" />`;
}

function PatternCard({ variant, title }: { variant: BackgroundProps["variant"]; title: string }) {
  return (
    <Background variant={variant} className={`${surface} grid content-end border border-sato-line p-3`}>
      <span className="w-fit rounded-sato-control bg-sato-base px-2 py-1 text-xs font-medium text-sato-ink-strong">{title}</span>
    </Background>
  );
}

export const backgroundExamples = patterns.map(({ title, description, variant }) => ({
  title,
  description,
  code: patternCode(variant),
  preview: <PatternCard variant={variant} title={title} />,
}));

function sourceFile(variant: (typeof patterns)[number]["variant"]) {
  return {
    name: `${variant}.tsx`,
    source: `import { Background } from "sato-ui";

export default function Preview() {
  return ${patternCode(variant)};
}`,
  };
}

export function BackgroundPreview() {
  return (
    <div id="preview" tabIndex={-1} className="grid min-w-0 gap-2 scroll-mt-6">
      <h2 className="font-medium text-sato-ink-strong">Preview</h2>
      <div className="grid min-w-0 gap-3 md:grid-cols-3">
        {patterns.map(({ variant, title }) => <PatternCard key={variant} variant={variant} title={title} />)}
      </div>
    </div>
  );
}

export function BackgroundUsage() {
  return (
    <BlockSource heading="Usage" id="usage-heading" folder="examples"
      files={[sourceFile("dither"), sourceFile("dot-grid"), sourceFile("waves")]} />
  );
}
