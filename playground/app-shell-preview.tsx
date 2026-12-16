import { useState } from "react";
import { RiFileList3Line, RiFolderOpenLine, RiSearchLine } from "@remixicon/react";
import { InputGroupTrigger, Kbd, KbdGroup, Link, Sidebar, SidebarGroup, SidebarItem, SidebarTree } from "../src";
import { AppShell } from "../docs/recipes/app-shell";
import { TopNavigationAppShell } from "../docs/recipes/top-navigation-app-shell";
import { BlockPreviewFrame } from "./block-preview-frame";
import { BlockSource } from "./block-source";
import appShellSource from "../docs/recipes/app-shell.tsx?raw";
import topNavigationSource from "../docs/recipes/top-navigation-app-shell.tsx?raw";

const logo = new URL("../public/sato.svg", import.meta.url).href;

const appShellTypes = {
  sidebar: {
    label: "Sidebar layout",
    description: "An inset desktop sidebar and a mobile navigation sheet.",
    preview: "app-shell",
    source: appShellSource,
  },
  "top-navigation": {
    label: "Top navigation",
    description: "Horizontal navigation with a responsive supporting column.",
    preview: "top-navigation-app-shell",
    source: topNavigationSource,
  },
};

export const appShellRoute = "#/blocks/app-shell";
export const appShellPages = Object.entries(appShellTypes).map(([type, shell]) => ({
  ...shell,
  href: appShellRoute + "/" + type,
}));

export function AppShellBlock({ shell }: { shell: (typeof appShellTypes)[keyof typeof appShellTypes] }) {
  return (
    <div className="grid min-w-0 gap-6">
      <BlockPreviewFrame preview={shell.preview} title="App Shell" />
      <BlockSource files={[{ name: `${shell.preview}.tsx`, source: shell.source }]}>
        <p className="text-sm text-sato-ink-subtle">Copy the shell and supply your own navigation, brand, and content.</p>
      </BlockSource>
    </div>
  );
}

export function AppShellShowcase() {
  return (
    <AppShell
      renderNavigation={({ desktop, className, onNavigate }) => (
        <Sidebar
          aria-label="Showcase navigation"
          variant={desktop ? "inset" : undefined}
          collapsible={desktop}
          peekable={desktop}
          containerClassName={desktop ? className : undefined}
          className={desktop ? "rounded-none bg-sato-canvas data-[state=peeking]:bg-sato-base" : className}
          header={
            <Link href="#overview" variant="subtle" onClick={onNavigate}
              className="flex items-center gap-2 pt-2 font-semibold text-sato-ink-strong group-data-[state=collapsed]/sidebar:justify-center">
              <img src={logo} alt="" width={20} height={20} className="size-5 shrink-0" />
              <span className="group-data-[state=collapsed]/sidebar:sr-only">Sato UI</span>
            </Link>
          }
        >
          <SidebarGroup>
            <SidebarItem href="#overview" icon={<RiFileList3Line />} onClick={onNavigate} active>Overview</SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Workspace" icon={<RiFolderOpenLine />} collapsible>
            <SidebarTree>
              <li><SidebarItem href="#projects" onClick={onNavigate}>Projects</SidebarItem></li>
              <li><SidebarItem href="#activity" onClick={onNavigate}>Activity</SidebarItem></li>
            </SidebarTree>
          </SidebarGroup>
        </Sidebar>
      )}
      brand={<Link href="#overview" variant="subtle"><img src={logo} alt="Sato UI" width={20} height={20} className="size-5" /></Link>}
      toolbar={
        <InputGroupTrigger disabled leading={<RiSearchLine aria-hidden="true" />}
          trailing={<KbdGroup aria-hidden="true"><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>}>
          Search…
        </InputGroupTrigger>
      }
      headerEnd={<span className="font-medium text-sato-ink">App Shell</span>}
    >
      <div className="grid min-h-[calc(100dvh-10rem)] grid-rows-[auto_auto_minmax(auto,1fr)_minmax(10rem,0.65fr)] gap-4">
        <div id="overview" className="grid gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-sato-ink-strong">Overview</h1>
          <p className="text-sm text-sato-ink-subtle">A snapshot of your workspace.</p>
        </div>
        <div aria-hidden="true" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="min-h-24 rounded-sato-card border border-sato-line bg-sato-base" />
          ))}
        </div>
        <div id="projects" aria-hidden="true" className="grid min-h-48 gap-3 sm:grid-cols-[2fr_1fr]">
          <div className="min-h-36 rounded-sato-card border border-sato-line bg-sato-base" />
          <div className="min-h-36 rounded-sato-card border border-sato-line bg-sato-base" />
        </div>
        <div id="activity" aria-hidden="true" className="rounded-sato-card border border-sato-line bg-sato-base" />
      </div>
    </AppShell>
  );
}


export function TopNavigationAppShellShowcase() {
  const [section, setSection] = useState("overview");
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "details", label: "Details" },
    { id: "updates", label: "Updates" },
  ];

  return (
    <TopNavigationAppShell
      brand={
        <Link href="#overview" variant="subtle" onClick={() => setSection("overview")} className="flex items-center gap-2 font-semibold">
          <img src={logo} alt="" width={20} height={20} className="size-5 shrink-0" />
          Sato UI
        </Link>
      }
      actions={<span className="text-sm font-medium text-sato-ink-subtle">App Shell</span>}
      navigation={
        <ul className="flex w-max items-center gap-1">
          {sections.map(({ id, label }) => (
            <li key={id}>
              <Link href={`#${id}`} variant="subtle" aria-current={section === id ? "location" : undefined}
                onClick={() => setSection(id)}
                className="relative block rounded-sato-control px-3 py-1.5 text-sato-ink-subtle after:pointer-events-none after:absolute after:inset-x-3 after:-bottom-2 after:h-0.5 after:rounded-full after:bg-current after:opacity-0 aria-[current=location]:font-medium aria-[current=location]:text-sato-ink-strong aria-[current=location]:after:opacity-100">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      }
      heading={<h1 id="overview" className="scroll-mt-4 text-xl font-semibold tracking-tight text-sato-ink-strong">Overview</h1>}
      aside={
        <div id="updates" className="grid scroll-mt-4 gap-4">
          <div aria-hidden="true" className="min-h-32 rounded-sato-card border border-sato-line bg-sato-recessed" />
          <div aria-hidden="true" className="min-h-44 rounded-sato-card border border-sato-line bg-sato-recessed" />
        </div>
      }
    >
      <div className="grid gap-4">
        <div aria-hidden="true" className="min-h-[42dvh] rounded-sato-card border border-sato-line bg-sato-recessed" />
        <div id="details" className="grid scroll-mt-4 gap-3">
          <h2 className="text-sm font-semibold text-sato-ink-strong">Details</h2>
          <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2">
            <div className="min-h-32 rounded-sato-card border border-sato-line bg-sato-recessed" />
            <div className="min-h-32 rounded-sato-card border border-sato-line bg-sato-recessed" />
          </div>
        </div>
      </div>
    </TopNavigationAppShell>
  );
}
