import * as React from "react";
import { RiFileList3Line, RiLayoutLeftLine, RiLayoutMasonryLine, RiPaletteLine, RiTableLine } from "@remixicon/react";
import { RiAddLine, RiArrowDownSLine, RiFolderOpenLine, RiGlobalLine, RiMenuLine, RiSearchLine, RiSettings3Line } from "@remixicon/react";
import {
  Autocomplete,
  Card,
  Sidebar,
  SidebarGroup,
  SidebarItem,
  SidebarTree,
  Table,
  Banner,
  Breadcrumbs,
  ButtonGroup,
  ClipboardText,
  CodeHighlighted,
  Collapsible,
  CommandPalette,
  DatePicker,
  Dialog,
  DialogClose,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  Empty,
  InlineCopyText,
  Label,
  LayerDialog,
  Link,
  Loader,
  Meter,
  Pagination,
  Popover,
  SkeletonLine,
  Slider,
  TableOfContents,
  TagInput,
  Toast,
  Tooltip,
  TooltipProvider,
  useToastManager,
  Badge,
  Button,
  Checkbox,
  Combobox,
  Field,
  Input,
  InputArea,
  InputGroup,
  PasswordInput,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tabs,
} from "../src";
import { tokenGroups } from "./token-data";

import { componentGroups, componentUrl, sectionUrl, sidebarDoc, type ComponentDoc } from "./component-data";

const DemoFilter = React.createContext<{ section?: string; component?: string }>({});

function useMode() {
  const [mode, setMode] = React.useState<"light" | "dark">(
    () => (document.documentElement.dataset.mode === "light" ? "light" : "dark"),
  );

  React.useEffect(() => {
    document.documentElement.dataset.mode = mode;
  }, [mode]);

  return {
    mode,
    toggle: () => setMode((current) => (current === "dark" ? "light" : "dark")),
  };
}

function Tile({ title, children }: { title: string; children: React.ReactNode }) {
  const { component } = React.useContext(DemoFilter);
  if (component && component !== title) return null;
  return (
    <section className="flex min-h-64 flex-col gap-4 border-r-2 border-b-2 border-dotted border-sato-line p-5">
      <h2 className="text-sm text-sato-ink-subtle">{component ? "Preview" : <Link href={componentUrl(title)} variant="subtle">{title}</Link>}</h2>
      <div className="flex flex-1 items-center justify-center">{children}</div>
    </section>
  );
}

function Category({
  id,
  title,
  description,
  columns = "md:grid-cols-2",
  children,
}: {
  title: string;
  id?: string;
  description?: string;
  columns?: string;
  children: React.ReactNode;
}) {
  const filter = React.useContext(DemoFilter);
  if (filter.section && filter.section !== title) return null;
  return (
    <section id={id} className="space-y-3">
      <div className="space-y-0.5">
        {!filter.section && <h2 className="text-sm font-medium text-sato-ink-strong"><Link href={sectionUrl(title)} variant="subtle">{title}</Link></h2>}
        {!filter.section && description && <p className="text-sm text-sato-ink-subtle">{description}</p>}
      </div>
      <div className="overflow-hidden rounded-sato-card border-t-2 border-l-2 border-dotted border-sato-line bg-sato-canvas">
        <div className={`grid grid-cols-1 ${filter.component ? "" : columns}`}>{children}</div>
      </div>
    </section>
  );
}

function ToastDemo() {
  const manager = useToastManager();
  return (
    <Button variant="secondary" onClick={() => manager.add({ title: "Settings saved", type: "success" })}>
      Show notification
    </Button>
  );
}

function ButtonGroupDemo() {
  const [result, setResult] = React.useState("");

  return (
    <div className="grid justify-items-center gap-3">
      <ButtonGroup aria-label="Publish project">
        <Button onClick={() => setResult("Project published.")}>Publish</Button>
        <DropdownMenu
          align="end"
          trigger={<Button size="icon" aria-label="More publishing options"><RiArrowDownSLine aria-hidden="true" /></Button>}
        >
          <DropdownMenuItem onClick={() => setResult("Draft saved.")}>Save as draft</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setResult("Preview opened.")}>Preview</DropdownMenuItem>
        </DropdownMenu>
      </ButtonGroup>
      {result && <p className="text-sm text-sato-ink-subtle" role="status">{result}</p>}
    </div>
  );
}

function ComponentsPage() {
  const [page, setPage] = React.useState(3);
  const [lastCommand, setLastCommand] = React.useState("");
  const [bookmarked, setBookmarked] = React.useState(false);
  return (
    <div className="space-y-10">
      <Category title="Actions" description="Buttons and action triggers." columns="md:grid-cols-2 xl:grid-cols-3">
        <Tile title="Button">
          <div className="flex flex-col items-center gap-2.5">
            <Button variant="secondary">
              <RiAddLine />
              Create worker
            </Button>
            <Button>
              <RiAddLine />
              Create worker
            </Button>
            <Button variant="secondary" loading>
              Create worker
            </Button>
          </div>
        </Tile>

        <Tile title="Icon Button">
          <div className="flex items-center gap-2">
            <Button size="icon" aria-label="Add">
              <RiAddLine />
            </Button>
            <Button size="icon" variant="secondary" aria-label="Add secondary">
              <RiAddLine />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Add ghost">
              <RiAddLine />
            </Button>
            <Button size="icon" variant="danger" aria-label="Delete">
              <RiAddLine />
            </Button>
          </div>
        </Tile>
        <Tile title="Button Group">
          <ButtonGroupDemo />
        </Tile>
      </Category>

      <Category
        title="Inputs"
        description="Text fields, selection controls, and toggles."
        columns="md:grid-cols-2 xl:grid-cols-3"
      >
        <Tile title="Field">
          <Field className="w-56" label="Project name" description="Shown to your team." error="Enter a name.">
            <Input name="project" />
          </Field>
        </Tile>
        <Tile title="Input">
          <div className="grid w-64 gap-2.5">
            <Field label="Project name" description="Used in URLs.">
              <Input placeholder="sato-ui" />
            </Field>
            <Input aria-invalid defaultValue="Invalid!" />
          </div>
        </Tile>

        <Tile title="Input Area">
          <div className="w-64">
            <InputArea placeholder="Write a note..." />
          </div>
        </Tile>

        <Tile title="Input Group">
          <div className="grid w-64 gap-2.5">
            <InputGroup leading={<RiSearchLine />} placeholder="Search components..." />
            <InputGroup leading={<RiGlobalLine />} placeholder="workspace" trailing=".sato.dev" />
          </div>
        </Tile>

        <Tile title="Password Input">
          <div className="w-64">
            <Field label="Password" description="At least 8 characters.">
              <PasswordInput placeholder="Enter password" />
            </Field>
          </div>
        </Tile>

        <Tile title="Checkbox">
          <div className="flex flex-col gap-2.5">
            <Checkbox label="Enable auto-scroll" defaultChecked />
            <Checkbox label="Start at boot" />
            <Checkbox label="Mixed state" indeterminate />
            <Checkbox label="Disabled" disabled />
          </div>
        </Tile>

        <Tile title="Radio">
          <RadioGroup defaultValue="auto" aria-label="Theme">
            <Radio value="auto" label="Auto" />
            <Radio value="light" label="Light" />
            <Radio value="dark" label="Dark" />
          </RadioGroup>
        </Tile>

        <Tile title="Select">
          <div className="w-56">
            <Field label="Region">
              <Select
                placeholder="Select region"
                defaultValue="auto"
                options={[
                  { value: "auto", label: "Auto" },
                  { value: "us-east", label: "US East" },
                  { value: "eu-west", label: "EU West" },
                  { value: "ap-south", label: "AP South" },
                ]}
              />
            </Field>
          </div>
        </Tile>

        <Tile title="Combobox">
          <div className="w-56">
            <Field label="Framework">
              <Combobox
                placeholder="Search frameworks..."
                options={[
                  { value: "react", label: "React" },
                  { value: "vue", label: "Vue" },
                  { value: "svelte", label: "Svelte" },
                  { value: "solid", label: "Solid" },
                  { value: "angular", label: "Angular" },
                ]}
              />
            </Field>
          </div>
        </Tile>

        <Tile title="Switch">
          <div className="flex items-center gap-2.5 text-sm text-sato-ink">
            <Switch defaultChecked aria-label="Notifications" />
            <span>Notifications</span>
          </div>
        </Tile>
        <Tile title="Autocomplete">
          <Field className="w-56" label="City">
            <Autocomplete placeholder="Type a city" options={[
              { value: "kl", label: "Kuala Lumpur" },
              { value: "penang", label: "George Town" },
              { value: "jb", label: "Johor Bahru" },
            ]} />
          </Field>
        </Tile>
        <Tile title="Date Picker">
          <DatePicker mode="range" aria-label="Travel dates" />
        </Tile>
        <Tile title="Slider">
          <Slider className="max-w-80" label="Gain" defaultValue={45} showValue />
        </Tile>
        <Tile title="Tag Input">
          <Field className="w-56" label="Tags" description="Press Enter to add a tag.">
            <TagInput defaultValue={["react", "design"]} placeholder="Add a tag" />
          </Field>
        </Tile>
        <Tile title="Label">
          <div className="grid w-56 gap-1.5">
            <Label htmlFor="playground-project">Project name</Label>
            <Input id="playground-project" placeholder="Sato UI" />
          </div>
        </Tile>
      </Category>

      <Category title="Navigation & display" description="Tabs and status labels.">
        <Tile title="Tabs">
          <div className="flex flex-col items-center gap-6">
            <Tabs
              aria-label="Segmented tabs"
              defaultValue="python"
              tabs={[
                { value: "curl", label: "cURL" },
                { value: "typescript", label: "TypeScript" },
                { value: "python", label: "Python" },
              ]}
            />
            <Tabs
              aria-label="Underline tabs"
              variant="underline"
              defaultValue="overview"
              tabs={[
                { value: "overview", label: "Overview" },
                { value: "settings", label: "Settings" },
                { value: "activity", label: "Activity" },
              ]}
            />
          </div>
        </Tile>

        <Tile title="Badge">
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant="primary">Primary</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="error">Error</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant="info">Info</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="beta">Beta</Badge>
            </div>
          </div>
        </Tile>
      </Category>

      <Category title="Overlays" columns="md:grid-cols-2 xl:grid-cols-3">
        <Tile title="Dialog">
          <Dialog title="Publish project" description="Make the current version available to your team."
            trigger={<Button variant="secondary">Publish project</Button>}>
            <DialogClose render={<Button />}>Publish</DialogClose>
          </Dialog>
        </Tile>
        <Tile title="Layer Dialog">
          <LayerDialog title="Project settings" trigger={<Button variant="secondary">Open settings</Button>}>
            <Field label="Display name"><Input defaultValue="Sato UI" /></Field>
          </LayerDialog>
        </Tile>
        <Tile title="Popover">
          <Popover title="Share access" trigger={<Button variant="secondary">Share</Button>}>
            <p className="text-sm text-sato-ink-subtle">Anyone on your team can open this project.</p>
          </Popover>
        </Tile>
        <Tile title="Tooltip">
          <TooltipProvider delay={0}>
            <Tooltip trigger={<Button variant="secondary" size="icon" aria-label="Add project"><RiAddLine /></Button>}>
              Create a new project
            </Tooltip>
          </TooltipProvider>
        </Tile>
        <Tile title="Dropdown Menu">
          <DropdownMenu trigger={<Button variant="secondary">Actions</Button>}>
            <DropdownMenuCheckboxItem checked={bookmarked} onCheckedChange={setBookmarked}>Bookmark</DropdownMenuCheckboxItem>
            <DropdownMenuItem disabled>Archive</DropdownMenuItem>
          </DropdownMenu>
        </Tile>
        <Tile title="Command Palette">
          <div className="grid justify-items-center gap-2">
            <CommandPalette className="max-w-2xl" trigger={<Button variant="secondary">Find a command</Button>} items={[
              { id: "open-project", label: "Open project", group: "Projects", icon: <RiFolderOpenLine />, onSelect: () => setLastCommand("Open project") },
              { id: "create", label: "Create project", group: "Projects", icon: <RiAddLine />, keywords: ["new"], onSelect: () => setLastCommand("Create project") },
              { id: "open", label: "Open settings", group: "Preferences", icon: <RiSettings3Line />, onSelect: () => setLastCommand("Open settings") },
            ]} />
            {lastCommand && <p className="text-sm text-sato-ink-subtle" role="status">Selected {lastCommand}</p>}
          </div>
        </Tile>
      </Category>

      <Category title="Feedback" columns="md:grid-cols-2 xl:grid-cols-3">
        <Tile title="Banner">
          <div className="grid w-full max-w-72 gap-2">
            <Banner>Project visibility is set to private.</Banner>
            <Banner tone="info">An update is available.</Banner>
            <Banner tone="success">Settings saved.</Banner>
            <Banner tone="warning">Your session is about to expire.</Banner>
            <Banner tone="danger">Could not save changes.</Banner>
          </div>
        </Tile>
        <Tile title="Toast">
          <Toast><ToastDemo /></Toast>
        </Tile>
        <Tile title="Loader">
          <Loader label="Loading projects" />
        </Tile>
        <Tile title="Meter">
          <Meter className="max-w-56" value={65} label="Storage used" />
        </Tile>
        <Tile title="Skeleton Line">
          <div className="grid w-56 gap-2">
            <SkeletonLine size="lg" className="w-2/3" />
            <SkeletonLine />
            <SkeletonLine className="w-4/5" />
          </div>
        </Tile>
        <Tile title="Empty">
          <Empty heading="No projects" description="Projects you create appear here." />
        </Tile>
      </Category>

      <Category title="Navigation" columns="md:grid-cols-2 xl:grid-cols-3">
        <Tile title="Breadcrumbs">
          <Breadcrumbs items={[{ label: "Components", href: "#/playground" }, { label: "Navigation", href: sectionUrl("Navigation") }, { label: "Breadcrumbs" }]} />
        </Tile>
        <Tile title="Pagination">
          <Pagination page={page} pageCount={12} onPageChange={setPage} />
        </Tile>
        <Tile title="Table of Contents">
          <TableOfContents activeId="playground-code" items={[
            { id: "navigation", label: "Navigation" },
            { id: "data-display", label: "Data display", children: [{ id: "playground-code", label: "Code Highlighted" }] },
          ]} />
        </Tile>
        <Tile title="Collapsible">
          <Collapsible id="navigation" trigger="Project details" className="max-w-56">
            <p className="text-sm text-sato-ink-subtle">Your team can view this project.</p>
          </Collapsible>
        </Tile>
        <Tile title="Link">
          <Link href={sectionUrl("Data display")}>Browse data components</Link>
        </Tile>
      </Category>

      <Category id="data-display" title="Data display" columns="md:grid-cols-2 xl:grid-cols-3">
        <Tile title="Table">
          <Table density="compact" striped>
            <caption>Projects</caption>
            <thead><tr><th scope="col">Project</th><th scope="col">Status</th></tr></thead>
            <tbody>
              <tr><td>Studio</td><td><Badge variant="success">Active</Badge></td></tr>
              <tr><td>Archive</td><td><Badge variant="secondary">Draft</Badge></td></tr>
            </tbody>
          </Table>
        </Tile>
        <Tile title="Card">
          <div className="grid w-full max-w-lg gap-3">
            <Card heading="Projects" description="Studio workspace">
              <strong>3 active projects</strong>
            </Card>
            <div className="grid gap-2 sm:grid-cols-3">
              <Card variant="outline">Outline</Card>
              <Card variant="elevated">Elevated</Card>
              <Card variant="recessed">Recessed</Card>
            </div>
          </div>
        </Tile>
        <Tile title="Code Highlighted">
          <CodeHighlighted id="playground-code" language="typescript" code={'const project = "Sato UI";\nexport { project };'} showLineNumbers copyable />
        </Tile>
        <Tile title="Clipboard Text">
          <ClipboardText text="project_0187" inputLabel="Project ID" />
        </Tile>
        <Tile title="Inline Copy Text">
          <InlineCopyText>node-42</InlineCopyText>
        </Tile>
      </Category>
    </div>
  );
}

function ColorsPage() {
  return (
    <div className="space-y-10">
      <p className="max-w-2xl text-sm text-sato-ink-subtle">
        Sato colors are semantic: use roles, not raw values. Every token adapts to light and dark
        through <code className="font-mono text-xs text-sato-ink">data-mode</code>, and the default
        accent is neutral grey. Override{" "}
        <code className="font-mono text-xs text-sato-ink">--sato-accent</code> to theme.
      </p>

      {tokenGroups.map((group) => (
        <section key={group.title} className="space-y-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-medium text-sato-ink-strong">{group.title}</h2>
            <p className="text-sm text-sato-ink-subtle">{group.description}</p>
          </div>

          <div className="overflow-hidden rounded-sato-card border border-sato-hairline bg-sato-base">
            <div className="divide-y divide-sato-hairline">
              {group.tokens.map((token) => (
                <div key={token.cssVar} className="flex items-center gap-3 px-4 py-2.5">
                  <span
                    aria-hidden="true"
                    className="size-7 shrink-0 rounded-sato-sm border border-sato-line"
                    style={{ backgroundColor: `var(${token.cssVar})` }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs text-sato-ink">{token.cssVar}</div>
                    <div className="text-xs text-sato-ink-subtle">{token.usage}</div>
                  </div>
                  <code className="hidden shrink-0 font-mono text-xs text-sato-ink-subtle sm:block">
                    {token.utility}
                  </code>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

const topNavigation = [
  { name: "Playground", Icon: RiFileList3Line },
  { name: "Colors", Icon: RiPaletteLine },
  { name: "Sidebar", Icon: RiLayoutLeftLine },
  { name: "Table", Icon: RiTableLine, href: componentUrl("Table") },
  { name: "Card", Icon: RiLayoutMasonryLine, href: componentUrl("Card") },
];

function PlaygroundNavigation({ route, onNavigate, className, desktop }: {
  route: string;
  onNavigate?: () => void;
  className?: string;
  desktop?: boolean;
}) {
  return (
    <Sidebar aria-label="Playground navigation"
      collapsible={desktop}
      peekable={desktop}
      containerClassName={desktop ? className : undefined}
      className={desktop ? undefined : className}
      header={
        <Link href="#/playground" variant="subtle" className="flex items-center gap-2 font-semibold text-sato-ink-strong group-data-[state=collapsed]/sidebar:justify-center" onClick={onNavigate}>
          <img src={new URL("../public/sato.svg", import.meta.url).href} alt="" width={24} height={24}
            className="size-6 shrink-0" />
          <span className="group-data-[state=collapsed]/sidebar:sr-only">Sato UI</span>
        </Link>
      }>
      <SidebarGroup>
        {topNavigation.map(({ name, Icon, href = "#/" + name.toLowerCase() }) => {
          return <SidebarItem key={name} icon={<Icon />} href={href} active={route === href} onClick={onNavigate}>{name}</SidebarItem>;
        })}
      </SidebarGroup>
      <SidebarGroup label={<span className="group-data-[state=collapsed]/sidebar:sr-only">Components</span>}>
        {componentGroups.map((group) => (
          <SidebarGroup key={group.name} label={group.name} collapsible>
            <SidebarTree>
              <li><SidebarItem href={sectionUrl(group.name)} active={route === sectionUrl(group.name)} onClick={onNavigate}>Overview</SidebarItem></li>
              {group.components.filter(({ name }) => !topNavigation.some(({ href }) => href === componentUrl(name))).map(({ name }) => (
                <li key={name}><SidebarItem href={componentUrl(name)} active={route === componentUrl(name)} onClick={onNavigate}>{name}</SidebarItem></li>
              ))}
            </SidebarTree>
          </SidebarGroup>
        ))}
      </SidebarGroup>
    </Sidebar>
  );
}

function ReferencePage({ component, section }: { component: ComponentDoc; section?: string }) {
  const example = component.example.startsWith("import ")
    ? component.example
    : 'import { ' + component.exports + ' } from "@sato/ui";\n\n' + component.example;
  return (
    <div className="grid gap-7">
      {section ? (
        <div className="grid gap-2">
          <DemoFilter.Provider value={{ section, component: component.name }}><ComponentsPage /></DemoFilter.Provider>
          {component.name === "Table" && <p className="text-sm text-sato-ink-subtle">The preview uses static rows. The usage example connects the same table styling to a TanStack v8 instance.</p>}
        </div>
      ) : (
        <p className="text-sm text-sato-ink-subtle">The navigation beside this page uses Sidebar. On a narrow screen, open it from the page header.</p>
      )}
      <section aria-labelledby="usage-heading" className="grid min-w-0 gap-2">
        <h2 id="usage-heading" className="font-medium text-sato-ink-strong">Usage</h2>
        <CodeHighlighted code={example} language="typescript" copyable />
      </section>
      <section aria-labelledby="parameters-heading" className="grid min-w-0 gap-2">
        <h2 id="parameters-heading" className="font-medium text-sato-ink-strong">Parameters</h2>
        <Table aria-labelledby="parameters-heading" density="compact">
          <thead><tr><th scope="col">Prop</th><th scope="col">Usage</th></tr></thead>
          <tbody>{component.props.map(([name, usage]) => (
            <tr key={name}>
              <th scope="row"><code className="text-xs">{name}</code></th>
              <td>{usage}</td>
            </tr>
          ))}</tbody>
        </Table>
      </section>
    </div>
  );
}

function getRoute() {
  const hash = window.location.hash;
  if (hash === "#colors") return "#/colors";
  return hash.startsWith("#/") ? hash : "#/playground";
}

export function App() {
  const { mode, toggle } = useMode();
  const [route, setRoute] = React.useState(getRoute);
  const [navigationOpen, setNavigationOpen] = React.useState(false);

  React.useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash === "" || hash === "#colors" || hash === "#components" || hash.startsWith("#/")) setRoute(getRoute());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  React.useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  const group = componentGroups.find((item) =>
    route === sectionUrl(item.name) || item.components.some(({ name }) => route === componentUrl(name)));
  const component = route === "#/sidebar" ? sidebarDoc : group?.components.find(({ name }) => route === componentUrl(name));
  const colors = route === "#/colors";
  const playground = route === "#/playground";
  const title = component?.name ?? group?.name ?? (colors ? "Colors" : playground ? "Playground" : "Page not found");
  const description = component?.description ?? group?.description;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[auto_minmax(0,1fr)]">
      <PlaygroundNavigation route={route} desktop className="hidden md:sticky md:top-0 md:z-40 md:block md:h-dvh" />
      <main className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 sm:px-6 md:py-8">
        <header className="mb-7 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2">
            <div className="md:hidden">
              <Dialog
                title="Navigation"
                open={navigationOpen}
                onOpenChange={setNavigationOpen}
                trigger={<Button variant="secondary" size="icon" aria-label="Open navigation"><RiMenuLine /></Button>}
              >
                <PlaygroundNavigation route={route} onNavigate={() => setNavigationOpen(false)} className="max-h-[65dvh] border-e-0" />
              </Dialog>
            </div>
            <div className="grid gap-1">
              <h1 className="text-xl font-semibold tracking-tight text-sato-ink-strong">{title}</h1>
              {description && <p className="max-w-2xl text-sm text-sato-ink-subtle">{description}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 pt-1">
            <Switch size="sm" aria-label="Dark mode" checked={mode === "dark"} onCheckedChange={() => toggle()} />
            <span className="text-sm text-sato-ink-subtle">Dark</span>
          </div>
        </header>
        {component ? <ReferencePage key={route} component={component} section={group?.name} />
          : colors ? <ColorsPage />
          : group ? (
            <div className="grid gap-7">
              <DemoFilter.Provider value={{ section: group.name }}><ComponentsPage /></DemoFilter.Provider>
              <section aria-labelledby="section-reference" className="grid gap-2">
                <h2 id="section-reference" className="font-medium text-sato-ink-strong">Component reference</h2>
                <ul className="divide-y divide-sato-line rounded-sato-card border border-sato-line bg-sato-base">
                  {group.components.map((entry) => (
                    <li key={entry.name} className="grid gap-1 px-4 py-3">
                      <Link href={componentUrl(entry.name)}>{entry.name}</Link>
                      <p className="text-sm text-sato-ink-subtle">{entry.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )
          : playground ? <ComponentsPage />
          : <Link href="#/playground">Back to Playground</Link>}
      </main>
    </div>
  );
}
