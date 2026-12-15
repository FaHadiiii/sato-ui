import * as React from "react";
import { RiEyeLine, RiEyeOffLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";
import { inputClassName } from "../input/input";

export type PasswordInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">;

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ className, ...props }, ref) {
    const [visible, setVisible] = React.useState(false);
    const fieldProps = useFieldProps(props);

    return (
      <div className="relative">
        <input
          ref={ref}
          type={visible ? "text" : "password"}
          className={cn(inputClassName, "pr-9", className)}
          {...fieldProps}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={props.disabled}
          className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-sato-control text-sato-ink-subtle outline-none transition-colors hover:text-sato-ink focus-visible:ring-2 focus-visible:ring-sato-focus disabled:pointer-events-none disabled:opacity-50"
        >
          {visible ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
        </button>
      </div>
    );
  },
);
