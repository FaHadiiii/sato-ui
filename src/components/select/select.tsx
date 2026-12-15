import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { RiArrowDownSLine, RiCheckLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";

export interface SelectOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export const Select = React.forwardRef<React.ComponentRef<typeof BaseSelect.Trigger>, SelectProps>(
  function Select(
    {
      options,
      value,
      defaultValue,
      onValueChange,
      placeholder,
      disabled,
      name,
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

    return (
      <BaseSelect.Root
        items={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(nextValue) => onValueChange?.(nextValue as string | null)}
        disabled={disabled}
        name={name}
      >
        <BaseSelect.Trigger
          ref={ref}
          id={fieldProps.id}
          aria-label={props["aria-label"]}
          aria-describedby={fieldProps["aria-describedby"]}
          aria-invalid={fieldProps["aria-invalid"]}
          className={cn(
            "flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-sato-control border border-sato-line bg-sato-base px-2.5 text-sm text-sato-ink shadow-xs outline-none transition-colors",
            "focus-visible:border-sato-focus focus-visible:ring-2 focus-visible:ring-sato-focus/20",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50",
            "aria-invalid:border-sato-danger aria-invalid:ring-2 aria-invalid:ring-sato-danger/20",
            className,
          )}
        >
          <BaseSelect.Value
            className="min-w-0 truncate data-[placeholder]:text-sato-ink-placeholder"
            placeholder={placeholder}
          />
          <BaseSelect.Icon className="flex shrink-0 items-center text-sato-ink-subtle">
            <RiArrowDownSLine className="size-4" />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>

        <BaseSelect.Portal>
          <BaseSelect.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50">
            <BaseSelect.Popup className="max-h-64 min-w-(--anchor-width) overflow-y-auto rounded-sato-card border border-sato-line bg-sato-overlay p-1 shadow-lg outline-none">
              <BaseSelect.List>
                {options.map((option) => (
                  <BaseSelect.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-sato-sm px-2 py-1.5 text-sm text-sato-ink outline-none data-[highlighted]:bg-sato-tint data-[selected]:text-sato-ink-strong data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
                  >
                    <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="flex text-sato-ink-subtle">
                      <RiCheckLine className="size-3.5" />
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    );
  },
);
