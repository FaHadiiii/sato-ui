import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { CopyAction, type CopyLabels } from "../../lib/copy-action";
import { layerPanelClassName, layerShellClassName } from "../../lib/layer";

export const codeHighlightedVariants = cva([layerShellClassName, "min-w-0 max-w-full text-sato-ink"], {
  variants: { density: { compact: "text-xs", comfortable: "text-sm" } },
  defaultVariants: { density: "comfortable" },
});

export interface CodeHighlightedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children">, VariantProps<typeof codeHighlightedVariants> {
  code: string;
  language?: "text" | "javascript" | "typescript" | "json";
  showLineNumbers?: boolean;
  copyable?: boolean;
  copyLabels?: CopyLabels;
}

const tokenPatterns = {
  javascript: /\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|class|import|export|from|return|new|if|else|async|await|throw|try|catch|true|false|null|undefined|type|interface|extends|readonly)\b|\b\d+(?:\.\d+)?\b/g,
  json: /"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g,
};

function renderCode(code: string, language: NonNullable<CodeHighlightedProps["language"]>) {
  if (language === "text") return code;
  const pieces: React.ReactNode[] = [];
  let cursor = 0;
  for (const match of code.matchAll(language === "json" ? tokenPatterns.json : tokenPatterns.javascript)) {
    const token = match[0];
    pieces.push(code.slice(cursor, match.index));
    const style = token.startsWith("/") ? "italic text-sato-ink-subtle"
      : /^["'`]/.test(token) ? "text-sato-ink-subtle"
      : /^-?\d/.test(token) ? "font-medium text-sato-ink"
      : "font-semibold text-sato-ink-strong";
    pieces.push(<span key={match.index} className={style}>{token}</span>);
    cursor = match.index + token.length;
  }
  pieces.push(code.slice(cursor));
  return pieces;
}

export const CodeHighlighted = React.forwardRef<HTMLDivElement, CodeHighlightedProps>(function CodeHighlighted(
  { code, language = "text", showLineNumbers, copyable, copyLabels, density, className, ...props }, ref,
) {
  return (
    <div ref={ref} className={cn(codeHighlightedVariants({ density }), className)} {...props}>
      {copyable && <div className="flex justify-end px-1"><CopyAction text={code} labels={copyLabels} /></div>}
      <div className={cn(layerPanelClassName, "min-w-0 overflow-auto p-3")}>
        <div className="flex gap-3">
          {showLineNumbers && (
            <pre aria-hidden="true" className="select-none text-end text-sato-ink-subtle">
              {code.split("\n").map((_, index) => index + 1).join("\n")}
            </pre>
          )}
          <pre><code>{renderCode(code, language)}</code></pre>
        </div>
      </div>
    </div>
  );
});
