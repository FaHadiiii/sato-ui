import * as React from "react";
import { RiCheckLine, RiErrorWarningLine, RiFileCopyLine } from "@remixicon/react";
import { Button } from "../components/button";
import { cn } from "./cn";

const feedbackDuration = 1500;
const iconClassName = "absolute inset-0 m-auto motion-safe:transition-[opacity,transform] motion-safe:duration-150 motion-safe:ease-out";

export interface CopyLabels {
  copyAction?: string;
  copied?: string;
  failed?: string;
}

export function CopyAction({ text, labels, disabled }: {
  text: string;
  labels?: CopyLabels;
  disabled?: boolean;
}) {
  const [state, setState] = React.useState<"idle" | "pending" | "copied" | "failed">("idle");
  const attempt = React.useRef(0);
  const locked = React.useRef(false);
  const resetTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => {
    setState("idle");
    return () => {
      attempt.current += 1;
      clearTimeout(resetTimer.current);
      locked.current = false;
    };
  }, [text]);

  async function copy() {
    if (disabled || locked.current) return;
    locked.current = true;
    const id = ++attempt.current;
    setState("pending");
    let result: "copied" | "failed";
    try {
      await navigator.clipboard.writeText(text);
      result = "copied";
    } catch {
      result = "failed";
    }
    if (id !== attempt.current) return;

    setState(result);
    resetTimer.current = setTimeout(() => {
      locked.current = false;
      setState("idle");
    }, feedbackDuration);
  }

  const showCopyIcon = state === "idle" || state === "pending";

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={labels?.copyAction ?? "Copy"}
        disabled={disabled}
        aria-disabled={state !== "idle" || undefined}
        onClick={() => { void copy(); }}
      >
        <span aria-hidden="true" className="relative size-4">
          <RiFileCopyLine className={cn(iconClassName, !showCopyIcon && "opacity-0 motion-safe:-translate-y-1 motion-safe:scale-75")} />
          <RiCheckLine className={cn(iconClassName, "text-sato-success", state !== "copied" && "opacity-0 motion-safe:translate-y-1 motion-safe:scale-75")} />
          <RiErrorWarningLine className={cn(iconClassName, "text-sato-danger", state !== "failed" && "opacity-0 motion-safe:translate-y-1 motion-safe:scale-75")} />
        </span>
      </Button>
      <span role="status" className="sr-only">
        {state === "copied" && (labels?.copied ?? "Copied to clipboard")}
        {state === "failed" && (labels?.failed ?? "Could not copy to clipboard")}
      </span>
    </>
  );
}
