import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "../../lib/cn";

export type TabsVariant = "segmented" | "underline";
export type TabsSize = "sm" | "md";

export interface TabsItem {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export interface TabsProps {
  tabs: TabsItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  activateOnFocus?: boolean;
  className?: string;
  listClassName?: string;
  indicatorClassName?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export function Tabs({
  tabs,
  value,
  defaultValue,
  onValueChange,
  variant = "segmented",
  size = "md",
  activateOnFocus,
  className,
  listClassName,
  indicatorClassName,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: TabsProps) {
  if (tabs.length === 0) return null;

  const fallbackValue = tabs.find((tab) => !tab.disabled)?.value ?? tabs[0]?.value;
  const isControlled = value !== undefined;
  const isSegmented = variant === "segmented";
  const isSmall = size === "sm";

  return (
    <TabsPrimitive.Root
      value={isControlled ? value : undefined}
      defaultValue={isControlled ? undefined : (defaultValue ?? fallbackValue)}
      onValueChange={(nextValue) => onValueChange?.(String(nextValue))}
      className={cn(
        "relative isolate inline-flex",
        isSegmented && (isSmall ? "h-7" : "h-9"),
        className,
      )}
    >
      <TabsPrimitive.List
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        activateOnFocus={activateOnFocus}
        className={cn(
          "relative z-10 flex h-full items-center",
          isSegmented ? "rounded-sato-card bg-sato-tint" : "gap-4 border-b border-sato-line",
          listClassName,
        )}
      >
        {tabs.map((tab) => (
          <TabsPrimitive.Tab
            key={tab.value}
            value={tab.value}
            disabled={tab.disabled}
            className={cn(
              "relative z-10 inline-flex cursor-pointer select-none items-center justify-center whitespace-nowrap font-medium outline-none transition-colors",
              isSegmented ? "rounded-sato-card" : "rounded-[5px]",
              "focus-visible:ring-2 focus-visible:ring-sato-focus focus-visible:ring-offset-2 focus-visible:ring-offset-sato-canvas",
              "data-disabled:cursor-not-allowed data-disabled:opacity-50",
              "text-sato-ink-subtle hover:text-sato-ink aria-selected:text-sato-ink-strong",
              isSmall ? "text-xs" : "text-sm",
              isSegmented
                ? isSmall
                  ? "h-7 px-2.5"
                  : "h-9 px-4"
                : isSmall
                  ? "px-1 pb-2 pt-1"
                  : "px-2 pb-2.5 pt-1.5",
              tab.className,
            )}
          >
            {tab.label}
          </TabsPrimitive.Tab>
        ))}

        <TabsPrimitive.Indicator
          className={cn(
            "absolute left-0 w-(--active-tab-width) translate-x-(--active-tab-left) transition-all duration-200 ease-out",
            isSegmented
              ? [
                  "top-(--active-tab-top) h-(--active-tab-height) rounded-sato-card border border-sato-line bg-linear-to-b",
                  "from-(--sato-raised-top) to-(--sato-raised-bottom)",
                  "shadow-sato-card",
                ]
              : "bottom-0 h-0.5 rounded-full bg-sato-focus",
            indicatorClassName,
          )}
        />
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}
