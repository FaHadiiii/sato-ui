import { RiBookOpenLine, RiCodeSSlashLine, RiLayoutGridLine, RiPaletteLine } from "@remixicon/react";
import { Link, Navbar, NavbarItem, NavbarLink, NavbarMenu } from "sato-ui";

export function NavbarExample({ logoSrc }: { logoSrc?: string }) {
  return (
    <Navbar
      aria-label="Example site navigation"
      brand={
        <Link href="#/playground" variant="subtle" className="flex items-center gap-2 font-semibold text-sato-ink-strong">
          {logoSrc && <img src={logoSrc} alt="" width={20} height={20} className="size-5 shrink-0" />}
          Sato UI
        </Link>
      }
    >
      <NavbarMenu label="Products" className="w-[min(32rem,calc(100vw-2rem))]">
        <div className="grid gap-1 rounded-sato-control bg-sato-recessed p-1 sm:grid-cols-2">
          <NavbarLink href="#/sections/actions" icon={<RiLayoutGridLine />} description="Build interfaces with reusable primitives.">Components</NavbarLink>
          <NavbarLink href="#/colors" icon={<RiPaletteLine />} description="Choose semantic colors in both modes.">Design tokens</NavbarLink>
          <NavbarLink href="#/blocks/app-shell/sidebar" icon={<RiCodeSSlashLine />} description="Start with a copyable application layout.">Blocks</NavbarLink>
          <NavbarLink href="#/playground" icon={<RiBookOpenLine />} description="Try components together in context.">Playground</NavbarLink>
        </div>
      </NavbarMenu>
      <NavbarMenu label="Docs" className="w-[min(30rem,calc(100vw-2rem))]">
        <div className="grid gap-2 sm:grid-cols-[1fr_1.2fr]">
          <div className="grid content-start">
            <p className="px-3 pt-2 text-xs font-medium text-sato-ink-subtle">Reference</p>
            <NavbarLink href="#/sections/navigation">Navigation</NavbarLink>
            <NavbarLink href="#/sections/data-display">Data display</NavbarLink>
          </div>
          <div className="rounded-sato-control bg-sato-recessed p-1">
            <NavbarLink href="#/colors" description="Find the right token for a surface, border, or text.">Color guide</NavbarLink>
            <NavbarLink href="#/blocks/auth/centered" description="Compose a sign-in or registration form.">Auth examples</NavbarLink>
          </div>
        </div>
      </NavbarMenu>
      <NavbarMenu label="Resources" className="w-[min(32rem,calc(100vw-2rem))]">
        <div className="grid gap-2 sm:grid-cols-[1fr_1.2fr]">
          <div className="grid content-start">
            <NavbarLink href="#/playground" description="Browse live examples.">Explore the playground</NavbarLink>
            <NavbarLink href="#/sections/navigation" description="See links, tabs, and sidebars.">Navigation patterns</NavbarLink>
          </div>
          <NavbarLink href="#/blocks/app-shell/top-navigation" icon={<RiLayoutGridLine />}
            className="min-h-24 bg-sato-recessed" description="A layout with horizontal navigation and a supporting column.">
            Featured App Shell
          </NavbarLink>
        </div>
      </NavbarMenu>
      <NavbarItem><NavbarLink href="#/colors">Colors</NavbarLink></NavbarItem>
    </Navbar>
  );
}
