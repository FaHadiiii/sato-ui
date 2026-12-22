import * as React from "react";
import { RiFileList3Line, RiPaletteLine } from "@remixicon/react";
import { RiAddLine, RiArrowDownSLine, RiFolderOpenLine, RiGithubFill, RiGlobalLine, RiLayoutGridLine, RiSearchLine, RiSettings3Line } from "@remixicon/react";
import {
  Autocomplete,
  Avatar,
  Card,
  Chart,
  cardVariants,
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
  LayerDialogClose,
  Link,
  Loader,
  Meter,
  Pagination,
  Popover,
  SkeletonLine,
  Sheet,
  SheetClose,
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
  FilePicker,
  Input,
  InputArea,
  InputGroup,
  InputGroupTrigger,
  Kbd,
  KbdGroup,
  PasswordInput,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tabs,
  WysiwygContent,
  Wysiwyg,
  WysiwygToolbar,
  WysiwygToolbarButton,
} from "../src";
import { homepage, repository, version } from "../package.json";
import { tokenGroups } from "./token-data";

import { backgroundDoc, backgroundUrl, componentExample, componentGroups, componentUrl, sectionUrl, slug, type ComponentDoc, type ComponentName } from "./component-data";

import { componentExamples } from "./component-examples";
import { Documentation, documentationPages } from "./documentation-pages";
import { markdownPages } from "./markdown-pages";
import { PageActions } from "./page-actions";
import { AppShell } from "../docs/recipes/app-shell";
import { AppShellBlock, appShellPages, appShellRoute } from "./app-shell-preview";
import { BackgroundPreview, BackgroundUsage } from "./background-reference";
import { FileUploaderExample } from "./file-uploader-example";
import { StepperExample } from "./stepper-example";
import { BlockPreviewFrame } from "./block-preview-frame";
import { EventCalendarExample } from "./event-calendar-example";
import { BentoExample } from "./bento-example";
import { NavbarExample } from "./navbar-example";
import { AuthBlock, authLayouts, authPages } from "./auth-block";

const DemoFilter = React.createContext<{ section?: string; component?: string }>({});

function Tile({ title, children }: { title: string; children: React.ReactNode }) {
  const { component } = React.useContext(DemoFilter);
  if (component && component !== title) return null;
  return (
    <section className={`flex min-h-64 min-w-0 flex-col gap-4 border-dotted border-sato-line p-5 ${title === "Navbar" || title === "Bento" || title === "Event Calendar" ? "col-span-full" : ""}`}>
      <h2 className="text-sm text-sato-ink-subtle">{component ? "Preview" : <Link href={componentUrl(title)} variant="subtle">{title}</Link>}</h2>
      <div className="flex flex-1 items-center justify-center">{children}</div>
    </section>
  );
}

function Category({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const filter = React.useContext(DemoFilter);
  if (filter.section && filter.section !== title) return null;
  return (
    <section id={slug(title)} tabIndex={-1} className="space-y-3 scroll-mt-6">
      <div className="space-y-0.5">
        {!filter.section && <h2 className="text-sm font-medium text-sato-ink-strong"><Link href={sectionUrl(title)} variant="subtle">{title}</Link></h2>}
        {!filter.section && description && <p className="text-sm text-sato-ink-subtle">{description}</p>}
      </div>
      <div className="overflow-hidden rounded-sato-card border-2 border-dotted border-sato-line">
        <div className={`preview-grid grid grid-cols-1 ${filter.component ? "" : "preview-grid-multi md:grid-cols-2 xl:grid-cols-3"}`}>{children}</div>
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

function DialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [published, setPublished] = React.useState<{ name: string; notify: boolean }>();

  function publishRelease(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPublished({ name: String(data.get("name")), notify: data.has("notify") });
    setOpen(false);
  }

  return (
    <div className="grid justify-items-center gap-2">
      <Dialog
        title="Publish project"
        description="Make this release available to your team."
        size="sm"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="secondary">Publish project</Button>}
      >
        <form onSubmit={publishRelease} className="grid gap-4">
          <Field label="Release name">
            <Input name="name" defaultValue={published?.name ?? `v${version}`} required />
          </Field>
          <Checkbox label="Notify project members" name="notify" defaultChecked={published?.notify ?? true} />
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Button type="submit">Publish</Button>
          </div>
        </form>
      </Dialog>
      {published && (
        <p role="status" className="text-sm text-sato-ink-subtle">
          Published {published.name} in this preview.{published.notify && " Team notifications enabled."}
        </p>
      )}
    </div>
  );
}

function LayerDialogDemo() {
  const formId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [savedSettings, setSavedSettings] = React.useState({
    name: "Sato UI",
    slug: "sato-ui",
    description: "Shared components and design tokens.",
    emailUpdates: true,
  });
  const [saved, setSaved] = React.useState(false);

  function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSavedSettings({
      name: String(data.get("name")),
      slug: String(data.get("slug")),
      description: String(data.get("description")),
      emailUpdates: data.has("emailUpdates"),
    });
    setSaved(true);
    setOpen(false);
  }

  return (
    <div className="grid justify-items-center gap-2">
      <LayerDialog
        title="Project settings"
        description="Manage your project details and notifications."
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="secondary">Open settings</Button>}
        actions={
          <>
            <LayerDialogClose render={<Button variant="secondary" />}>Cancel</LayerDialogClose>
            <Button type="submit" form={formId}>Save changes</Button>
          </>
        }
      >
        <form id={formId} onSubmit={saveSettings} className="grid gap-4">
          <Field label="Project name">
            <Input name="name" defaultValue={savedSettings.name} required />
          </Field>
          <Field label="Project URL" description="Use lowercase letters, numbers, and hyphens.">
            <InputGroup leading="sato.dev/" name="slug" defaultValue={savedSettings.slug} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required />
          </Field>
          <Field label="Description">
            <InputArea name="description" defaultValue={savedSettings.description} />
          </Field>
          <Checkbox label="Email me about project updates" name="emailUpdates" defaultChecked={savedSettings.emailUpdates} />
        </form>
      </LayerDialog>
      {saved && <p role="status" className="text-sm text-sato-ink-subtle">Settings saved for {savedSettings.name}.</p>}
    </div>
  );
}

function ComponentsPage() {
  const { component } = React.useContext(DemoFilter);
  const [page, setPage] = React.useState(1);
  const [lastCommand, setLastCommand] = React.useState("");
  const [bookmarked, setBookmarked] = React.useState(false);
  const previews: Record<Exclude<ComponentName, "Background">, React.ReactNode> = {
    Button: (
        <div className="flex flex-col items-center gap-2.5">
          <Button variant="secondary">
            <RiAddLine />
            Create project
          </Button>
          <Button>
            <RiAddLine />
            Create project
          </Button>
          <Button variant="secondary" loading>
            Create project
          </Button>
        </div>
    ),
    "Icon Button": (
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
        </div>
    ),
    "Button Group": <ButtonGroupDemo />,
    "Clipboard Text": <ClipboardText text="project_0187" inputLabel="Project ID" />,
    "Inline Copy Text": <InlineCopyText>node-42</InlineCopyText>,
    Field: (
        <Field className="w-56" label="Project name" description="Shown to your team." error="Enter a name.">
          <Input name="project" />
        </Field>
    ),
    Label: (
        <div className="grid w-56 gap-1.5">
          <Label htmlFor="playground-project">Project name</Label>
          <Input id="playground-project" placeholder="Sato UI" />
        </div>
    ),
    "File Picker": <Field label="Attachment"><FilePicker accept="image/*,.pdf" /></Field>,
    "File Uploader": <FileUploaderExample />,
    Input: (
        <div className="grid w-64 gap-2.5">
          <Field label="Project name" description="Used in URLs.">
            <Input placeholder="sato-ui" />
          </Field>
          <Input aria-invalid defaultValue="Invalid!" />
        </div>
    ),
    "Input Area": (
        <div className="w-64">
          <InputArea placeholder="Write a note..." />
        </div>
    ),
    "WYSIWYG": (
      <Wysiwyg
        aria-label="Project notes"
        defaultValue="<p>Draft your <strong>project notes</strong> here.</p>"
        placeholder="Write your project notes…"
        className="w-full max-w-xl"
      >
        {component ? undefined : (
          <>
            <WysiwygToolbar>
              <WysiwygToolbarButton command="bold" />
              <WysiwygToolbarButton command="italic" />
              <WysiwygToolbarButton command="bulletList" />
              <WysiwygToolbarButton command="undo" />
            </WysiwygToolbar>
            <WysiwygContent />
          </>
        )}
      </Wysiwyg>
    ),
    "Input Group": (
        <div className="grid w-64 gap-2.5">
          <InputGroup leading={<RiSearchLine />} placeholder="Search components..." />
          <InputGroup leading={<RiGlobalLine />} placeholder="workspace" trailing=".sato.dev" />
        </div>
    ),
    "Password Input": (
        <div className="w-64">
          <Field label="Password" description="At least 8 characters.">
            <PasswordInput placeholder="Enter password" />
          </Field>
        </div>
    ),
    Checkbox: (
        <div className="flex flex-col gap-2.5">
          <Checkbox label="Enable auto-scroll" defaultChecked />
          <Checkbox label="Start at boot" />
          <Checkbox label="Mixed state" indeterminate />
          <Checkbox label="Disabled" disabled />
        </div>
    ),
    Radio: (
        <RadioGroup defaultValue="auto" aria-label="Theme">
          <Radio value="auto" label="Auto" />
          <Radio value="light" label="Light" />
          <Radio value="dark" label="Dark" />
        </RadioGroup>
    ),
    Switch: (
        <div className="flex items-center gap-2.5 text-sm text-sato-ink">
          <Switch defaultChecked aria-label="Notifications" />
          <span>Notifications</span>
        </div>
    ),
    Select: (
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
    ),
    Combobox: (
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
    ),
    Autocomplete: (
        <Field className="w-56" label="City">
          <Autocomplete placeholder="Type a city" options={[
            { value: "kl", label: "Kuala Lumpur" },
            { value: "penang", label: "George Town" },
            { value: "jb", label: "Johor Bahru" },
          ]} />
        </Field>
    ),
    "Date Picker": <DatePicker mode="range" aria-label="Travel dates" />,
    Slider: <Slider className="max-w-80" label="Gain" defaultValue={45} showValue />,
    "Tag Input": (
        <Field className="w-56" label="Tags" description="Press Enter to add a tag.">
          <TagInput defaultValue={["react", "design"]} placeholder="Add a tag" />
        </Field>
    ),
    Link: <Link href={sectionUrl("Data display")}>Browse data components</Link>,
    Tabs: (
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
    ),
    Breadcrumbs: <Breadcrumbs items={[{ label: "Navigation", href: sectionUrl("Navigation") }, { label: "Breadcrumbs" }]} />,
    Pagination: <Pagination page={page} pageCount={12} onPageChange={setPage} />,
    Stepper: <StepperExample />,
    Navbar: <NavbarExample logoSrc={new URL("../public/sato.svg", import.meta.url).href} />,
    Sidebar: (
        <Sidebar aria-label="Example sidebar" variant="floating" className="w-48">
          <SidebarGroup label="Components" collapsible>
            <SidebarTree>
              <li><SidebarItem href={componentUrl("Button")}>Button</SidebarItem></li>
              <li><SidebarItem href={componentUrl("Tabs")}>Tab examples</SidebarItem></li>
            </SidebarTree>
          </SidebarGroup>
        </Sidebar>
    ),
    "Table of Contents": (
        <TableOfContents activeId="playground-code" items={[
          { id: "navigation", label: "Navigation" },
          { id: "data-display", label: "Data display", children: [{ id: "playground-code", label: "Code Highlighted" }] },
        ]} />
    ),
    Dialog: <DialogDemo />,
    "Layer Dialog": <LayerDialogDemo />,
    Sheet: (
      <Sheet
        title="Project filters"
        description="Choose which projects appear in your list."
        trigger={<Button variant="secondary">Open filters</Button>}
        actions={<SheetClose render={<Button />}>Done</SheetClose>}
      >
        <div className="grid gap-3">
          <Checkbox label="Active projects" defaultChecked />
          <Checkbox label="Assigned to me" />
          <Checkbox label="Include archived projects" />
        </div>
      </Sheet>
    ),
    Popover: (
        <Popover title="Share access" trigger={<Button variant="secondary">Share</Button>}>
          <p className="text-sm text-sato-ink-subtle">Anyone on your team can open this project.</p>
        </Popover>
    ),
    Tooltip: (
        <TooltipProvider delay={0}>
          <Tooltip trigger={<Button variant="secondary" size="icon" aria-label="Add project"><RiAddLine /></Button>}>
            Create a new project
          </Tooltip>
        </TooltipProvider>
    ),
    "Dropdown Menu": (
        <DropdownMenu trigger={<Button variant="secondary">Actions</Button>}>
          <DropdownMenuCheckboxItem checked={bookmarked} onCheckedChange={setBookmarked}>Bookmark</DropdownMenuCheckboxItem>
          <DropdownMenuItem disabled>Archive</DropdownMenuItem>
        </DropdownMenu>
    ),
    "Command Palette": (
        <div className="grid justify-items-center gap-2">
          <CommandPalette className="max-w-2xl" trigger={<Button variant="secondary">Find a command</Button>} items={[
            { id: "open-project", label: "Open project", group: "Projects", icon: <RiFolderOpenLine />, onSelect: () => setLastCommand("Open project") },
            { id: "create", label: "Create project", group: "Projects", icon: <RiAddLine />, keywords: ["new"], onSelect: () => setLastCommand("Create project") },
            { id: "open", label: "Open settings", group: "Preferences", icon: <RiSettings3Line />, onSelect: () => setLastCommand("Open settings") },
          ]} />
          {lastCommand && <p className="text-sm text-sato-ink-subtle" role="status">Selected {lastCommand}</p>}
        </div>
    ),
    Banner: (
        <div className="grid w-full max-w-72 gap-2">
          <Banner tone="success">Settings saved.</Banner>
          <Banner tone="warning">Your session is about to expire.</Banner>
          <Banner tone="danger">Could not save changes.</Banner>
        </div>
    ),
    Toast: <Toast><ToastDemo /></Toast>,
    Loader: <Loader label="Loading projects" />,
    "Skeleton Line": (
        <div className="grid w-56 gap-2">
          <SkeletonLine size="lg" className="w-2/3" />
          <SkeletonLine />
          <SkeletonLine className="w-4/5" />
        </div>
    ),
    Empty: <Empty heading="No projects" description="Projects you create appear here." />,
    Avatar: <Avatar alt="Harper" size="lg" />,
    Badge: (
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
    ),
    Bento: <BentoExample />,
    Card: (
      <Card variant="layered" heading="Projects" description="Studio workspace" className="w-full max-w-lg">
        <strong>3 active projects</strong>
      </Card>
    ),
    "Code Highlighted": <CodeHighlighted id="playground-code" language="typescript" code={'const project = "Sato UI";\nexport { project };'} showLineNumbers copyable />,
    Collapsible: (
        <Collapsible trigger="Project details" className="max-w-56">
          <p className="text-sm text-sato-ink-subtle">Your team can view this project.</p>
        </Collapsible>
    ),
    Kbd: <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>,
    Table: (
        <Table density="compact" striped>
          <caption className="sr-only">Projects</caption>
          <thead><tr><th scope="col">Project</th><th scope="col">Status</th></tr></thead>
          <tbody>
            <tr><td>Studio</td><td><Badge variant="success">Active</Badge></td></tr>
            <tr><td>Archive</td><td><Badge variant="secondary">Draft</Badge></td></tr>
          </tbody>
        </Table>
    ),
    Chart: (
      <Chart type="donut" title="Request sources" data={[
        { label: "API", value: 54 },
        { label: "Dashboard", value: 32 },
        { label: "Automation", value: 14 },
      ]} />
    ),
    "Event Calendar": <EventCalendarExample />,
    Meter: <Meter className="max-w-56" value={65} label="Storage used" />,
  };

  return (
    <div className="space-y-10">
      {componentGroups.map(({ name, description, components }) => (
        <Category key={name} title={name} description={description}>
          {components.map((component) => (
            <Tile key={component.name} title={component.name}>
              {previews[component.name]}
            </Tile>
          ))}
        </Category>
      ))}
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
        <section key={group.title} id={slug(group.title)} tabIndex={-1} className="space-y-3 scroll-mt-6">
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
  { name: "Playground", href: "#/playground", Icon: RiFileList3Line },
  { name: "Colors", href: "#/colors", Icon: RiPaletteLine },
  { name: backgroundDoc.name, href: backgroundUrl, Icon: RiLayoutGridLine },
  ...documentationPages,
];

function RepositoryVersion() {
  return (
    <div className="flex items-center gap-3 text-sm text-sato-ink-subtle">
      <Link href={repository.url.replace(/^git\+/, "").replace(/\.git$/, "")} target="_blank" rel="noopener noreferrer"
        aria-label="Sato UI on GitHub" variant="subtle" className="inline-flex items-center justify-center p-1">
        <RiGithubFill aria-hidden="true" className="size-4" />
      </Link>
      <span aria-hidden="true" className="h-4 w-px bg-sato-line" />
      <span><span className="font-medium text-sato-ink">Sato UI</span> v{version}</span>
    </div>
  );
}

function PlaygroundNavigation({ route, onNavigate, className, desktop }: {
  route: string;
  onNavigate?: () => void;
  className?: string;
  desktop?: boolean;
}) {
  return (
    <Sidebar aria-label="Playground navigation"
      variant={desktop ? "inset" : undefined}
      collapsible={desktop}
      peekable={desktop}
      containerClassName={desktop ? className : undefined}
      className={desktop ? "rounded-none bg-sato-canvas data-[state=peeking]:bg-sato-base" : className}
      header={
        <Link href="#/playground" variant="subtle" className="flex items-center gap-2 pt-2 font-semibold text-sato-ink-strong group-data-[state=collapsed]/sidebar:justify-center" onClick={onNavigate}>
          <img src={new URL("../public/sato.svg", import.meta.url).href} alt="" width={20} height={20}
            className="size-5 shrink-0" />
          <span className="group-data-[state=collapsed]/sidebar:sr-only">Sato UI</span>
        </Link>
      }
      footer={desktop ? undefined : <RepositoryVersion />}>
      <SidebarGroup>
        {topNavigation.map(({ name, href, Icon }) => (
          <SidebarItem key={href} icon={<Icon />} href={href} active={route === href} onClick={onNavigate}>{name}</SidebarItem>
        ))}
      </SidebarGroup>
      <SidebarGroup label={<span className="group-data-[state=collapsed]/sidebar:sr-only">Blocks</span>}>
        <SidebarGroup label="App Shell" icon={<RiFolderOpenLine />} collapsible>
          <SidebarTree>
            {appShellPages.map(({ href, label }, index) => (
              <li key={href}>
                <SidebarItem href={href} active={route === href || (index === 0 && route === appShellRoute)} onClick={onNavigate}>
                  {label}
                </SidebarItem>
              </li>
            ))}
          </SidebarTree>
        </SidebarGroup>
        <SidebarGroup label="Auth" icon={<RiFolderOpenLine />} collapsible>
          <SidebarTree>
            {authLayouts.map(({ id, href, label }) => (
              <li key={id}>
                <SidebarItem href={href} active={route === href || authPages.some((page) =>
                  page.id === id && (route === page.href || route === page.alias))} onClick={onNavigate}>{label}</SidebarItem>
              </li>
            ))}
          </SidebarTree>
        </SidebarGroup>
      </SidebarGroup>
      <SidebarGroup label={<span className="group-data-[state=collapsed]/sidebar:sr-only">Components</span>}>
        {componentGroups.map((group) => (
          <SidebarGroup key={group.name} label={group.name} icon={<group.Icon />} collapsible>
            <SidebarTree>
              <li><SidebarItem href={sectionUrl(group.name)} active={route === sectionUrl(group.name)} onClick={onNavigate}>Overview</SidebarItem></li>
              {group.components.map(({ name }) => (
                <li key={name}><SidebarItem href={componentUrl(name)} active={route === componentUrl(name)} onClick={onNavigate}>{name}</SidebarItem></li>
              ))}
            </SidebarTree>
          </SidebarGroup>
        ))}
      </SidebarGroup>
    </Sidebar>
  );
}

function ReferencePage({ component, section }: { component: ComponentDoc<ComponentName>; section?: string }) {
  const example = componentExample(component);
  return (
    <div className="grid gap-7">
      {component.name === "Background" ? (
        <>
          <BackgroundPreview />
          <BackgroundUsage />
        </>
      ) : (
        <>
          <div id="preview" tabIndex={-1} className="grid gap-2 scroll-mt-6">
            {component.name === "Event Calendar"
              ? <BlockPreviewFrame preview="event-calendar" title={component.name} desktop={<EventCalendarExample />} />
              : <DemoFilter.Provider value={{ section, component: component.name }}><ComponentsPage /></DemoFilter.Provider>}
            {component.name === "Table" && <p className="text-sm text-sato-ink-subtle">The preview uses static rows. The usage example connects the same table styling to a TanStack v8 instance.</p>}
          </div>
          <section aria-labelledby="usage-heading" className="grid min-w-0 gap-2">
            <h2 id="usage-heading" tabIndex={-1} className="scroll-mt-6 font-medium text-sato-ink-strong">Usage</h2>
            <CodeHighlighted code={example} language="typescript" copyable />
          </section>
          <section aria-labelledby="examples" className="grid min-w-0 gap-6">
            <h2 id="examples" tabIndex={-1} className="scroll-mt-6 font-medium text-sato-ink-strong">Examples</h2>
            {componentExamples[component.name].map(({ title, description, preview, code }) => (
              <section key={title} aria-labelledby={slug(title)} className="grid min-w-0 gap-3">
                <div className="grid gap-1">
                  <h3 id={slug(title)} tabIndex={-1} className="scroll-mt-6 font-medium text-sato-ink-strong">{title}</h3>
                  <p className="max-w-2xl text-sm text-sato-ink-subtle">{description}</p>
                </div>
                <div className="grid min-h-32 min-w-0 place-items-center rounded-sato-card border-2 border-dotted border-sato-line p-4 sm:p-6">
                  {preview}
                </div>
                <CodeHighlighted code={code} language="typescript" copyable />
              </section>
            ))}
          </section>
        </>
      )}
      <section aria-labelledby="parameters-heading" className="grid min-w-0 gap-2">
        <h2 id="parameters-heading" tabIndex={-1} className="scroll-mt-6 font-medium text-sato-ink-strong">Parameters</h2>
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
  const [path, fragment] = hash.slice(1).split("#", 2);
  const legacyRoute = path === "/components/background" ? backgroundUrl
    : path === "/sidebar" ? componentUrl("Sidebar")
    : path === "/sections/navigation-and-display" ? sectionUrl("Navigation")
    : undefined;
  if (legacyRoute) {
    const target = fragment === "navigation-and-display" ? "navigation" : fragment;
    return target ? legacyRoute + "#" + target : legacyRoute;
  }
  if (hash === "#colors") return "#/colors";
  if (path === "/components/wysiwyg-editor") return "#/components/wysiwyg" + (fragment ? "#" + (fragment === "variants" ? "examples" : fragment) : "");
  if (path.startsWith("/components/") && fragment === "variants") return "#" + path + "#examples";
  return hash.startsWith("#/") ? hash : "#/playground";
}

function PlaygroundSearch() {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const modifier = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  const items = [
    ...topNavigation.map(({ name, href, Icon }) => ({ name, href, Icon, group: "Pages" })),
    ...componentGroups.flatMap(({ name, Icon, components }) => [
      { name, href: sectionUrl(name), Icon, group: "Categories" },
      ...components.map((component) => ({ name: component.name, href: componentUrl(component.name), Icon, group: "Components" })),
    ]),
  ].map(({ name, href, Icon, group }) => ({
    id: href, label: name, group, icon: <Icon />,
    onSelect: () => { window.location.hash = href; },
  }));

  React.useEffect(() => {
    function openFromShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", openFromShortcut);
    return () => window.removeEventListener("keydown", openFromShortcut);
  }, []);

  return (
    <CommandPalette
      open={open}
      onOpenChange={setOpen}
      finalFocus={triggerRef}
      title="Search Sato UI"
      searchLabel="Search pages and components"
      placeholder="Search pages and components…"
      items={items}
      trigger={
        <InputGroupTrigger
          ref={triggerRef}
          aria-label="Search Sato UI"
          aria-keyshortcuts="Meta+K Control+K"
          leading={<RiSearchLine />}
          trailing={<KbdGroup aria-hidden="true"><Kbd>{modifier}</Kbd><Kbd>K</Kbd></KbdGroup>}
        >
          Search…
        </InputGroupTrigger>
      }
    />
  );
}

type PageSection = { id: string; label: string; children?: readonly { id: string; label: string }[] };

function useIsDesktop() {
  const [desktop, setDesktop] = React.useState(() =>
    typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 64rem)").matches : true,
  );

  React.useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(min-width: 64rem)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return desktop;
}

function PageContents({ panelRef, route, sectionId, sections }: {
  panelRef: React.RefObject<HTMLElement | null>;
  route: string;
  sectionId?: string;
  sections: readonly PageSection[];
}) {
  const [activeId, setActiveId] = React.useState(sectionId ?? sections[0]?.id);
  const desktop = useIsDesktop();

  React.useEffect(() => {
    if (!panelRef.current) return;
    const panel = panelRef.current;

    const targets = sections
      .flatMap((section) => [section, ...(section.children ?? [])])
      .map(({ id }) => document.getElementById(id))
      .filter((target): target is HTMLElement => target !== null && panel.contains(target));
    if (!targets.length) return;

    let frame: number | undefined;
    function updateActiveSection() {
      frame = undefined;
      const maxScroll = panel.scrollHeight - panel.clientHeight;
      if (maxScroll <= 1) {
        setActiveId(sectionId ?? targets[0].id);
        return;
      }
      if (panel.scrollTop >= maxScroll - 1) {
        setActiveId(targets[targets.length - 1].id);
        return;
      }

      const readingLine = panel.getBoundingClientRect().top + 48;
      let active = targets[0];
      for (const target of targets) {
        if (target.getBoundingClientRect().top > readingLine) break;
        active = target;
      }
      setActiveId(active.id);
    }

    function scheduleUpdate() {
      frame ??= window.requestAnimationFrame(updateActiveSection);
    }

    scheduleUpdate();
    panel.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      panel.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [panelRef, sections, sectionId]);

  return (
    <TableOfContents
      aria-label="On this page"
      className="self-start lg:sticky lg:top-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"
      activeId={activeId}
      collapsible={!desktop}
      defaultOpen={desktop}
      items={sections.map((item) => ({
        ...item,
        href: route + "#" + item.id,
        children: item.children?.map((child) => ({ ...child, href: route + "#" + child.id })),
      }))}
    />
  );
}

export function App() {
  const [locationHash, setLocationHash] = React.useState(getRoute);
  const [routePath, sectionId] = locationHash.slice(1).split("#", 2);
  const currentRoute = "#" + routePath;
  const pagePanel = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash === "" || hash === "#colors" || hash === "#components" || hash.startsWith("#/")) setLocationHash(getRoute());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  React.useEffect(() => {
    const section = sectionId ? document.getElementById(sectionId) : null;
    if (section && pagePanel.current?.contains(section)) {
      section.scrollIntoView({ block: "start" });
      section.focus({ preventScroll: true });
      return;
    }
    if (pagePanel.current) pagePanel.current.scrollTop = 0;
  }, [currentRoute, sectionId]);

  const group = componentGroups.find((item) =>
    currentRoute === sectionUrl(item.name) || item.components.some(({ name }) => currentRoute === componentUrl(name)));
  const component = currentRoute === backgroundUrl ? backgroundDoc
    : group?.components.find(({ name }) => currentRoute === componentUrl(name));
  const appShell = appShellPages.find(({ href }) => currentRoute === href)
    ?? (currentRoute === appShellRoute ? appShellPages[0] : undefined);
  const legacyAuth = authPages.find(({ href, alias }) => currentRoute === href || currentRoute === alias);
  const auth = authLayouts.find(({ href, id }) => currentRoute === href || id === legacyAuth?.id);
  const colors = currentRoute === "#/colors";
  const playground = currentRoute === "#/playground";
  const documentation = documentationPages.find(({ href }) => href === currentRoute);
  const title = component?.name ?? group?.name ?? documentation?.name ?? auth?.label ?? (appShell ? "App Shell" : colors ? "Colors" : playground ? "Playground" : "Page not found");
  const description = component?.description ?? group?.description ?? documentation?.description ?? auth?.description
    ?? (appShell ? "Responsive layouts with sidebar or top navigation." : undefined);
  const pageUrl = new URL(window.location.href);
  const markdownMode = pageUrl.searchParams.get("format") === "markdown";
  pageUrl.searchParams.delete("format");
  const markdownRoute = appShell?.href ?? auth?.href ?? currentRoute;
  pageUrl.hash = markdownRoute;
  const markdownPage = markdownPages.get(markdownRoute);
  const sections = component
    ? [
      { id: "preview", label: "Preview" },
      { id: "usage-heading", label: "Usage" },
      ...(component.name === "Background" ? [] : [{ id: "examples", label: "Examples", children: componentExamples[component.name].map(({ title }) => ({ id: slug(title), label: title })) }]),
      { id: "parameters-heading", label: "Parameters" },
    ]
    : group
      ? [{ id: slug(group.name), label: "Previews" }, { id: "section-reference", label: "Component reference" }]
      : documentation?.sections.map(({ id, label }) => ({ id, label }))
        ?? (colors ? tokenGroups.map(({ title }) => title) : playground ? componentGroups.map(({ name }) => name) : [])
        .map((label) => ({ id: slug(label), label }));

  if (markdownMode && markdownPage) {
    return (
      <main className="fixed inset-0 overflow-auto bg-sato-base p-4 sm:p-8">
        <div className="mx-auto grid max-w-4xl gap-4">
          <h1 className="text-xl font-semibold text-sato-ink-strong">{title} Markdown</h1>
          <Link href={pageUrl.href}>Back to documentation</Link>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words text-sm text-sato-ink">{markdownPage.markdown}</pre>
        </div>
      </main>
    );
  }

  return (
    <AppShell
      renderNavigation={(options) => <PlaygroundNavigation route={currentRoute} {...options} />}
      brand={
        <Link href="#/playground" variant="subtle">
          <img src={new URL("../public/sato.svg", import.meta.url).href} alt="Sato UI" width={20} height={20}
            className="size-5" />
        </Link>
      }
      toolbar={<PlaygroundSearch />}
      headerEnd={<RepositoryVersion />}
      mainRef={pagePanel}
    >
      <div className={sections.length ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_10rem] lg:gap-x-8" : "grid gap-6"}>
        <div className="flex flex-wrap items-start justify-between gap-3 lg:col-start-1 lg:row-start-1">
          <div className="grid min-w-0 flex-1 basis-72 gap-1">
            <h1 className="text-xl font-semibold tracking-tight text-sato-ink-strong">{title}</h1>
            {description && <p className="max-w-2xl text-sm text-sato-ink-subtle">{description}</p>}
          </div>
          {markdownPage && <PageActions key={currentRoute} markdown={markdownPage.markdown} markdownUrl={new URL(markdownPage.path, pageUrl).href} pageUrl={pageUrl.href} referenceUrl={new URL(markdownPage.path, homepage).href} title={markdownPage.title} />}
        </div>
        {sections.length > 0 && (
          <PageContents key={currentRoute} panelRef={pagePanel} route={currentRoute} sectionId={sectionId} sections={sections} />
        )}
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          {component ? <ReferencePage key={currentRoute} component={component} section={group?.name} />
            : documentation ? <Documentation page={documentation} />
            : appShell ? <AppShellBlock shell={appShell} />
            : auth ? <AuthBlock key={currentRoute} layout={auth.id} initialFlow={legacyAuth?.flow ?? "sign-in"} />
            : colors ? <ColorsPage />
            : group ? (
              <div className="grid gap-7">
                <DemoFilter.Provider value={{ section: group.name }}><ComponentsPage /></DemoFilter.Provider>
                <section aria-labelledby="section-reference" className="grid gap-2">
                  <h2 id="section-reference" tabIndex={-1} className="scroll-mt-6 font-medium text-sato-ink-strong">Component reference</h2>
                  <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
                    {group.components.map((entry) => {
                      const id = "reference-" + slug(entry.name);
                      return (
                        <li key={entry.name}>
                          <Link
                            href={componentUrl(entry.name)}
                            variant="subtle"
                            aria-labelledby={id}
                            aria-describedby={id + "-description"}
                            className={cardVariants({ variant: "outline", className: "grid h-full content-start gap-1 px-4 py-3 transition-colors hover:bg-sato-tint" })}
                          >
                            <span id={id} className="font-medium text-sato-ink-strong">{entry.name}</span>
                            <span id={id + "-description"} className="text-sato-ink-subtle">{entry.description}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </div>
            )
            : playground ? <ComponentsPage />
            : <Link href="#/playground">Back to Playground</Link>}
        </div>
      </div>
    </AppShell>
  );
}
