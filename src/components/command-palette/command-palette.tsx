import * as React from "react";
import { cva } from "class-variance-authority";
import { Autocomplete as Base } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { RiCornerDownLeftLine, RiSearchLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { optionClassName } from "../../lib/overlay";
import { layerPanelClassName } from "../../lib/layer";
import { Kbd } from "../kbd";
import { Button } from "../button";
import { dialogVariants, type DialogProps } from "../dialog";

export const commandPaletteVariants = cva("flex w-full flex-col overflow-hidden");

export interface CommandPaletteItem {
  id: string;
  label: string;
  group?: string;
  keywords?: readonly string[];
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Shows a key that also runs the command. The application handles the key. */
  shortcut?: string;
  onSelect: () => void;
}
export interface CommandPaletteProps extends Omit<DialogProps, "children" | "initialFocus" | "title"> {
  title?: React.ReactNode;
  items: readonly CommandPaletteItem[];
  searchLabel?: string;
  placeholder?: string;
  emptyMessage?: React.ReactNode;
  /** The most matches to draw at once. Searching still covers every item. */
  limit?: number;
}

interface CommandGroup {
  label: string;
  items: CommandPaletteItem[];
}

export const CommandPalette = React.forwardRef<HTMLDivElement, CommandPaletteProps>(function CommandPalette(
  { items, title = "Command palette", searchLabel = "Search commands", placeholder = "Search commands…",
    emptyMessage = "No commands found.", trigger, description, closeLabel = "Close command palette",
    size = "lg", limit, className, finalFocus, ...props }, ref,
) {
  const searchRef = React.useRef<HTMLInputElement>(null);
  const { contains } = Base.useFilter();
  const groups = React.useMemo(() => {
    const byLabel = new Map<string, CommandGroup>();
    for (const item of items) {
      const label = item.group ?? "";
      const group = byLabel.get(label);
      if (group) group.items.push(item);
      else byLabel.set(label, { label, items: [item] });
    }
    return Array.from(byLabel.values());
  }, [items]);

  return (
    <Dialog.Root {...props}>
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-(--sato-shadow-color)" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-start justify-center overflow-auto px-4 py-[min(14dvh,7rem)]">
          <Dialog.Popup
            ref={ref}
            initialFocus={searchRef}
            finalFocus={finalFocus}
            className={cn(dialogVariants({ size }), commandPaletteVariants(), className)}
          >
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            {description != null && <Dialog.Description className="sr-only">{description}</Dialog.Description>}
            <Base.Root
              items={groups}
              inline
              open
              autoHighlight="always"
              limit={limit}
              itemToStringValue={(item) => item.label}
              filter={(item, query) => contains(item.label, query) || (item.keywords?.some((keyword) => contains(keyword, query)) ?? false)}
            >
              <div className="flex items-center gap-3 px-3">
                <RiSearchLine aria-hidden="true" className="size-5 shrink-0 text-sato-ink-subtle" />
                <Base.Input ref={searchRef} aria-label={searchLabel} placeholder={placeholder} autoComplete="off"
                  className="h-12 min-w-0 flex-1 bg-transparent text-sm text-sato-ink outline-none placeholder:text-sato-ink-placeholder"
                />
                <Dialog.Close render={<Button variant="ghost" size="sm" />} aria-label={closeLabel}>
                  <Kbd>Esc</Kbd>
                </Dialog.Close>
              </div>
              <div className={cn("min-w-0", layerPanelClassName)}>
                <div className="max-h-[min(50dvh,20rem)] min-h-24 overflow-y-auto overscroll-contain p-1">
                  <Base.Empty className="px-3 py-5 text-center text-sato-ink-subtle empty:hidden">{emptyMessage}</Base.Empty>
                  <Base.List>
                    {(group: CommandGroup) => (
                      <Base.Group key={group.label} items={group.items} className="py-1">
                        {group.label && <Base.GroupLabel className="px-2 pb-1 pt-1.5 text-xs font-medium text-sato-ink-subtle">{group.label}</Base.GroupLabel>}
                        <Base.Collection>
                          {(item: CommandPaletteItem) => (
                            <Base.Item
                              key={item.id}
                              value={item}
                              disabled={item.disabled}
                              className={cn(optionClassName, "min-h-9 gap-3 data-[highlighted]:text-sato-ink-strong [&[data-highlighted]_[data-command-enter]]:opacity-100")}
                              render={(itemProps) => <CommandItem itemProps={itemProps} item={item} />}
                            />
                          )}
                        </Base.Collection>
                      </Base.Group>
                    )}
                  </Base.List>
                </div>
                <footer className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sato-line px-3 py-2 text-xs text-sato-ink-subtle">
                  <span className="inline-flex items-center gap-1.5"><Kbd>↑ ↓</Kbd> Navigate</span>
                  <span className="inline-flex items-center gap-1.5"><Kbd>↵</Kbd> Select</span>
                </footer>
              </div>
            </Base.Root>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
});

function CommandItem({ itemProps, item }: {
  itemProps: React.ComponentPropsWithRef<"div">;
  item: CommandPaletteItem;
}) {
  return (
    <Dialog.Close render={<div {...itemProps} />} nativeButton={false} disabled={item.disabled} onClick={item.onSelect}>
      {item.icon && <span aria-hidden="true" className="shrink-0 text-sato-ink-subtle [&_svg]:size-4">{item.icon}</span>}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.shortcut && <Kbd aria-hidden="true">{item.shortcut}</Kbd>}
      <RiCornerDownLeftLine aria-hidden="true" data-command-enter="" className="size-4 shrink-0 text-sato-ink-subtle opacity-0" />
    </Dialog.Close>
  );
}
