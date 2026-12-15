import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { RiArrowDownSLine, RiCheckLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";
import { inputClassName } from "../input/input";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  emptyMessage?: React.ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    emptyMessage = "No results.",
    disabled,
    id,
    className,
    ...props
  },
  ref,
) {
  const fieldProps = useFieldProps({
    id,
    "aria-describedby": props["aria-describedby"],
    "aria-invalid": props["aria-invalid"],
  });

  const findOption = (next: string | null | undefined) =>
    next == null ? next : (options.find((option) => option.value === next) ?? null);

  const selected = value === undefined ? undefined : findOption(value);
  const defaultSelected = defaultValue === undefined ? undefined : findOption(defaultValue);

  return (
    <BaseCombobox.Root
      items={options}
      value={selected}
      defaultValue={defaultSelected}
      onValueChange={(nextValue) => {
        const option = nextValue as ComboboxOption | null;
        onValueChange?.(option?.value ?? null);
      }}
      disabled={disabled}
    >
      <div className="relative">
        <BaseCombobox.Input
          ref={ref}
          id={fieldProps.id}
          aria-label={props["aria-label"]}
          aria-describedby={fieldProps["aria-describedby"]}
          aria-invalid={fieldProps["aria-invalid"]}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(inputClassName, "pr-8", className)}
        />
        <BaseCombobox.Icon className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center text-sato-ink-subtle">
          <RiArrowDownSLine className="size-4" />
        </BaseCombobox.Icon>
      </div>

      <BaseCombobox.Portal>
        <BaseCombobox.Positioner sideOffset={4} className="z-50">
          <BaseCombobox.Popup className="max-h-64 min-w-(--anchor-width) overflow-y-auto rounded-sato-card border border-sato-line bg-sato-overlay p-1 shadow-lg outline-none">
            <BaseCombobox.Empty className="px-2 py-1.5 text-sm text-sato-ink-subtle">
              {emptyMessage}
            </BaseCombobox.Empty>
            <BaseCombobox.List>
              {(item) => {
                const option = item as ComboboxOption;
                return (
                  <BaseCombobox.Item
                    key={option.value}
                    value={option}
                    disabled={option.disabled}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-sato-sm px-2 py-1.5 text-sm text-sato-ink outline-none data-[highlighted]:bg-sato-tint data-[selected]:text-sato-ink-strong data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
                  >
                    <span className="truncate">{option.label}</span>
                    <BaseCombobox.ItemIndicator className="flex text-sato-ink-subtle">
                      <RiCheckLine className="size-3.5" />
                    </BaseCombobox.ItemIndicator>
                  </BaseCombobox.Item>
                );
              }}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
});
