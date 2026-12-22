import * as React from "react";
import { RiAddLine, RiCheckLine, RiDeleteBinLine } from "@remixicon/react";
import {
  Autocomplete, Avatar, Badge, Banner, Breadcrumbs, Button, ButtonGroup, Card, Chart,
  Checkbox, ClipboardText, CodeHighlighted, Collapsible, Combobox, CommandPalette,
  DatePicker, Dialog, DialogClose, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  Empty, EventCalendar, Field, FilePicker, InlineCopyText, Input, InputArea, InputGroup, InputGroupTrigger, Kbd, KbdGroup, Label,
  LayerDialog, LayerDialogClose, Link, Loader, Meter, Pagination, PasswordInput, Popover,
  Radio, RadioGroup, Select, Sheet, SheetClose, Sidebar, SidebarGroup, SidebarItem, SidebarTree, SkeletonLine,
  Slider, Stepper, Switch, Table, TableOfContents, Tabs, TagInput, Toast, Tooltip, TooltipProvider,
  WysiwygContent, Wysiwyg, WysiwygToolbar, WysiwygToolbarButton, WysiwygToolbarSeparator,
  useToastManager, type BadgeProps, type DateRange, type DialogProps, type LayerDialogProps, type MeterProps, type PopoverProps, type toastVariants,
} from "../src";
import { BentoExample } from "./bento-example";
import bentoExampleSource from "./bento-example.tsx?raw";
import { backgroundExamples } from "./background-reference";
import uploaderSampleImage from "../public/sato-banner.jpg?inline";
import { FileUploaderExample } from "./file-uploader-example";
import fileUploaderSource from "./file-uploader-example.tsx?raw";
import { StepperExample } from "./stepper-example";
import stepperSource from "./stepper-example.tsx?raw";
import { EventCalendarExample } from "./event-calendar-example";
import eventCalendarSource from "./event-calendar-example.tsx?raw";
import { NavbarExample } from "./navbar-example";
import navbarExampleSource from "./navbar-example.tsx?raw";
import dateRangeExample from "../docs/recipes/date-range-popover.tsx?raw";
import { componentUrl, sectionUrl, type ComponentName } from "./component-data";

const uploaderSampleFiles = [
  new File(["Project brief\nReview requirements and confirm the next milestone."], "project-brief.txt", { type: "text/plain" }),
  new File([Uint8Array.from(atob(uploaderSampleImage.split(",")[1]), (character) => character.charCodeAt(0))],
    "sato-banner.jpg", { type: "image/jpeg" }),
  new File(["Task,Status\nDraft,Complete\nReview,Pending\n"], "project-status.csv", { type: "text/csv" }),
];

interface ComponentExample {
  title: string;
  description: string;
  code: string;
  preview: React.ReactNode;
}

function DateRangePreview() {
  const [range, setRange] = React.useState<DateRange>();
  const [month, setMonth] = React.useState(() => new Date());

  return (
    <Popover title="Reporting period" className="max-w-[min(calc(100vw_-_2rem),36rem)]"
      trigger={<Button variant="secondary">Choose reporting dates</Button>}>
      <DatePicker className="mt-2" mode="range" numberOfMonths={2}
        month={month} onMonthChange={setMonth} selected={range} onChange={setRange}
        footer={<Button variant="ghost" size="sm" onClick={() => {
          const to = new Date();
          const from = new Date(to);
          from.setDate(to.getDate() - 6);
          setRange({ from, to });
          setMonth(from);
        }}>Last 7 days</Button>} />
    </Popover>
  );
}

function example(title: string, description: string, code: string, preview: React.ReactNode): ComponentExample {
  return { title, description, code, preview };
}

function badgeExamples(
  title: string,
  description: string,
  badges: readonly (readonly [NonNullable<BadgeProps["variant"]>, string])[],
  appearance?: "dot",
) {
  return example(title, description,
    badges.map(([variant, label]) => `<Badge variant="${variant}"${appearance ? ' appearance="dot"' : ""}>${label}</Badge>`).join("\n"),
    <div className="flex flex-wrap items-center justify-center gap-2">
      {badges.map(([variant, label]) => <Badge key={variant} variant={variant} appearance={appearance}>{label}</Badge>)}
    </div>,
  );
}

function PaginationExample() {
  const [page, setPage] = React.useState(1);
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
}

function ContentsExample() {
  const [activeId, setActiveId] = React.useState("install");
  return (
    <TableOfContents
      activeId={activeId}
      items={[
        { id: "install", label: "Install" },
        { id: "configure", label: "Configure", children: [{ id: "environment", label: "Environment variables" }] },
      ]}
      onClick={(event) => {
        if (!(event.target instanceof Element)) return;
        const link = event.target.closest("a");
        if (!link?.hash) return;
        event.preventDefault();
        setActiveId(link.hash.slice(1));
      }}
    />
  );
}

const toastMessages = {
  neutral: "Project updated",
  info: "New version available",
  success: "Project saved",
  warning: "Your session expires soon",
  error: "Project could not be saved",
} satisfies Record<NonNullable<Parameters<typeof toastVariants>[0]>["tone"] & string, string>;

function ToastToneButtons() {
  const toast = useToastManager();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Object.entries(toastMessages).map(([type, title]) => (
        <Button key={type} variant="secondary" onClick={() => toast.add({ title, type, timeout: 0 })}>
          {type[0].toUpperCase() + type.slice(1)}
        </Button>
      ))}
    </div>
  );
}

function AnchoredToastAction() {
  const toast = useToastManager();
  return (
    <Button onClick={(event) => {
      const id = toast.add({
        title: "Project archived",
        description: "You can restore it from the archive.",
        type: "success",
        positionerProps: { anchor: event.currentTarget, side: "bottom", sideOffset: 8 },
        actionProps: { children: "Dismiss", onClick: () => toast.close(id) },
      });
    }}>Archive project</Button>
  );
}

const dialogSizes = [
  ["sm", "Small"], ["md", "Medium"], ["lg", "Large"],
] as const satisfies readonly (readonly [NonNullable<DialogProps["size"]>, string])[];

const layerDialogLayouts = [
  { size: "sm", verticalAlign: "center", label: "Small centered" },
  { size: "md", verticalAlign: "center", label: "Medium centered" },
  { size: "lg", verticalAlign: "top", label: "Large top-aligned" },
] as const satisfies readonly (Pick<LayerDialogProps, "size" | "verticalAlign"> & { label: string })[];

const placements = [
  { side: "top", align: "start", label: "Top start" },
  { side: "right", align: "center", label: "Right center" },
  { side: "bottom", align: "end", label: "Bottom end" },
  { side: "left", align: "center", label: "Left center" },
  { side: "inline-start", align: "center", label: "Inline start" },
  { side: "inline-end", align: "center", label: "Inline end" },
] as const satisfies readonly (Pick<PopoverProps, "side" | "align"> & { label: string })[];

const meterTones = {
  neutral: { label: "Storage used", value: 42 },
  info: { label: "Import complete", value: 55 },
  success: { label: "Backup verified", value: 100 },
  warning: { label: "Build quota used", value: 82 },
  danger: { label: "Transfer limit used", value: 98 },
} satisfies Record<NonNullable<MeterProps["tone"]>, { label: string; value: number }>;

const frameworks = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "legacy", label: "Legacy", disabled: true },
];
const frameworkOptionsCode = `const options = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "legacy", label: "Legacy", disabled: true },
];`;

const chartTrendData = [
  { label: "Mon", value: 40 }, { label: "Tue", value: 60 },
  { label: "Wed", value: 48 }, { label: "Thu", value: 92 },
];

export const componentExamples = {
  Button: [
    example("Action hierarchy", "Use primary for the main action, secondary for a supporting choice, and ghost for lower-emphasis actions. Reserve danger for destructive actions.",
      `<Button>Save</Button>
<Button variant="secondary">Preview</Button>
<Button variant="ghost">Discard draft</Button>
<Button variant="danger">Delete project</Button>`,
      <div className="flex flex-wrap gap-2"><Button>Save</Button><Button variant="secondary">Preview</Button><Button variant="ghost">Discard draft</Button><Button variant="danger">Delete project</Button></div>),
    example("Sizes and states", "Use small buttons in dense toolbars and large buttons where the action needs emphasis. Set loading while a request is pending. Use disabled when the action is unavailable.",
      `<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button loading>Saving</Button>
<Button disabled>Unavailable</Button>`,
      <div className="flex flex-wrap items-center gap-2"><Button size="sm">Small</Button><Button size="lg">Large</Button><Button loading>Saving</Button><Button disabled>Unavailable</Button></div>),
    example("Icon-only action", "Use the icon size for a square button. Provide an accessible name that describes the action.",
      `import { RiAddLine } from "@remixicon/react";

<Button size="icon" aria-label="Add project"><RiAddLine aria-hidden="true" /></Button>`,
      <Button size="icon" aria-label="Add project"><RiAddLine aria-hidden="true" /></Button>),
  ],
  "Icon Button": [
    example("Compact and accessible", "Use the icon size in toolbars and other tight spaces. Give every icon-only button a name that describes the action. Hide the decorative icon from assistive technology.",
      `import { RiAddLine } from "@remixicon/react";

<Button size="icon" aria-label="Add project"><RiAddLine aria-hidden="true" /></Button>
<Button size="icon" variant="secondary" aria-label="Add item"><RiAddLine aria-hidden="true" /></Button>
<Button size="icon" variant="ghost" aria-label="Add note"><RiAddLine aria-hidden="true" /></Button>`,
      <div className="flex gap-2"><Button size="icon" aria-label="Add project"><RiAddLine aria-hidden="true" /></Button><Button size="icon" variant="secondary" aria-label="Add item"><RiAddLine aria-hidden="true" /></Button><Button size="icon" variant="ghost" aria-label="Add note"><RiAddLine aria-hidden="true" /></Button></div>),
    example("Destructive actions", "Use the danger style for actions that delete or permanently remove something. Give the button an explicit accessible name.",
      `import { RiDeleteBinLine } from "@remixicon/react";

<Button size="icon" variant="danger" aria-label="Delete project">
  <RiDeleteBinLine aria-hidden="true" />
</Button>`,
      <Button size="icon" variant="danger" aria-label="Delete project"><RiDeleteBinLine aria-hidden="true" /></Button>),
  ],
  "Button Group": [
    example("Vertical layout", "Use a vertical group when related actions need to stack. Each button keeps its own keyboard focus and click behavior.",
      `<ButtonGroup orientation="vertical" aria-label="Publishing">
  <Button>Publish</Button>
  <Button variant="secondary">Preview</Button>
</ButtonGroup>`,
      <ButtonGroup orientation="vertical" aria-label="Publishing"><Button>Publish</Button><Button variant="secondary">Preview</Button></ButtonGroup>),
    example("Horizontal layout", "Use the default horizontal orientation when related actions should read side by side.",
      `<ButtonGroup orientation="horizontal" aria-label="Project actions">
  <Button>Save</Button><Button variant="secondary">Preview</Button>
</ButtonGroup>`,
      <ButtonGroup orientation="horizontal" aria-label="Project actions"><Button>Save</Button><Button variant="secondary">Preview</Button></ButtonGroup>),
  ],
  "Clipboard Text": [
    example("Copyable and unavailable values", "Use the compact size for identifiers in dense layouts. The value stays readable and selectable when the copy action is disabled.",
      `<ClipboardText size="sm" text="project_0187" inputLabel="Project ID" />
<ClipboardText text="token_pending" inputLabel="Pending token" disabled />`,
      <div className="grid min-w-0 gap-3"><ClipboardText size="sm" text="project_0187" inputLabel="Project ID" /><ClipboardText text="token_pending" inputLabel="Pending token" disabled /></div>),
  ],
  "Inline Copy Text": [
    example("Copy an identifier in context", "Use inline copy when the value belongs in a sentence or row. Leave surrounding punctuation outside the component so it stays out of the clipboard.",
      `<p>Assigned node <InlineCopyText size="sm">node-42</InlineCopyText>.</p>`,
      <p>Assigned node <InlineCopyText size="sm">node-42</InlineCopyText>.</p>),
    example("Default size and disabled copying", "Use the default size for body text. Disable the copy action when users can see the value but copying is unavailable.",
      `<InlineCopyText size="md">node-42</InlineCopyText>
<InlineCopyText disabled>node-pending</InlineCopyText>`,
      <div className="grid gap-2"><InlineCopyText size="md">node-42</InlineCopyText><InlineCopyText disabled>node-pending</InlineCopyText></div>),
  ],
  Field: [
    example("Help and validation", "Use a description for constraints the user needs before typing. Supply an error after validation so Field associates the message and invalid state with the input.",
      `<Field label="Project name" description="Visible to your team." error="Enter a project name.">
  <Input name="project" required />
</Field>`,
      <Field className="w-full max-w-80" label="Project name" description="Visible to your team." error="Enter a project name."><Input name="project" required /></Field>),
  ],
  Label: [
    example("Label a standalone input", "Match htmlFor to the input id so clicking the label focuses the input. Use a unique id for each repeated field.",
      `<Label htmlFor="workspace-id">Workspace ID</Label>
<Input id="workspace-id" name="workspace" />`,
      <div className="grid w-full max-w-80 gap-1"><Label htmlFor="workspace-id">Workspace ID</Label><Input id="workspace-id" name="workspace" /></div>),
  ],
  "File Picker": [
    example("Choose multiple files", "Use Field to label the native picker and explain the accepted types.",
      '<Field label="Attachments" description="Choose images or PDFs."><FilePicker name="attachments" accept="image/*,.pdf" multiple /></Field>',
      <Field label="Attachments" description="Choose images or PDFs."><FilePicker name="attachments" accept="image/*,.pdf" multiple /></Field>),
  ],
  "File Uploader": [
    example("Review before upload", "Drop images or PDFs, remove any you don’t need, and pass the remaining files to your upload handler.",
      fileUploaderSource.trimEnd(), <FileUploaderExample />),
    example("Compact document upload", "Use the compact row when the upload belongs inside a settings panel.",
      '<FileUploader variant="compact" accept=".pdf" maxSize={5 * 1024 * 1024} description="PDF up to 5 MiB" onUpload={(files) => console.log(files.length)} />',
      <FileUploaderExample variant="compact" accept=".pdf" multiple={false} maxSize={5 * 1024 * 1024} description="PDF up to 5 MiB" />),
    example("Avatar upload", "Click or drop an image on the profile circle to preview it and trigger the upload action.",
      '<FileUploader variant="avatar" onUpload={(files) => console.log(files.length)} />',
      <FileUploaderExample variant="avatar" accept="image/*" />),
    example("Selected file list", "Review file names and sizes, then add or clear the selection.",
      '<FileUploader multiple accept="image/*,.txt,.csv" onUpload={(selection) => console.log(selection.length)} />',
      <FileUploaderExample accept="image/*,.txt,.csv" defaultFiles={uploaderSampleFiles} />),
    example("File gallery", "Review images as thumbnails and other files by type before uploading.",
      '<FileUploader variant="gallery" multiple accept="image/*,.txt,.csv" onUpload={(selection) => console.log(selection.length)} />',
      <FileUploaderExample variant="gallery" accept="image/*,.txt,.csv" defaultFiles={uploaderSampleFiles} />),
  ],
  Input: [
    example("Email and read-only values", "Use the native input type for specialized keyboards and browser validation. Use readOnly when a value should still be focusable and copyable.",
      `<Field label="Email"><Input name="email" type="email" placeholder="name@example.com" /></Field>
<Field label="Project ID"><Input name="project-id" defaultValue="project_0187" readOnly /></Field>`,
      <div className="grid w-full max-w-80 gap-3"><Field label="Email"><Input name="email" type="email" placeholder="name@example.com" /></Field><Field label="Project ID"><Input name="project-id" defaultValue="project_0187" readOnly /></Field></div>),
  ],
  "Input Area": [
    example("Longer text", "Use rows to set the initial height. A character limit is useful for short descriptions while still allowing users to resize the field.",
      `<Field label="Release notes" description="Up to 200 characters.">
  <InputArea name="notes" rows={5} maxLength={200} />
</Field>`,
      <Field className="w-full max-w-80" label="Release notes" description="Up to 200 characters."><InputArea name="notes" rows={5} maxLength={200} /></Field>),
  ],
  "WYSIWYG": [
    example("Custom formatting toolbar", "Compose the editor from its separate parts when a field needs fewer formatting actions. Keep one content area and choose the toolbar buttons that suit the document.",
      `import {
  Wysiwyg, WysiwygContent, WysiwygToolbar,
  WysiwygToolbarButton, WysiwygToolbarSeparator,
} from "sato-ui";

<Wysiwyg aria-label="Release notes" placeholder="Write release notes…">
  <WysiwygToolbar>
    <WysiwygToolbarButton command="bold" />
    <WysiwygToolbarButton command="italic" />
    <WysiwygToolbarButton command="bulletList" />
    <WysiwygToolbarSeparator />
    <WysiwygToolbarButton command="undo" />
  </WysiwygToolbar>
  <WysiwygContent />
</Wysiwyg>`,
      <Wysiwyg aria-label="Release notes" placeholder="Write release notes…" className="w-full max-w-xl">
        <WysiwygToolbar>
          <WysiwygToolbarButton command="bold" />
          <WysiwygToolbarButton command="italic" />
          <WysiwygToolbarButton command="bulletList" />
          <WysiwygToolbarSeparator />
          <WysiwygToolbarButton command="undo" />
        </WysiwygToolbar>
        <WysiwygContent />
      </Wysiwyg>),
    example("Read-only content", "Use readOnly to display formatted content users can still select and copy. Render only the content part when the formatting toolbar is unnecessary.",
      `<Wysiwyg aria-label="Published notes" readOnly
  defaultValue="<h2>Release notes</h2><p>The <strong>new dashboard</strong> is ready.</p>">
  <WysiwygContent />
</Wysiwyg>`,
      <Wysiwyg aria-label="Published notes" readOnly defaultValue="<h2>Release notes</h2><p>The <strong>new dashboard</strong> is ready.</p>" className="w-full max-w-xl">
        <WysiwygContent />
      </Wysiwyg>),
  ],
  "Input Group": [
    example("Prefix and suffix", "Keep the editable value separate from its units or fixed parts. With these addons, the field submits just the workspace slug.",
      `<Field label="Workspace URL">
  <InputGroup name="workspace" leading="https://" trailing=".sato.dev" />
</Field>`,
      <Field className="w-full max-w-80" label="Workspace URL"><InputGroup name="workspace" leading="https://" trailing=".sato.dev" /></Field>),
    example("Search trigger with a shortcut", "Use an Input Group Trigger when the search field opens a separate experience. A keyboard label can sit in the trailing addon.",
      `<CommandPalette items={[]} trigger={
  <InputGroupTrigger trailing={<Kbd>K</Kbd>}>Search projects</InputGroupTrigger>
} />`,
      <CommandPalette items={[]} trigger={<InputGroupTrigger trailing={<Kbd>K</Kbd>}>Search projects</InputGroupTrigger>} />),
  ],
  "Password Input": [
    example("Password entry", "Use the reveal button to inspect input without changing its value. Set autoComplete to current-password for sign-in or new-password when choosing a new one.",
      `<Field label="New password">
  <PasswordInput name="password" autoComplete="new-password" defaultValue="demo-password" />
</Field>`,
      <Field className="w-full max-w-80" label="New password"><PasswordInput name="password" autoComplete="new-password" defaultValue="demo-password" /></Field>),
  ],
  Checkbox: [
    example("Selected, mixed, and disabled", "Use mixed on a group control when only some children are selected. The application should derive it from the child values.",
      `<Checkbox label="Send notifications" defaultChecked />
<Checkbox label="Select all projects" indeterminate />
<Checkbox label="Managed by your administrator" disabled />`,
      <div className="grid gap-2"><Checkbox label="Send notifications" defaultChecked /><Checkbox label="Select all projects" indeterminate /><Checkbox label="Managed by your administrator" disabled /></div>),
  ],
  Radio: [
    example("One choice in a group", "Keep mutually exclusive choices in one named group. Users can move through available choices with the arrow keys.",
      `<RadioGroup name="region" aria-label="Region" defaultValue="auto">
  <Radio value="auto" label="Automatic" />
  <Radio value="manual" label="Choose manually" />
  <Radio value="legacy" label="Legacy region" disabled />
</RadioGroup>`,
      <RadioGroup name="region" aria-label="Region" defaultValue="auto"><Radio value="auto" label="Automatic" /><Radio value="manual" label="Choose manually" /><Radio value="legacy" label="Legacy region" disabled /></RadioGroup>),
  ],
  Switch: [
    example("Switch sizes", "Use a switch for a setting that takes effect when toggled. Keep the visible label stable as the value changes.",
      `<Field label="Email alerts"><Switch size="sm" defaultChecked /></Field>
<Field label="Desktop alerts"><Switch size="md" /></Field>
<Field label="Project updates"><Switch size="lg" defaultChecked /></Field>`,
      <div className="grid gap-3"><Field label="Email alerts"><Switch size="sm" defaultChecked /></Field><Field label="Desktop alerts"><Switch size="md" /></Field><Field label="Project updates"><Switch size="lg" defaultChecked /></Field></div>),
  ],
  Select: [
    example("Choose from a fixed list", "Use a select for a known set of options. Disable unavailable options so users can still see that they exist. A default value should be one of the option values.",
      frameworkOptionsCode + '\n\n<Field label="Framework"><Select options={options} defaultValue="vue" /></Field>',
      <Field className="w-full max-w-80" label="Framework"><Select options={frameworks} defaultValue="vue" /></Field>),
  ],
  Combobox: [
    example("Filter a fixed list", "Use a combobox when the user needs to search a list but must choose one of its items. Try typing a name or a query with no matches.",
      frameworkOptionsCode + '\n\n<Field label="Framework">\n  <Combobox options={options} placeholder="Search frameworks" emptyMessage="No matches" />\n</Field>',
      <Field className="w-full max-w-80" label="Framework"><Combobox options={frameworks} placeholder="Search frameworks" emptyMessage="No matches" /></Field>),
  ],
  Autocomplete: [
    example("Suggest values without restricting input", "Suggestions speed up entry while users can keep typing their own value. The fit width preset lets the suggestions panel size independently from the input.",
      frameworkOptionsCode + '\n\n<Field label="Framework">\n  <Autocomplete width="fit" options={options} placeholder="Type a framework" />\n</Field>',
      <Field className="w-full max-w-80" label="Framework"><Autocomplete width="fit" options={frameworks} placeholder="Type a framework" /></Field>),
    example("Match the input width", "The default input width keeps suggestions aligned with the field. Use it when the suggestion labels fit the available space.",
      frameworkOptionsCode + '\n\n<Field label="Framework"><Autocomplete width="input" options={options} /></Field>',
      <Field className="w-full max-w-80" label="Framework"><Autocomplete width="input" options={frameworks} /></Field>),
  ],
  "Date Picker": [
    example("Single date and range", "Choose single for one date or range for a continuous period. Use the month and year dropdowns to jump directly to a date.",
      `<DatePicker mode="single" aria-label="Due date" />
<DatePicker mode="range" aria-label="Travel dates" />`,
      <div className="flex flex-wrap justify-center gap-4"><DatePicker mode="single" aria-label="Due date" /><DatePicker mode="range" aria-label="Travel dates" /></div>),
    example("Multiple dates", "Use multiple mode for dates that may be separated. Adjacent selections share a highlight, and selecting a highlighted day removes it.",
      `<DatePicker mode="multiple" tone="elevated" aria-label="Available dates" />`,
      <DatePicker mode="multiple" tone="elevated" aria-label="Available dates" />),
    example("Two-month range in a popover", "Browse consecutive months, jump to a year, or select a preset to move the calendar and set the range in one action.",
      dateRangeExample,
      <DateRangePreview />),
  ],
  Slider: [
    example("Range and vertical controls", "Pass an array for a range and a number for a single thumb. Label each thumb when the ends have different meanings. Focus a thumb and use the arrow keys to make small adjustments.",
      `<Slider label="Price" defaultValue={[25, 75]} showValue
  getThumbLabel={(index) => index === 0 ? "Minimum price" : "Maximum price"} />
<Slider label="Gain" orientation="vertical" defaultValue={40} showValue />`,
      <div className="grid w-full max-w-72 justify-items-center gap-4"><Slider label="Price" defaultValue={[25, 75]} showValue getThumbLabel={(index) => index === 0 ? "Minimum price" : "Maximum price"} /><Slider label="Gain" orientation="vertical" defaultValue={40} showValue /></div>),
  ],
  "Tag Input": [
    example("Limit the number of tags", "Set maxTags when the form accepts a finite number of values. Use Enter or a comma to add a tag and Backspace with an empty input to remove the last one.",
      `<Field label="Topics" description="Add up to three topics.">
  <TagInput name="topics" defaultValue={["design"]} maxTags={3} />
</Field>`,
      <Field className="w-full max-w-80" label="Topics" description="Add up to three topics."><TagInput name="topics" defaultValue={["design"]} maxTags={3} /></Field>),
  ],
  Link: [
    example("Inline and quiet navigation", "Use the default treatment when a link appears inside a sentence. Use subtle in a menu or list where the surrounding structure already indicates navigation.",
      `<Link href="#/colors">Color tokens</Link>
<Link href="#/playground" variant="subtle">Playground</Link>`,
      <div className="flex gap-4"><Link href="#/colors">Color tokens</Link><Link href="#/playground" variant="subtle">Playground</Link></div>),
  ],
  Tabs: [
    example("Segmented and underline tabs", "Use segmented tabs for a compact switch between views. Underline tabs fit a wider section heading. Set activateOnFocus to false when loading a panel should wait for explicit activation.",
      `const tabs = [
  { value: "overview", label: "Overview" },
  { value: "activity", label: "Activity" },
];

<Tabs aria-label="Project view" tabs={tabs} variant="segmented" size="sm" />
<Tabs aria-label="Project section" tabs={tabs} variant="underline" activateOnFocus={false} />`,
      <div className="grid gap-4"><Tabs aria-label="Project view" tabs={[{ value: "overview", label: "Overview" }, { value: "activity", label: "Activity" }]} variant="segmented" size="sm" /><Tabs aria-label="Project section" tabs={[{ value: "overview", label: "Overview" }, { value: "activity", label: "Activity" }]} variant="underline" activateOnFocus={false} /></div>),
  ],
  Breadcrumbs: [
    example("A deeper path", "Link each ancestor so users can move back up the hierarchy. Omit href from the final item to mark the current location.",
      `<Breadcrumbs items={[
  { label: "Playground", href: "#/playground" },
  { label: "Navigation", href: "#/sections/navigation" },
  { label: "Breadcrumbs" },
]} />`,
      <Breadcrumbs items={[{ label: "Playground", href: "#/playground" }, { label: "Navigation", href: sectionUrl("Navigation") }, { label: "Breadcrumbs" }]} />),
  ],
  Pagination: [
    example("Controlled page changes", "Keep the active page in state or in the URL. Start at page one and update the list whenever onPageChange fires. Try the previous and next buttons and the numbered pages.",
      `import { useState } from "react";

function ProjectPages() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
}`,
      <PaginationExample />),
  ],
  Stepper: [
    example("Controlled progress", "Select a numbered step to move through the setup flow.",
      stepperSource.trimEnd(), <StepperExample />),
    example("Compact dots", "Show short workflows with compact markers and a completion checkmark.",
      `<Stepper variant="dots" aria-label="Setup progress" value="members" steps={[
  { value: "details", label: "Details" },
  { value: "members", label: "Members" },
  { value: "review", label: "Review" },
]} />`,
      <Stepper className="w-full max-w-xl" variant="dots" aria-label="Setup progress" value="members" steps={[
        { value: "details", label: "Details" }, { value: "members", label: "Members" }, { value: "review", label: "Review" },
      ]} />),
    example("Labeled segments", "Use a separate bar above each step label.",
      `<Stepper variant="segments" aria-label="Setup stages" value="members" steps={[
  { value: "details", label: "Details" },
  { value: "members", label: "Members" },
  { value: "review", label: "Review" },
]} />`,
      <Stepper className="w-full max-w-xl" variant="segments" aria-label="Setup stages" value="members" steps={[
        { value: "details", label: "Details" }, { value: "members", label: "Members" }, { value: "review", label: "Review" },
      ]} />),
    example("Progress bar", "Summarize the current position with a continuous bar and step count.",
      `<Stepper variant="progress" aria-label="Setup progress" value="members" steps={[
  { value: "details", label: "Details" },
  { value: "members", label: "Members" },
  { value: "review", label: "Review" },
]} />`,
      <div className="w-full max-w-xl">
        <Stepper variant="progress" aria-label="Setup progress" value="members" steps={[
          { value: "details", label: "Details" }, { value: "members", label: "Members" }, { value: "review", label: "Review" },
        ]} />
      </div>),
    example("Vertical progress", "Use the vertical layout for steps with supporting descriptions.",
      `<Stepper orientation="vertical" aria-label="Publishing progress" value="review" steps={[
  { value: "draft", label: "Draft", description: "Write a first version." },
  { value: "review", label: "Review", description: "Ask a teammate for feedback." },
  { value: "publish", label: "Publish", description: "Share the finished content." },
]} />`,
      <Stepper orientation="vertical" aria-label="Publishing progress" value="review" steps={[
        { value: "draft", label: "Draft", description: "Write a first version." },
        { value: "review", label: "Review", description: "Ask a teammate for feedback." },
        { value: "publish", label: "Publish", description: "Share the finished content." },
      ]} />),
  ],
  Navbar: [
    example("Rich navigation panels", "Try a product grid, grouped documentation links, and a featured resource in one navigation bar.",
      navbarExampleSource.trimEnd(), <NavbarExample logoSrc={new URL("../public/sato.svg", import.meta.url).href} />),
  ],
  Sidebar: [
    example("Collapsible navigation rail", "Use the inset variant alongside a content panel. Enable peekable so a collapsed rail can temporarily expand on hover or keyboard focus. Mark the current route with active.",
      `<Sidebar aria-label="Documentation" variant="inset" collapsible peekable>
  <SidebarGroup label="Components" collapsible>
    <SidebarTree>
      <li><SidebarItem href="#/components/sidebar" active>Sidebar</SidebarItem></li>
      <li><SidebarItem href="#/components/tabs">Tabs</SidebarItem></li>
    </SidebarTree>
  </SidebarGroup>
</Sidebar>`,
      <Sidebar aria-label="Documentation" variant="inset" collapsible peekable className="h-48" containerClassName="h-48 [--sato-sidebar-width:12rem]"><SidebarGroup label="Components" collapsible><SidebarTree><li><SidebarItem href={componentUrl("Sidebar")} active>Sidebar</SidebarItem></li><li><SidebarItem href={componentUrl("Tabs")}>Tabs</SidebarItem></li></SidebarTree></SidebarGroup></Sidebar>),
    example("Standard and floating sidebars", "Use sidebar for navigation that shares the edge of a layout. Use floating when the navigation panel sits inside a surface and needs its own outline.",
      `<Sidebar aria-label="Standard navigation" variant="sidebar">
  <SidebarItem href="#/components/tabs">Tabs</SidebarItem>
</Sidebar>

<Sidebar aria-label="Floating navigation" variant="floating">
  <SidebarItem href="#/components/tabs">Tabs</SidebarItem>
</Sidebar>`,
      <div className="flex flex-wrap gap-4"><Sidebar aria-label="Standard navigation" variant="sidebar" className="w-40"><SidebarItem href={componentUrl("Tabs")}>Tabs</SidebarItem></Sidebar><Sidebar aria-label="Floating navigation" variant="floating" className="w-40"><SidebarItem href={componentUrl("Tabs")}>Tabs</SidebarItem></Sidebar></div>),
  ],
  "Table of Contents": [
    example("Nested headings", "Use children for subsections. Tie each ID to a heading and update activeId from the current section. In this example, selecting an item moves the marker without leaving the preview.",
      `<TableOfContents activeId={activeHeading} items={[
  { id: "install", label: "Install" },
  { id: "configure", label: "Configure", children: [
    { id: "environment", label: "Environment variables" },
  ] },
]} />`, <ContentsExample />),
  ],
  Dialog: [
    example("Confirmation with an explicit exit", "Use a centered dialog for a short decision. Keep the consequence in the description and give users a clear way to cancel. Close from the confirmation action after the operation succeeds.",
      `<Dialog title="Archive project" description="Archived projects remain available in Project history."
  trigger={<Button variant="secondary">Archive project</Button>}>
  <div className="flex flex-wrap gap-2">
    <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
    <DialogClose render={<Button />}>Archive</DialogClose>
  </div>
</Dialog>`,
      <Dialog title="Archive project" description="Archived projects remain available in Project history." trigger={<Button variant="secondary">Archive project</Button>}><div className="flex flex-wrap gap-2"><DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose><DialogClose render={<Button />}>Archive</DialogClose></div></Dialog>),
    example("Dialog widths", "Choose small for brief confirmations, medium for short forms, and large when the dialog needs more room.",
      dialogSizes.map(([size, label]) => `<Dialog size="${size}" title="${label} dialog" trigger={<Button>${label}</Button>}>
  <p>Review the project details.</p>
</Dialog>`).join("\n\n"),
      <div className="flex flex-wrap gap-2">{dialogSizes.map(([size, label]) => <Dialog key={size} size={size} title={label + " dialog"} trigger={<Button>{label}</Button>}><p>Review the project details.</p></Dialog>)}</div>),
  ],
  "Layer Dialog": [
    example("Place actions in the footer", "Use the actions slot for controls that should stay available while the dialog body scrolls. Choose a wider size when the task needs room for multiple fields.",
      `<LayerDialog title="Review settings" size="lg" trigger={<Button>Review settings</Button>}
  actions={<LayerDialogClose render={<Button />}>Done</LayerDialogClose>}>
  <p>Project members can view the published release.</p>
</LayerDialog>`,
      <LayerDialog title="Review settings" size="lg" trigger={<Button>Review settings</Button>} actions={<LayerDialogClose render={<Button />}>Done</LayerDialogClose>}><p>Project members can view the published release.</p></LayerDialog>),
    example("Widths and desktop alignment", "Layer Dialog supports small, medium, and large widths. Center is the default desktop alignment. Use top alignment when a longer panel should start near the top of the viewport.",
      layerDialogLayouts.map(({ size, verticalAlign, label }) => `<LayerDialog size="${size}" verticalAlign="${verticalAlign}" title="${label}" trigger={<Button>${label}</Button>}>
  <p>Review the project settings.</p>
</LayerDialog>`).join("\n\n"),
      <div className="flex flex-wrap gap-2">{layerDialogLayouts.map(({ size, verticalAlign, label }) => <LayerDialog key={size} size={size} verticalAlign={verticalAlign} title={label} trigger={<Button>{label}</Button>}><p>Review the project settings.</p></LayerDialog>)}</div>),
  ],
  Sheet: [
    example("Side panels", "Use a right sheet for details or filters beside the current page. Use a left sheet for navigation or tools that belong on that edge. Headers and footer actions stay available while the body scrolls.",
      `<Sheet side="right" title="Project details" trigger={<Button>Project details</Button>}
  actions={<SheetClose render={<Button />}>Done</SheetClose>}>
  <p>The Studio project is available to your team.</p>
</Sheet>

<Sheet side="left" title="Workspace navigation" trigger={<Button>Browse workspace</Button>}>
  <Link href="#/playground">Playground</Link>
</Sheet>`,
      <div className="flex flex-wrap gap-2">
        <Sheet side="right" title="Project details" trigger={<Button>Project details</Button>} actions={<SheetClose render={<Button />}>Done</SheetClose>}>
          <p>The Studio project is available to your team.</p>
        </Sheet>
        <Sheet side="left" title="Workspace navigation" trigger={<Button>Browse workspace</Button>}>
          <Link href="#/playground">Playground</Link>
        </Sheet>
      </div>),
    example("Top and bottom sheets", "Use a bottom sheet for short actions that benefit from the full viewport width. Use a top sheet for a panel connected to controls at the top of the page.",
      `<Sheet side="bottom" title="Quick actions" trigger={<Button>Quick actions</Button>}>
  <Link href="#/components/clipboard-text">Copy project details</Link>
</Sheet>

<Sheet side="top" title="Workspace notices" trigger={<Button>View notices</Button>}>
  <p>Your workspace is up to date.</p>
</Sheet>`,
      <div className="flex flex-wrap gap-2">
        <Sheet side="bottom" title="Quick actions" trigger={<Button>Quick actions</Button>}>
          <Link href="#/components/clipboard-text">Copy project details</Link>
        </Sheet>
        <Sheet side="top" title="Workspace notices" trigger={<Button>View notices</Button>}>
          <p>Your workspace is up to date.</p>
        </Sheet>
      </div>),
  ],
  Popover: [
    example("Contextual settings", "Anchor a small panel near its trigger for quick tasks. Set align to keep it aligned to the start of a trigger in a toolbar.",
      `<Popover title="View options" side="bottom" align="start" spacing="compact"
  trigger={<Button variant="secondary">View options</Button>}>
  <Checkbox label="Show archived projects" />
</Popover>`,
      <Popover title="View options" side="bottom" align="start" spacing="compact" trigger={<Button variant="secondary">View options</Button>}><Checkbox label="Show archived projects" /></Popover>),
    example("Placement and alignment", "Choose the side and alignment that fit the trigger. Inline start and inline end follow writing direction. The positioner may flip a panel to keep it in view.",
      placements.map(({ side, align, label }) => `<Popover title="${label}" side="${side}" align="${align}" spacing="comfortable"
  trigger={<Button variant="secondary">${label}</Button>}>
  Project settings
</Popover>`).join("\n\n"),
      <div className="flex flex-wrap justify-center gap-2">{placements.map(({ side, align, label }) => <Popover key={side} title={label} side={side} align={align} spacing="comfortable" trigger={<Button variant="secondary">{label}</Button>}>Project settings</Popover>)}</div>),
  ],
  Tooltip: [
    example("Explain an icon action", "Keep tooltip text short and supplemental. Give the trigger its own accessible name, then use the tooltip to explain the action on hover or keyboard focus.",
      `import { RiAddLine } from "@remixicon/react";

<TooltipProvider>
  <Tooltip side="top" trigger={<Button size="icon" aria-label="Add project"><RiAddLine /></Button>}>
    Create a project in this workspace
  </Tooltip>
</TooltipProvider>`,
      <TooltipProvider><Tooltip side="top" trigger={<Button size="icon" aria-label="Add project"><RiAddLine /></Button>}>Create a project in this workspace</Tooltip></TooltipProvider>),
    example("Placement and spacing", "Use comfortable spacing for a slightly longer label. Choose an explicit side when the surrounding layout needs it, or use an inline side that follows writing direction.",
      `<TooltipProvider>
${placements.map(({ side, align, label }) => `  <Tooltip side="${side}" align="${align}" spacing="comfortable" trigger={<Button>${label}</Button>}>
    View project information
  </Tooltip>`).join("\n")}
</TooltipProvider>`,
      <TooltipProvider><div className="flex flex-wrap justify-center gap-2">{placements.map(({ side, align, label }) => <Tooltip key={side} side={side} align={align} spacing="comfortable" trigger={<Button>{label}</Button>}>View project information</Tooltip>)}</div></TooltipProvider>),
  ],
  "Dropdown Menu": [
    example("Commands and persistent choices", "Use a checkbox item for a setting that can stay on or off. Style destructive commands with the danger tone, and leave unavailable commands visible but disabled.",
      `<DropdownMenu trigger={<Button variant="secondary">Project actions</Button>}>
  <DropdownMenuCheckboxItem defaultChecked>Bookmark</DropdownMenuCheckboxItem>
  <DropdownMenuItem tone="danger" disabled>Delete</DropdownMenuItem>
</DropdownMenu>`,
      <DropdownMenu trigger={<Button variant="secondary">Project actions</Button>}><DropdownMenuCheckboxItem defaultChecked>Bookmark</DropdownMenuCheckboxItem><DropdownMenuItem tone="danger" disabled>Delete</DropdownMenuItem></DropdownMenu>),
    example("Menu width and exclusive settings", "Use fit for a menu sized to its contents, or trigger to make it at least as wide as its button. Use radio items for choices that are mutually exclusive.",
      `<DropdownMenu width="fit" trigger={<Button>Fit menu</Button>}>
  <DropdownMenuItem>Open project</DropdownMenuItem>
</DropdownMenu>

<DropdownMenu width="trigger" trigger={<Button className="min-w-56">Choose project layout</Button>}>
  <DropdownMenuRadioGroup defaultValue="grid">
    <DropdownMenuRadioItem value="grid">Grid view</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="list">List view</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenu>`,
      <div className="flex flex-wrap gap-2">
        <DropdownMenu width="fit" trigger={<Button>Fit menu</Button>}><DropdownMenuItem>Open project</DropdownMenuItem></DropdownMenu>
        <DropdownMenu width="trigger" trigger={<Button className="min-w-56">Choose project layout</Button>}>
          <DropdownMenuRadioGroup defaultValue="grid"><DropdownMenuRadioItem value="grid">Grid view</DropdownMenuRadioItem><DropdownMenuRadioItem value="list">List view</DropdownMenuRadioItem></DropdownMenuRadioGroup>
        </DropdownMenu>
      </div>),
    example("Position a menu beside its trigger", "Align a menu to a trigger edge in a toolbar or a narrow rail. The menu can flip to fit the viewport.",
      placements.map(({ side, align, label }) => `<DropdownMenu side="${side}" align="${align}" trigger={<Button>${label}</Button>}>
  <DropdownMenuItem>Open project</DropdownMenuItem>
</DropdownMenu>`).join("\n\n"),
      <div className="flex flex-wrap justify-center gap-2">{placements.map(({ side, align, label }) => <DropdownMenu key={side} side={side} align={align} trigger={<Button>{label}</Button>}><DropdownMenuItem>Open project</DropdownMenuItem></DropdownMenu>)}</div>),
  ],
  "Command Palette": [
    example("Group and find commands", "Use group labels to make commands easier to scan and keywords to support alternate search terms. Search for “preferences” to find the project settings example.",
      `<CommandPalette trigger={<Button>Find a command</Button>} items={[
  {
    id: "settings",
    label: "Open settings",
    group: "Project",
    keywords: ["preferences"],
    onSelect: () => { window.location.hash = "#/components/layer-dialog"; },
  },
]} />`,
      <CommandPalette trigger={<Button>Find a command</Button>} items={[{ id: "settings", label: "Open settings", group: "Project", keywords: ["preferences"], onSelect: () => { window.location.hash = componentUrl("Layer Dialog"); } }]} />),
    example("Palette sizes and no results", "The palette shares the small, medium, and large dialog widths. Set an empty message that explains what the user can do when nothing matches.",
      dialogSizes.map(([size, label]) => `<CommandPalette size="${size}" trigger={<Button>${label} palette</Button>}
  items={[]} emptyMessage="No matching project commands." />`).join("\n\n"),
      <div className="flex flex-wrap gap-2">{dialogSizes.map(([size, label]) => <CommandPalette key={size} size={size} trigger={<Button>{label} palette</Button>} items={[]} emptyMessage="No matching project commands." />)}</div>),
  ],
  Banner: [
    example("Match the tone to the message", "Use neutral or info for general guidance, success for completed work, warning when attention is needed, and danger when something failed.",
      `<Banner>Only project members can edit settings.</Banner>
<Banner tone="info">A new version is available.</Banner>
<Banner tone="success">Project saved.</Banner>
<Banner tone="warning">Your session expires soon.</Banner>
<Banner tone="danger">The update failed.</Banner>`,
      <div className="grid w-full max-w-96 gap-2"><Banner>Only project members can edit settings.</Banner><Banner tone="info">A new version is available.</Banner><Banner tone="success">Project saved.</Banner><Banner tone="warning">Your session expires soon.</Banner><Banner tone="danger">The update failed.</Banner></div>),
  ],
  Toast: [
    example("Notification tones", "Choose neutral for routine updates, info for announcements, success for completed work, warning for something that needs attention, and error for failures. Trigger several notifications to see the stack. These examples stay visible until dismissed.",
      `import { Button, Toast, useToastManager } from "sato-ui";

const messages = ${JSON.stringify(toastMessages, null, 2)};

function ToastActions() {
  const toast = useToastManager();
  return Object.entries(messages).map(([type, title]) => (
    <Button key={type} variant="secondary"
      onClick={() => toast.add({ title, type, timeout: 0 })}>
      {type[0].toUpperCase() + type.slice(1)}
    </Button>
  ));
}

<Toast layout="stacked"><ToastActions /></Toast>`,
      <Toast layout="stacked"><ToastToneButtons /></Toast>),
    example("Anchored notification with an action", "Anchor a toast to the control that triggered it when the feedback belongs near that action. Set actionProps to provide an optional follow-up button. This example uses the default timeout.",
      `import { Button, Toast, useToastManager } from "sato-ui";

function ArchiveAction() {
  const toast = useToastManager();

  return <Button onClick={(event) => {
    const id = toast.add({
      title: "Project archived",
      description: "You can restore it from the archive.",
      type: "success",
      positionerProps: { anchor: event.currentTarget, side: "bottom", sideOffset: 8 },
      actionProps: { children: "Dismiss", onClick: () => toast.close(id) },
    });
  }}>Archive project</Button>;
}

<Toast layout="anchored"><ArchiveAction /></Toast>`,
      <Toast layout="anchored"><AnchoredToastAction /></Toast>),
  ],
  Loader: [
    example("Loading indicators by size", "Choose a size that fits the surrounding control or region. Give each loader a status label that says what is loading.",
      `<Loader size="sm" label="Loading projects" />
<Loader size="md" label="Loading updates" />
<Loader size="lg" label="Loading report" />`,
      <div className="flex items-center gap-4"><Loader size="sm" label="Loading projects" /><Loader size="md" label="Loading updates" /><Loader size="lg" label="Loading report" /></div>),
  ],
  "Skeleton Line": [
    example("Reserve space for incoming text", "Match the sizes and widths of the eventual content so the layout shifts less. The placeholder itself is decorative. Announce loading on the containing region when needed.",
      `<div aria-busy="true" className="grid gap-2">
  <SkeletonLine size="lg" className="w-3/4" />
  <SkeletonLine size="md" />
  <SkeletonLine size="sm" className="w-1/2" />
</div>`,
      <div aria-busy="true" className="grid w-full max-w-72 gap-2"><SkeletonLine size="lg" className="w-3/4" /><SkeletonLine size="md" /><SkeletonLine size="sm" className="w-1/2" /></div>),
  ],
  Empty: [
    example("Offer a next step", "Explain why the area is empty, then include an action if users can resolve it. Keep the heading clear even when you omit the description.",
      `<Empty heading="No releases yet" description="Publish a release to see it here.">
  <Link href="#/components/dialog">See the publish example</Link>
</Empty>`,
      <Empty heading="No releases yet" description="Publish a release to see it here."><Link href={componentUrl("Dialog")}>See the publish example</Link></Empty>),
  ],
  Avatar: [
    example("Initials and custom fallback", "When an image is absent or fails to load, the avatar uses initials from alt. Pass fallback for a custom label or symbol and keep alt set to the person’s name.",
      `<Avatar size="sm" alt="Avery Patel" />
<Avatar size="md" alt="Harper" />
<Avatar size="lg" alt="Morgan Lee" fallback="M" />`,
      <div className="flex items-center gap-3"><Avatar size="sm" alt="Avery Patel" /><Avatar size="md" alt="Harper" /><Avatar size="lg" alt="Morgan Lee" fallback="M" /></div>),
    example("Image and load failure", "Supply a profile image when one is available. The fallback remains visible while the image loads and appears again if the image fails.",
      `<Avatar alt="Sato UI" src="/sato.svg" />
<Avatar alt="Morgan Lee" src="data:image/png,invalid" />`,
      <div className="flex items-center gap-3"><Avatar alt="Sato UI" src={new URL("../public/sato.svg", import.meta.url).href} /><Avatar alt="Morgan Lee" src="data:image/png,invalid" /></div>),
  ],
  Badge: [
    badgeExamples("Status and emphasis", "Use semantic colors for states people need to recognize. Pair each color with a clear label. Use outline or beta for category and release-stage labels.", [
      ["primary", "Featured"], ["secondary", "New"], ["success", "Published"], ["warning", "Needs review"],
      ["error", "Failed"], ["info", "Scheduled"], ["outline", "Internal"], ["beta", "Experimental"],
    ]),
    badgeExamples("Category colors", "Use the color palette to distinguish tags, teams, or environments when the color carries no status meaning. Keep the same color for a category wherever it appears.", [
      ["neutral", "Shared"], ["neutral-subtle", "Draft"], ["red", "Edge"], ["orange", "Storage"], ["green", "Compute"],
      ["teal", "Network"], ["teal-subtle", "Internal tools"], ["blue", "Platform"], ["purple", "Design"], ["inverted", "Featured"],
    ]),
    badgeExamples("Dot indicators", "Use a dot when a filled badge would draw too much attention. The dot appearance supports success, warning, error, and neutral. The text still states the status directly.", [
      ["success", "Operational"], ["warning", "Degraded"], ["error", "Offline"], ["neutral", "Unknown"],
    ], "dot"),
    example("With an icon or link", "Use an icon in a filled badge when it reinforces the label. Wrap the badge in a link when it leads somewhere, such as a filtered view or documentation.",
      `import { RiCheckLine } from "@remixicon/react";

<Badge icon={RiCheckLine} variant="success">Reviewed</Badge>
<Link href="#/sections/content" variant="subtle">
  <Badge variant="outline">Browse content</Badge>
</Link>`,
      <div className="flex flex-wrap items-center gap-2"><Badge icon={RiCheckLine} variant="success">Reviewed</Badge><Link href={sectionUrl("Content")} variant="subtle"><Badge variant="outline">Browse content</Badge></Link></div>),
    example("Tones and low-emphasis styles", "Filled and ghost badges accept a tone for semantic color. Destructive is an alias for the error style.",
      `<Badge variant="filled" tone="neutral">Draft</Badge>
<Badge variant="filled" tone="accent">Featured</Badge>
<Badge variant="filled" tone="success">Published</Badge>
<Badge variant="ghost" tone="warning">Needs review</Badge>
<Badge variant="ghost" tone="danger">Offline</Badge>
<Badge variant="destructive">Failed</Badge>`,
      <div className="flex flex-wrap gap-2"><Badge variant="filled" tone="neutral">Draft</Badge><Badge variant="filled" tone="accent">Featured</Badge><Badge variant="filled" tone="success">Published</Badge><Badge variant="ghost" tone="warning">Needs review</Badge><Badge variant="ghost" tone="danger">Offline</Badge><Badge variant="destructive">Failed</Badge></div>),
  ],
  Background: backgroundExamples,
  Bento: [
    example("Mixed tile sizes", "Pair a two-row tile with smaller tiles and a wide tile beneath them.",
      bentoExampleSource.trimEnd(), <BentoExample />),
  ],
  Card: [
    example("Layered card with actions", "Keep the heading and its action on the outer frame. Use the inset panel for the main content and the footer for supporting information.",
      `<Card heading="Project activity" description="This week"
  actions={<Link href="#/sections/data-display">View data</Link>}
  footer="Updated today">
  <strong>3 active projects</strong>
</Card>`,
      <Card className="w-full max-w-96" heading="Project activity" description="This week" actions={<Link href={sectionUrl("Data display")}>View data</Link>} footer="Updated today"><strong>3 active projects</strong></Card>),
    example("Alternative surfaces", "Use outline for a simple container, elevated when it needs to stand out from surrounding content, and recessed for content that sits deeper in the layout.",
      `<Card variant="outline">Outline</Card>
<Card variant="elevated">Elevated</Card>
<Card variant="recessed">Recessed</Card>`,
      <div className="grid w-full gap-2 sm:grid-cols-3"><Card variant="outline">Outline</Card><Card variant="elevated">Elevated</Card><Card variant="recessed">Recessed</Card></div>),
    example("KPI card", "Pair the metric label with its reporting period, then show the value and its comparison in the body.",
      `import { Card } from "sato-ui";

<Card variant="outline" className="w-full max-w-80" heading="Monthly revenue" description="June 2026">
  <p className="text-3xl font-semibold tabular-nums text-sato-ink-strong">$24,680</p>
  <p className="mt-1 text-sm text-sato-ink-subtle">Up 12% from May</p>
</Card>`,
      <Card variant="outline" className="w-full max-w-80" heading="Monthly revenue" description="June 2026">
        <p className="text-3xl font-semibold tabular-nums text-sato-ink-strong">$24,680</p>
        <p className="mt-1 text-sm text-sato-ink-subtle">Up 12% from May</p>
      </Card>),
    example("Product card", "Group the product name and category in the header, and give the price and availability their own row.",
      `import { Badge, Card } from "sato-ui";

<Card variant="elevated" className="w-full max-w-80" heading="Studio Icons" description="Digital download">
  <p>120 editable icons for dashboards and apps.</p>
  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
    <strong className="text-lg text-sato-ink-strong">$24</strong>
    <Badge variant="filled" tone="success">Available now</Badge>
  </div>
</Card>`,
      <Card variant="elevated" className="w-full max-w-80" heading="Studio Icons" description="Digital download">
        <p>120 editable icons for dashboards and apps.</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <strong className="text-lg text-sato-ink-strong">$24</strong>
          <Badge variant="filled" tone="success">Available now</Badge>
        </div>
      </Card>),
    example("Project summary card", "Show status alongside the project heading and use the footer for the next milestone.",
      `import { Badge, Card } from "sato-ui";

<Card className="w-full max-w-80" heading="Billing redesign" description="Platform team"
  actions={<Badge variant="filled" tone="accent">In progress</Badge>}
  footer="Next milestone: design review on June 18">
  <p className="font-medium text-sato-ink-strong">6 of 8 tasks complete</p>
  <p className="mt-1 text-sato-ink-subtle">The team is reviewing the checkout flow.</p>
</Card>`,
      <Card className="w-full max-w-80" heading="Billing redesign" description="Platform team"
        actions={<Badge variant="filled" tone="accent">In progress</Badge>}
        footer="Next milestone: design review on June 18">
        <p className="font-medium text-sato-ink-strong">6 of 8 tasks complete</p>
        <p className="mt-1 text-sato-ink-subtle">The team is reviewing the checkout flow.</p>
      </Card>),
  ],
  "Code Highlighted": [
    example("Compact, copyable snippets", "Set the language for highlighting and use compact density for short examples. Line numbers help when the surrounding text refers to a particular line.",
      `<CodeHighlighted language="json" density="compact" showLineNumbers copyable
  code={'{\\n  "project": "Sato UI"\\n}'} />`,
      <CodeHighlighted className="w-full max-w-96" language="json" density="compact" showLineNumbers copyable code={'{\n  "project": "Sato UI"\n}'} />),
    example("Language and comfortable density", "Use the default comfortable density for multiline samples. Choose text for plain output or the language matching the snippet when you want syntax highlighting.",
      `<CodeHighlighted language="text" density="comfortable" code="Project built successfully" />
<CodeHighlighted language="javascript" code="const count = 3;" />
<CodeHighlighted language="typescript" code="const count: number = 3;" />`,
      <div className="grid w-full min-w-0 max-w-96 gap-3"><CodeHighlighted language="text" density="comfortable" code="Project built successfully" /><CodeHighlighted language="javascript" code="const count = 3;" /><CodeHighlighted language="typescript" code="const count: number = 3;" /></div>),
  ],
  Collapsible: [
    example("Start with details visible", "Use defaultOpen to start expanded while still allowing users to hide the details. Elevated gives the disclosure more separation from nearby content.",
      `<Collapsible trigger="Project details" tone="elevated" defaultOpen>
  Your team can view this project.
</Collapsible>`,
      <Collapsible className="max-w-80" trigger="Project details" tone="elevated" defaultOpen>Your team can view this project.</Collapsible>),
    example("Base tone and a closed starting state", "The base tone fits inline details. Leave defaultOpen unset when the content should stay hidden until the user asks for it.",
      `<Collapsible trigger="Release details" tone="base">
  This release is visible to your team.
</Collapsible>`,
      <Collapsible className="max-w-80" trigger="Release details" tone="base">This release is visible to your team.</Collapsible>),
  ],
  Kbd: [
    example("Key groups and action labels", "Use Kbd for one key and KbdGroup for keys pressed together. The labels describe a shortcut. The application handles the actual key event.",
      `<Kbd>Esc</Kbd>
<KbdGroup aria-label="Command K"><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
<Button variant="secondary">Accept <Kbd>↵</Kbd></Button>`,
      <div className="flex flex-wrap items-center gap-3"><Kbd>Esc</Kbd><KbdGroup aria-label="Command K"><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup><Button variant="secondary">Accept <Kbd>↵</Kbd></Button></div>),
  ],
  Table: [
    example("Compact rows with a caption", "Use compact density for short values and stripes to help track rows across columns. Give the table a caption. Hide it visually when the surrounding heading already identifies the table.",
      `<Table density="compact" striped>
  <caption className="sr-only">Projects</caption>
  <thead><tr><th scope="col">Project</th><th scope="col">Status</th></tr></thead>
  <tbody>
    <tr><td>Studio</td><td>Active</td></tr>
    <tr><td>Archive</td><td>Draft</td></tr>
  </tbody>
</Table>`,
      <Table density="compact" striped wrapperClassName="max-w-96"><caption className="sr-only">Projects</caption><thead><tr><th scope="col">Project</th><th scope="col">Status</th></tr></thead><tbody><tr><td>Studio</td><td>Active</td></tr><tr><td>Archive</td><td>Draft</td></tr></tbody></Table>),
    example("Comfortable, plain rows", "The default comfortable density gives each row more room. Use plain rows when the row separators are enough to scan the data.",
      `<Table density="comfortable" striped={false}>
  <caption>Recent activity</caption>
  <thead><tr><th scope="col">Project</th><th scope="col">Activity</th></tr></thead>
  <tbody><tr><td>Studio</td><td>Published a release</td></tr></tbody>
</Table>`,
      <Table density="comfortable" striped={false} wrapperClassName="max-w-96"><caption>Recent activity</caption><thead><tr><th scope="col">Project</th><th scope="col">Activity</th></tr></thead><tbody><tr><td>Studio</td><td>Published a release</td></tr></tbody></Table>),
  ],
  Chart: [
    example("Horizontal bars for ranked categories", "Use horizontal bars for comparisons with long labels. The shared baseline makes the bars comparable, while the right column shows exact values.",
      `<Chart type="bar" title="Available requests" description="Requests per five hours"
  categoryLabel="Plan" valueLabel="Requests"
  data={[
    { label: "Starter", value: 600 },
    { label: "Standard", value: 2600 },
    { label: "Professional", value: 4800 },
    { label: "Enterprise", value: 7200 },
  ]} />`,
      <Chart type="bar" title="Available requests" description="Requests per five hours" categoryLabel="Plan" valueLabel="Requests"
        data={[{ label: "Starter", value: 600 }, { label: "Standard", value: 2600 }, { label: "Professional", value: 4800 }, { label: "Enterprise", value: 7200 }]} />),
    example("Columns for discrete values", "Use columns for categories or distinct periods. Negative and positive values share a zero baseline. Open View chart data for the exact values.",
      `<Chart type="column" title="Net projects by quarter" categoryLabel="Quarter"
  data={[
    { label: "Q1", value: 18 },
    { label: "Q2", value: -6 },
    { label: "Q3", value: 24 },
    { label: "Q4", value: 31 },
  ]} />`,
      <Chart type="column" title="Net projects by quarter" categoryLabel="Quarter"
        data={[{ label: "Q1", value: 18 }, { label: "Q2", value: -6 }, { label: "Q3", value: 24 }, { label: "Q4", value: 31 }]} />),
    example("Line and area for trends", "Use a line to emphasize the direction of change. Use an area chart when the volume relative to zero matters. Pass points in their intended order.",
      `const data = [
  { label: "Mon", value: 40 }, { label: "Tue", value: 60 },
  { label: "Wed", value: 48 }, { label: "Thu", value: 92 },
];

<Chart type="line" title="Daily visits" data={data} />
<Chart type="area" title="Daily visit volume" data={data} />`,
      <div className="grid w-full min-w-0 gap-3 sm:grid-cols-2">
        <Chart type="line" title="Daily visits" data={chartTrendData} />
        <Chart type="area" title="Daily visit volume" data={chartTrendData} />
      </div>),
    example("Donut for parts of a whole", "Use a donut for a small set of nonnegative values that make up a meaningful total. The legend provides exact values and shares alongside the colors.",
      `<Chart type="donut" title="Requests by channel"
  data={[
    { label: "API", value: 54 },
    { label: "Dashboard", value: 32 },
    { label: "Automation", value: 14 },
  ]} />`,
      <Chart type="donut" title="Requests by channel" data={[
        { label: "API", value: 54 }, { label: "Dashboard", value: 32 }, { label: "Automation", value: 14 },
      ]} />),
  ],
  "Event Calendar": [
    example("Editable calendar", "Open an event to edit, duplicate, or delete it. Press a day or time to add one. Deleting offers Undo.",
      eventCalendarSource.trimEnd(), <EventCalendarExample />),
    example("Read-only details", "Use eventDetails when people should see an event's details but not change it.",
      `<EventCalendar eventDetails defaultDate={new Date(2026, 5, 10)} events={[
  { id: "review", title: "Design review", start: new Date(2026, 5, 10, 11), end: new Date(2026, 5, 10, 12), tone: "teal" },
  { id: "offsite", title: "Team offsite", start: new Date(2026, 5, 17), end: new Date(2026, 5, 19), allDay: true, tone: "purple" },
]} />`,
      <EventCalendar className="w-full" eventDetails defaultDate={new Date(2026, 5, 10)} events={[
        { id: "review", title: "Design review", start: new Date(2026, 5, 10, 11), end: new Date(2026, 5, 10, 12), tone: "teal" },
        { id: "offsite", title: "Team offsite", start: new Date(2026, 5, 17), end: new Date(2026, 5, 19), allDay: true, tone: "purple" },
      ]} />),
    example("Week view", "Start with the week when times matter. Overlapping events share the width, and all-day events sit above the hours.",
      `<EventCalendar defaultView="week" defaultDate={new Date(2026, 5, 10)} events={[
  { id: "offsite", title: "Team offsite", start: new Date(2026, 5, 11), end: new Date(2026, 5, 13), allDay: true, tone: "purple" },
  { id: "review", title: "Design review", start: new Date(2026, 5, 10, 9), end: new Date(2026, 5, 10, 11), tone: "teal" },
  { id: "sync", title: "Sync", start: new Date(2026, 5, 10, 10), end: new Date(2026, 5, 10, 11, 30), tone: "info" },
]} />`,
      <EventCalendar className="w-full" defaultView="week" defaultDate={new Date(2026, 5, 10)} events={[
        { id: "offsite", title: "Team offsite", start: new Date(2026, 5, 11), end: new Date(2026, 5, 13), allDay: true, tone: "purple" },
        { id: "review", title: "Design review", start: new Date(2026, 5, 10, 9), end: new Date(2026, 5, 10, 11), tone: "teal" },
        { id: "sync", title: "Sync", start: new Date(2026, 5, 10, 10), end: new Date(2026, 5, 10, 11, 30), tone: "info" },
      ]} />),
    example("List view", "Start with the list when people read events in order.",
      `<EventCalendar defaultView="list" defaultDate={new Date(2026, 5, 1)} events={[
  { id: "review", title: "Design review", start: new Date(2026, 5, 10, 11), end: new Date(2026, 5, 10, 12), tone: "teal" },
  { id: "offsite", title: "Team offsite", start: new Date(2026, 5, 17), end: new Date(2026, 5, 19), allDay: true, tone: "purple" },
]} />`,
      <EventCalendar className="w-full" defaultView="list" defaultDate={new Date(2026, 5, 1)} events={[
        { id: "review", title: "Design review", start: new Date(2026, 5, 10, 11), end: new Date(2026, 5, 10, 12), tone: "teal" },
        { id: "offsite", title: "Team offsite", start: new Date(2026, 5, 17), end: new Date(2026, 5, 19), allDay: true, tone: "purple" },
      ]} />),
  ],
  Meter: [
    example("Measurements with clear units", "Use a meter for a known range, such as quota usage. Use customValue to display the units people care about, while value and max define the numeric range.",
      `<Meter label="Storage used" value={65} max={100} customValue="65 GB of 100 GB" />
<Meter label="Build minutes used" value={90} max={100} tone="warning" />`,
      <div className="grid w-full max-w-80 gap-4"><Meter label="Storage used" value={65} max={100} customValue="65 GB of 100 GB" /><Meter label="Build minutes used" value={90} max={100} tone="warning" /></div>),
    example("Semantic tones", "Match the tone to the meaning of the measurement. Pair the fill color with a clear label and numeric value so users can interpret it without relying on color.",
      Object.entries(meterTones).map(([tone, { label, value }]) => `<Meter label="${label}" value={${value}} tone="${tone}" />`).join("\n"),
      <div className="grid w-full max-w-80 gap-4">{(Object.keys(meterTones) as (keyof typeof meterTones)[]).map((tone) => <Meter key={tone} {...meterTones[tone]} tone={tone} />)}</div>),
  ],
} satisfies Record<ComponentName, readonly ComponentExample[]>;
