import { useState, type ReactNode, type Ref } from "react";
import { RiMenuLine } from "@remixicon/react";
import { Button, Sheet } from "sato-ui";

interface AppShellProps {
  renderNavigation: (options: {
    desktop: boolean;
    className: string;
    onNavigate?: () => void;
  }) => ReactNode;
  brand: ReactNode;
  toolbar: ReactNode;
  headerEnd?: ReactNode;
  mainRef?: Ref<HTMLElement>;
  children: ReactNode;
}

export function AppShell({ renderNavigation, brand, toolbar, headerEnd, mainRef, children }: AppShellProps) {
  const [navigationOpen, setNavigationOpen] = useState(false);

  return (
    <div className="fixed inset-0 grid overflow-clip md:grid-cols-[auto_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:gap-2 md:py-2 md:pe-2">
      {renderNavigation({ desktop: true, className: "hidden md:z-40 md:block" })}
      <div className="flex min-h-0 min-w-0 flex-col bg-sato-base md:rounded-sato-card md:border md:border-sato-hairline">
        <header className="relative z-10 shrink-0 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-5 after:bg-gradient-to-b after:from-sato-base after:to-transparent after:content-['']">
          <div className="overflow-hidden [scrollbar-gutter:stable]">
            <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 pt-5 pb-3 sm:px-6">
              <div className="flex shrink-0 md:hidden">{brand}</div>
              <div className="ms-auto min-w-0 w-40 md:ms-0 md:w-72">{toolbar}</div>
              <div className="md:hidden">
                <Sheet
                  title="Navigation"
                  open={navigationOpen}
                  onOpenChange={setNavigationOpen}
                  trigger={
                    <Button variant="secondary" size="icon" aria-label="Open navigation" className="border border-sato-line ring-0">
                      <RiMenuLine aria-hidden="true" />
                    </Button>
                  }
                >
                  {renderNavigation({
                    desktop: false,
                    className: "max-h-none bg-transparent",
                    onNavigate: () => setNavigationOpen(false),
                  })}
                </Sheet>
              </div>
              <div className="ms-auto hidden whitespace-nowrap text-sm text-sato-ink-subtle md:block">{headerEnd}</div>
            </div>
          </div>
        </header>
        <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto rounded-b-sato-card [scrollbar-gutter:stable]">
          <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 sm:px-6 md:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
