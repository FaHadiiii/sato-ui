import * as React from "react";
import { cn } from "../../lib/cn";
import { FieldContext } from "../../lib/field-context";

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  htmlFor?: string;
}

export function Field({ label, description, error, htmlFor, className, children, ...props }: FieldProps) {
  const generatedId = React.useId();
  const id = htmlFor ?? generatedId;
  const labelId = label != null ? `${id}-label` : undefined;
  const descriptionId = description != null ? `${id}-description` : undefined;
  const errorId = error != null ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)} {...props}>
      {label != null && (
        <label id={labelId} htmlFor={id} className="w-fit text-xs font-medium text-sato-ink-subtle">
          {label}
        </label>
      )}
      <FieldContext.Provider value={{ id, labelId, describedBy, invalid: error != null }}>
        {children}
      </FieldContext.Provider>
      {description != null && (
        <p id={descriptionId} className="text-xs text-sato-ink-subtle">
          {description}
        </p>
      )}
      {error != null && (
        <p id={errorId} className="text-xs text-sato-danger">
          {error}
        </p>
      )}
    </div>
  );
}
