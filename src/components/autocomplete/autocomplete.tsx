import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Autocomplete as Base } from "@base-ui/react/autocomplete";
import { useFieldProps } from "../../lib/field-context";
import { optionClassName, popupClassName } from "../../lib/overlay";
import { inputClassName } from "../input";

export const autocompleteVariants = cva(popupClassName, {
  variants: { width: { input: "min-w-(--anchor-width)", fit: "min-w-40" } },
  defaultVariants: { width: "input" },
});

export interface AutocompleteOption {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface AutocompleteProps extends Omit<Base.Root.Props<AutocompleteOption>, "items" | "children" | "inline" | "itemToStringValue">, Pick<React.AriaAttributes, "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-invalid">, VariantProps<typeof autocompleteVariants> {
  options: readonly AutocompleteOption[];
  onSelect?: (option: AutocompleteOption) => void;
  placeholder?: string;
  emptyMessage?: React.ReactNode;
  id?: string;
  className?: string;
}

export const Autocomplete = React.forwardRef<HTMLInputElement, AutocompleteProps>(function Autocomplete(
  { options, onSelect, placeholder, emptyMessage = "No results.", className, width, id, "aria-label": label,
    "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid,
    ...props }, ref,
) {
  const field = useFieldProps({ id, "aria-label": label, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid });

  return (
    <Base.Root items={options} itemToStringValue={(item) => item.label} openOnInputClick {...props}>
      <Base.Input ref={ref} {...field} placeholder={placeholder} className={cn(inputClassName, className)} />
      <Base.Portal>
        <Base.Positioner sideOffset={4} className="z-50">
          <Base.Popup className={cn(autocompleteVariants({ width }), "max-h-64 overflow-y-auto")}>
            <Base.Empty className="px-2 py-1.5 text-sato-ink-subtle empty:hidden">{emptyMessage}</Base.Empty>
            <Base.List>
              {(option: AutocompleteOption) => (
                <Base.Item key={option.value} value={option} disabled={option.disabled} className={optionClassName} onClick={() => onSelect?.(option)}>
                  {option.label}
                </Base.Item>
              )}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
});
