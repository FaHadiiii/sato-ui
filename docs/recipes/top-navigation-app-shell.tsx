import type { ReactNode } from "react";

interface TopNavigationAppShellProps {
  brand: ReactNode;
  actions?: ReactNode;
  navigation: ReactNode;
  heading?: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
}

export function TopNavigationAppShell({ brand, actions, navigation, heading, children, aside }: TopNavigationAppShellProps) {
  return (
    <div className="fixed inset-0 flex min-w-0 flex-col gap-2 overflow-hidden bg-sato-canvas p-2 sm:p-3">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-2 py-1 sm:px-3">
        <div className="flex min-w-0 items-center gap-2">{brand}</div>
        {actions != null && <div className="ms-auto flex min-w-0 items-center gap-2">{actions}</div>}
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-sato-card border border-sato-line bg-sato-base">
        <nav aria-label="Workspace navigation" className="shrink-0 overflow-x-auto border-b border-sato-line bg-sato-recessed px-3 py-2 sm:px-5">
          {navigation}
        </nav>
        <main className="min-h-0 flex-1 overflow-y-auto scroll-smooth [scrollbar-gutter:stable]">
          <div className="mx-auto grid max-w-7xl gap-4 p-4 sm:p-6 lg:p-8">
            {heading}
            <div className={aside != null ? "grid min-w-0 items-start gap-5 md:grid-cols-[minmax(0,2.25fr)_minmax(0,1fr)]" : "min-w-0"}>
              <div className="min-w-0">{children}</div>
              {aside != null && <aside className="min-w-0">{aside}</aside>}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
