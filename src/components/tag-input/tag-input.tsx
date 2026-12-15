import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { RiCloseLine } from "@remixicon/react";
import { Button } from "../button";
import { Input, type InputProps } from "../input";

export const tagInputVariants = cva("flex flex-wrap items-center gap-1 rounded-sato-control border border-sato-line bg-sato-base p-1 shadow-xs focus-within:border-sato-focus focus-within:ring-2 focus-within:ring-sato-focus/20 has-aria-invalid:border-sato-danger");

export interface TagInputProps extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "type"> {
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (tags: string[]) => void;
  maxTags?: number;
  removeLabel?: (tag: string) => string;
}

export const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  { value, defaultValue = [], onValueChange, maxTags = Infinity, removeLabel, className, onKeyDown, disabled, readOnly, name, required, ...props }, ref,
) {
  const [internal, setInternal] = React.useState(defaultValue);
  const [draft, setDraft] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  const tags = value ?? internal;

  function update(next: string[]) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  const attachRef = React.useCallback((node: HTMLInputElement | null) => {
    input.current = node;
    if (typeof ref === "function") return ref(node);
    if (ref) ref.current = node;
  }, [ref]);

  return (
    <div className={cn(tagInputVariants(), disabled && "opacity-50", className)}>
      {tags.map((tag, index) => (
        <span key={index} className="inline-flex max-w-full items-center gap-1 rounded-sato-sm bg-sato-tint ps-1.5 text-xs text-sato-ink">
          <span className="break-all">{tag}</span>
          <Button
            size="icon"
            variant="ghost"
            className="size-5 [&_svg]:size-3"
            aria-label={removeLabel?.(tag) ?? "Remove " + tag}
            disabled={disabled || readOnly}
            onClick={() => { input.current?.focus(); update(tags.filter((_, i) => i !== index)); }}
          >
            <RiCloseLine aria-hidden="true" />
          </Button>
          {name && <input type="hidden" name={name} value={tag} disabled={disabled} form={props.form} />}
        </span>
      ))}
      <Input
        {...props}
        ref={attachRef}
        disabled={disabled}
        readOnly={readOnly}
        required={required && tags.length === 0}
        value={draft}
        className="h-6 min-w-24 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 aria-invalid:ring-0"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || readOnly || disabled || event.nativeEvent.isComposing) return;
          const tag = draft.trim();
          if ((event.key === "Enter" || event.key === ",") && tag) {
            event.preventDefault();
            if (tags.length < maxTags && !tags.includes(tag)) {
              update([...tags, tag]);
              setDraft("");
            }
          } else if (event.key === "Backspace" && !draft && tags.length) {
            event.preventDefault();
            update(tags.slice(0, -1));
          }
        }}
      />
    </div>
  );
});
