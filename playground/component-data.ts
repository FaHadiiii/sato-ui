import { RiCursorLine, RiInputField, RiLayoutGridLine, RiStackLine, RiNotification3Line, RiCompass3Line, RiBarChartBoxLine } from "@remixicon/react";

export interface ComponentDoc<Name extends string = string> {
  name: Name;
  exports: string;
  description: string;
  example: string;
  props: readonly (readonly [name: string, usage: string])[];
}

function doc<Name extends string>(name: Name, exports: string, description: string, example: string, params: string): ComponentDoc<Name> {
  return {
    name, exports, description, example,
    props: params.split("\n").map((line) => {
      const separator = line.indexOf(":");
      return [line.slice(0, separator), line.slice(separator + 1).trim()] as const;
    }),
  };
}

export function componentExample(component: ComponentDoc) {
  return component.example.startsWith("import ")
    ? component.example
    : `import { ${component.exports} } from "sato-ui";\n\n${component.example}`;
}

export function slug(name: string) {
  return name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const sidebarDoc = doc("Sidebar", "Sidebar, SidebarGroup, SidebarItem, SidebarTree",
  "Use Sidebar as a navigation region with expandable branches. Collapse the desktop rail with the footer control, then hover it or tab into it to peek without shifting the page.",
  `<Sidebar aria-label="Documentation" collapsible peekable>
  <SidebarGroup label="Components" collapsible>
    <SidebarTree>
      <li><SidebarItem href="#/components/button" active>Button</SidebarItem></li>
    </SidebarTree>
  </SidebarGroup>
</Sidebar>`,
  `variant: sidebar, floating, or inset. Defaults to sidebar.
collapsible / peekable: Show a rail toggle and optionally expand the collapsed rail temporarily on pointer hover or keyboard focus.
open / defaultOpen / onOpenChange: Control or initialize the expanded layout. Peeking does not change the saved open state.
containerClassName: Styles the outer rail when collapsible is enabled.
toggleLabels: Customize the accessible text for expand and collapse.
header / footer: Optional content pinned above and below the scrollable list. The list fades at its scroll edges when more items are available.
children: Links and groups in the navigation region.
aria-label: Names the navigation landmark.
SidebarGroup.label: Visible group heading.
SidebarGroup.icon: Optional decorative icon for a collapsible group. Defaults to a folder.
SidebarGroup.collapsible / defaultOpen: Enable a disclosure, initially open by default.
SidebarGroup.open / onOpenChange: Control a branch independently.
SidebarTree.children: List items under a branch. Can contain links or another collapsible group.
SidebarItem.href: Destination, including hash routes.
SidebarItem.active: Sets the current-page marker and active styling.
SidebarItem.icon: Optional decorative leading icon.`);

export const componentGroups = [
  {
    name: "Actions", Icon: RiCursorLine, description: "Buttons and copy controls.", components: [
      doc("Button", "Button", "Use a button for an action. Use its render prop to compose another interactive element when needed.", '<Button type="submit">Save</Button>',
        `variant: primary (default), secondary, ghost, or danger.
size: sm, md (default), lg, or icon.
loading: Shows progress and prevents activation.
disabled / type / onClick: Standard button behavior.
render / nativeButton: Base UI composition and native button semantics.`),
      doc("Icon Button", "Button", "Use the icon size for a square action. Supply a name when the button contains only an icon.",
        `import { RiCloseLine } from "@remixicon/react";
import { Button } from "sato-ui";

export function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <Button size="icon" aria-label="Close" onClick={onClose}>
      <RiCloseLine aria-hidden="true" />
    </Button>
  );
}`,
        `size: Set to icon.
aria-label: Required when the icon is the only content.
variant: Uses the same variants as Button.`),
      doc("Button Group", "ButtonGroup, Button, DropdownMenu, DropdownMenuItem", "Join tightly related actions into a single visual control, such as a primary action with a dropdown for alternatives.", '<ButtonGroup aria-label="Publishing"><Button>Publish</Button><Button variant="secondary">Preview</Button></ButtonGroup>',
        `orientation: horizontal (default) or vertical.
aria-label: Describes the relationship between the controls.
children: Direct button controls and compatible menu triggers; each keeps its own keyboard behavior.`),
      doc("Clipboard Text", "ClipboardText", "Show a readonly value in a field with a separate copy button.", '<ClipboardText text="project_0187" inputLabel="Project ID" />',
        `text: Displayed and copied value.
inputLabel: Accessible name of the readonly field.
labels / disabled / size: Copy action labels, availability, and size.`),
      doc("Inline Copy Text", "InlineCopyText", "Offer inline copying for identifiers or short snippets.", '<InlineCopyText>node-42</InlineCopyText>',
        `children: Plain string to display and copy.
labels: Override the copy action and status announcements.
disabled / size: Availability and size.`),
    ],
  },
  {
    name: "Inputs", Icon: RiInputField, description: "Fields, text entry, and selection controls.", components: [
      doc("Field", "Field, Input", "Connect a label, description, and error to one Sato control. The control receives its ID and accessibility attributes through Field context.", '<Field label="Project name" description="Shown to your team." error="Enter a name."><Input name="project" /></Field>',
        `label: Visible text associated with the control.
description / error: Supporting copy and validation feedback.
htmlFor: Optional explicit control ID.
children: One field-aware control, such as Input, Select, or Slider.`),
      doc("Label", "Label, Input", "Associate text with an input using matching IDs.", '<><Label htmlFor="email">Email</Label><Input id="email" /></>',
        `htmlFor: ID of the labeled control.
children: Visible label content.
className: Add layout or typography overrides.`),
      doc("Input", "Input, Field", "Use for single-line text. Field associates a label, description, and error with the input.", '<Field label="Email"><Input type="email" name="email" /></Field>',
        `type: Native input type, default text.
value / defaultValue: Controlled or initial value.
onChange: Native input change handler.
name / required / disabled: Native form and validation options.`),
      doc("File Picker", "FilePicker, Field", "Choose local files with a native input that works inside Field and submits with a form.",
        '<Field label="Attachments"><FilePicker name="attachments" accept="image/*,.pdf" multiple /></Field>',
        `accept / multiple: Set preferred file types and allow multiple selection.
name / required / disabled: Native form and validation options.
onChange: Read the selected FileList from event.currentTarget.files.`),
      doc("File Uploader", "FileUploader", "Let users choose or drop files, review the selection, and pass it to an application upload handler.",
        '<FileUploader multiple accept="image/*,.pdf" onUpload={(files) => console.log(files.length)} />',
        `variant: dropzone (default), compact, avatar, or gallery. Avatar uses a circular image picker and calls onUpload when an image is selected. Gallery displays image thumbnails.
accept / multiple: Limit selected and dropped files by type and allow more than one file. Avatar and gallery default to image/*.
maxSize: Optional size limit per file in bytes.
description: Optional supporting text in the drop area.
defaultFiles: Optionally populate the initial selection with local File objects.
onUpload: Receives the selected files when the user presses Upload, or immediately after a valid avatar selection. The app handles the transfer.
uploading / disabled: Prevent selection, removal, and repeat upload while busy or disabled.
label / uploadLabel: Customize the chooser and upload button labels.`),
      doc("Input Area", "InputArea, Field", "Use a resizable text area for longer responses.", '<Field label="Notes"><InputArea rows={4} /></Field>',
        `rows: Initial number of visible lines, default 3.
value / defaultValue: Controlled or initial text.
onChange / name / disabled: Native textarea props.`),
      doc("WYSIWYG", "Wysiwyg", "Edit formatted text with a keyboard-accessible toolbar and save the result as HTML.",
        `<Wysiwyg aria-label="Project notes" name="notes"
  defaultValue="<p>Draft your <strong>project notes</strong> here.</p>"
  placeholder="Write your project notes…" />`,
        `value / defaultValue: Controlled or initial HTML content. The editor keeps formatting supported by its schema.
onValueChange: Receives the updated HTML as the document changes.
name / form: Submit the current HTML through a hidden field, optionally associated with an external form.
readOnly / disabled: Display content without editing. A disabled editor is skipped on form submission.
placeholder: Hint shown when an editable document is empty.
aria-label / aria-labelledby: Accessible name. A surrounding Field can supply its label.
children: Compose WysiwygToolbar, WysiwygToolbarButton, WysiwygToolbarSeparator, and WysiwygContent to replace the default layout.`),
      doc("Input Group", "InputGroup, InputGroupTrigger, Field", "Attach contextual icons or text to a single-line input or a search trigger.", '<InputGroup leading="@" aria-label="Username" name="username" />',
        `leading / trailing: Content beside the input.
value / defaultValue / onChange: Native input value props.
className: Styles the group wrapper.`),
      doc("Password Input", "PasswordInput, Field", "Pair a masked password entry with a visibility toggle.", '<Field label="Password"><PasswordInput autoComplete="current-password" /></Field>',
        `name / required / disabled: Native form props.
autoComplete: Use current-password or new-password as appropriate.
value / defaultValue / onChange: Standard input state.`),
      doc("Checkbox", "Checkbox", "Use for an independent on/off choice or a partially selected group.", '<Checkbox label="Include archived" defaultChecked />',
        `label: Visible label for the checkbox.
checked / defaultChecked: Controlled or initial state.
onCheckedChange: Receives the next checked state and event details.
disabled / indeterminate / name: Availability, mixed state, and form name.`),
      doc("Radio", "Radio, RadioGroup", "Use a RadioGroup when exactly one choice can be selected.", '<RadioGroup aria-label="Region" defaultValue="auto"><Radio value="auto" label="Auto" /><Radio value="manual" label="Manual" /></RadioGroup>',
        `RadioGroup.value / defaultValue: Selected or initial choice.
RadioGroup.onValueChange: Reports the new choice.
Radio.value / label / disabled: Choice identity, displayed label, and availability.`),
      doc("Switch", "Switch", "Use for a setting that takes effect immediately.", '<Switch aria-label="Notifications" defaultChecked />',
        `size: sm, md (default), or lg.
checked / defaultChecked: Controlled or initial state.
onCheckedChange: Receives the next state and event details.
disabled / name: Availability and form name.`),
      doc("Select", "Select, Field", "Use for a fixed list when users select one option.", '<Field label="Region"><Select options={[{ value: "auto", label: "Auto" }]} placeholder="Choose a region" /></Field>',
        `options: Array of value, label, and optional disabled.
value / defaultValue: Selected option value or null.
onValueChange: Receives the selected value or null.
placeholder / disabled / name: Empty prompt, availability, and form name.`),
      doc("Combobox", "Combobox, Field", "Use a searchable list when the result must come from existing options.", '<Field label="Framework"><Combobox options={[{ value: "react", label: "React" }]} /></Field>',
        `options: Array of value, label, and optional disabled.
value / defaultValue: Selected option value or null.
onValueChange: Receives the selected value or null.
placeholder / emptyMessage / disabled: Search prompt, empty feedback, and availability.`),
      doc("Autocomplete", "Autocomplete, Field", "Suggest matching values while still accepting text outside the suggestions.", '<Field label="City"><Autocomplete options={[{ value: "kl", label: "Kuala Lumpur" }]} /></Field>',
        `options: Array of value, label, and optional disabled.
value / defaultValue / onValueChange: Control or listen to the input text.
onSelect: Receives the chosen suggestion.
placeholder / emptyMessage / width: Configure the search prompt, empty feedback, and popup width.`),
      doc("Date Picker", "DatePicker", "Display an inline calendar with selection feedback. Use the month and year dropdowns to jump directly to a date.", '<DatePicker mode="range" aria-label="Travel dates" />',
        `mode: single (default), multiple, or range.
selected / defaultSelected / onChange: Date, date array, or range with from and optional to according to mode.
month / defaultMonth / onMonthChange: Control, initialize, or listen to the first visible month.
numberOfMonths: Number of consecutive months to display.
min / max / isDateDisabled / disabled: Date bounds and availability. The month chooser respects min and max.
minSelected / maxSelected: Number of dates allowed in multiple mode.
minNights / maxNights / excludeDisabled: Range length in nights and whether a range may cross an unavailable date.
footer: Guidance, selection counts, or custom preset actions.
dayMarker: Mark a day with small decorative content, such as a dot, and a label read after the date. Return undefined for unmarked days.
locale / weekStartsOn / labels: Localize calendar dates, weekday order, and navigation controls.`),
      doc("Slider", "Slider", "Select a value on a segmented track. An array renders multiple thumbs.", '<Slider label="Gain" min={0} max={100} defaultValue={45} showValue />',
        `min / max / step: Range and increment.
value / defaultValue: Numeric value or ordered array.
onValueChange / onValueCommitted: Live updates and committed changes.
label / showValue / getThumbLabel: Visible label, value readout, and accessible names for thumbs.
orientation / disabled / name: Layout, availability, and form name.`),
      doc("Tag Input", "TagInput, Field", "Enter multiple short labels. Enter or comma commits the draft, and Backspace can remove the last tag.", '<Field label="Tags"><TagInput name="tags" defaultValue={["design"]} /></Field>',
        `value / defaultValue / onValueChange: Control the tag list.
maxTags: Maximum number of tags.
removeLabel: Accessible label factory for each remove control.
name: Submits one entry per committed tag.
disabled / readOnly / required: Input availability and validation.`),
    ],
  },
  {
    name: "Navigation", Icon: RiCompass3Line, description: "Move between views, pages, and sections.", components: [
      doc("Link", "Link", "Use a link for destinations and references.", '<Link href="/docs">Read the docs</Link>',
        `href: Navigation target.
variant: default (underlined) or subtle.
target / rel / aria-current: Native anchor options.`),
      doc("Tabs", "Tabs", "Offer a small list of peer views. Use the value callback to switch the associated content.", '<Tabs aria-label="Language" tabs={[{ value: "python", label: "Python" }, { value: "curl", label: "cURL" }]} />',
        `tabs: Array of value, label, optional disabled and className.
value / defaultValue / onValueChange: Controlled or initial active value and updates.
variant / size: segmented or underline; sm or md.
activateOnFocus: Select the focused tab while arrowing through the tab list.
listClassName / indicatorClassName: Style the list and its selection indicator.`),
      doc("Breadcrumbs", "Breadcrumbs", "Show the path back to parent pages.", '<Breadcrumbs items={[{ label: "Projects", href: "/projects" }, { label: "Settings" }]} />',
        `items: Ordered label and optional href pairs. The final item is the current page.
aria-label: Override the navigation landmark name.`),
      doc("Pagination", "Pagination", "Move through a known number of pages. Keep the current page in application state.",
        `import { useState } from "react";
import { Pagination } from "sato-ui";

export function ProjectPagination() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
}`,
        `page / pageCount: Current one-based page and total pages.
onPageChange: Receives the requested page.
labels: Override previous, next, or individual page labels.`),
      sidebarDoc,
      doc("Table of Contents", "TableOfContents", "Link to headings within the current document. Set activeId from the current section if available.", '<TableOfContents activeId="setup" items={[{ id: "setup", label: "Setup" }]} />',
        `items: Heading id, label, optional custom href, and nested children.
activeId: Marks the current location.
aria-label: Override the navigation landmark name.`),
      doc("Stepper", "Stepper", "Show the current stage of an ordered workflow and which stages are complete.",
        `<Stepper aria-label="Workspace setup" value="review" steps={[
  { value: "details", label: "Details" },
  { value: "review", label: "Review", description: "Check your setup." },
]} />`,
        `steps: Ordered items with a unique value and label, plus optional description and disabled state.
value: The current step value. Earlier steps are shown as complete.
variant: Numbered, dots, segments, or progress. Defaults to numbered.
orientation: Horizontal by default. Numbered and dots also support vertical.
onValueChange: Make steps selectable and handle requests to change the current value. Omit it for display-only steps. The progress variant is display-only.
aria-label: Name the workflow for assistive technologies.`),
      doc("Navbar", "Navbar, NavbarItem, NavbarLink, NavbarMenu",
        "Use a horizontal navigation landmark with direct links and dropdown panels for related destinations.",
        `<Navbar aria-label="Main navigation">
  <NavbarMenu label="Products">
    <NavbarLink href="/components" description="Browse reusable interface components.">Components</NavbarLink>
    <NavbarLink href="/blocks" description="Start with a complete layout.">Blocks</NavbarLink>
  </NavbarMenu>
  <NavbarItem><NavbarLink href="/docs" active>Docs</NavbarLink></NavbarItem>
</Navbar>`,
        `brand / actions: Optional content before and after the navigation list.
align: Align dropdown panels to the active trigger.
value / defaultValue / onValueChange: Control which menu is open or set the initial menu.
NavbarItem: Wrap a direct link in the navigation list.
NavbarMenu.label: Trigger text. Pass a unique value when controlling the open menu.
NavbarMenu.children / className: Compose dropdown content and set its width or layout.
NavbarLink.href / active: Destination and current-page marker.
NavbarLink.icon / description: Optional decorative icon and supporting text.
NavbarLink.closeOnClick: Close the panel after selecting a link. Defaults to true.`),
    ],
  },
  {
    name: "Overlays", Icon: RiStackLine, description: "Floating menus, contextual help, and modal tasks.", components: [
      doc("Dialog", "Dialog, DialogClose, Button, Field, Input", "Use a modal for a focused task with a named heading.",
        `import { useState, type FormEvent } from "react";
import { Button, Dialog, DialogClose, Field, Input } from "sato-ui";

export function PublishDialog({ onPublish }: { onPublish: (name: string) => void }) {
  const [open, setOpen] = useState(false);

  function publishRelease(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!name) return;

    onPublish(name);
    setOpen(false);
  }

  return (
    <Dialog
      title="Publish project"
      description="Make this release available to your team."
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="secondary">Publish project</Button>}
    >
      <form onSubmit={publishRelease}>
        <Field label="Release name"><Input name="name" required /></Field>
        <DialogClose render={<Button type="button" variant="secondary" />}>Cancel</DialogClose>
        <Button type="submit">Publish</Button>
      </form>
    </Dialog>
  );
}`,
        `title / description: Accessible dialog heading and optional description.
trigger: Focusable element that opens the dialog.
open / defaultOpen / onOpenChange: Modal state.
size / closeLabel: Width preset and accessible close label.
initialFocus / finalFocus: Base UI focus targets.`),
      doc("Layer Dialog", "LayerDialog, LayerDialogClose, Button, Field, Input", "Use for a task that benefits from a distinct header and action footer.",
        `import { useId, useState, type FormEvent } from "react";
import { Button, Field, Input, LayerDialog, LayerDialogClose } from "sato-ui";

export function ProjectSettings({ onSave }: { onSave: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const formId = useId();

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!name) return;

    onSave(name);
    setOpen(false);
  }

  return (
    <LayerDialog
      title="Project settings"
      description="Edit your project details."
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="secondary">Open settings</Button>}
      actions={
        <>
          <LayerDialogClose render={<Button type="button" variant="secondary" />}>
            Cancel
          </LayerDialogClose>
          <Button type="submit" form={formId}>Save changes</Button>
        </>
      }
    >
      <form id={formId} onSubmit={saveSettings}>
        <Field label="Project name"><Input name="name" required /></Field>
      </form>
    </LayerDialog>
  );
}`,
        `title / description / trigger: Accessible content and opening control.
open / defaultOpen / onOpenChange: Drawer state.
size / verticalAlign: Width and vertical positioning.
actions / closeLabel / dismissDisabled: Footer actions and dismissal behavior.`),
      doc("Sheet", "Sheet, SheetClose, Button, Checkbox", "Open a focused panel from a viewport edge for filters, navigation, or supplementary details.",
        `<Sheet title="Project filters" side="right"
  trigger={<Button>Open filters</Button>}
  actions={<SheetClose render={<Button />}>Done</SheetClose>}>
  <Checkbox label="Include archived projects" />
</Sheet>`,
        `side: right (default), left, top, or bottom. Swipe toward that edge to dismiss.
title / description: Accessible panel heading and optional supporting text.
trigger / open / defaultOpen / onOpenChange: Opening control and optional controlled state.
actions: Footer controls that stay visible while the body scrolls.
closeLabel / initialFocus / finalFocus: Close button label and focus targets.
disablePointerDismissal: Prevent dismissal from clicks outside the panel.`),
      doc("Popover", "Popover, Button", "Display a small interactive panel next to its trigger.", '<Popover title="Sharing" trigger={<Button>Share</Button>}>Team access</Popover>',
        `trigger: Focusable element that opens and anchors the panel. Optional when open is controlled.
anchor / finalFocus: Place the panel beside another element, and choose where focus goes when it closes.
title / description: Optional heading and description.
open / defaultOpen / onOpenChange: Popover state.
side / align / spacing: Placement and padding preset.`),
      doc("Tooltip", "Tooltip, TooltipProvider, Button", "Add a short description revealed on hover or keyboard focus.", '<TooltipProvider><Tooltip trigger={<Button>Open</Button>}>Open the project</Tooltip></TooltipProvider>',
        `trigger: Focusable element described by the tooltip.
children: Short descriptive text.
side / align / spacing: Placement and padding.
open / defaultOpen / onOpenChange / disabled: Visibility and availability.
TooltipProvider.delay / closeDelay: Shared opening and closing delays in milliseconds.`),
      doc("Dropdown Menu", "DropdownMenu, DropdownMenuItem, Button", "Group related commands in a keyboard-navigable popup.",
        `import { Button, DropdownMenu, DropdownMenuItem } from "sato-ui";

export function ProjectMenu({ onRename }: { onRename: () => void }) {
  return (
    <DropdownMenu trigger={<Button>Actions</Button>}>
      <DropdownMenuItem onClick={onRename}>Rename</DropdownMenuItem>
    </DropdownMenu>
  );
}`,
        `trigger: Focusable element that opens the menu.
side / align / width: Popup placement and width preset.
open / defaultOpen / onOpenChange: Menu state.
DropdownMenuItem.disabled / tone / onClick: Item availability, emphasis, and action.
Related parts: Checkbox items, radio items and group, and separators are also exported.`),
      doc("Command Palette", "CommandPalette, Button", "Let users filter actions by label or keywords and select with Enter.",
        `import { Button, CommandPalette } from "sato-ui";

export function ProjectCommands({ onSave }: { onSave: () => void }) {
  return (
    <CommandPalette
      trigger={<Button>Commands</Button>}
      items={[{ id: "save", label: "Save", group: "File", onSelect: onSave }]}
    />
  );
}`,
        `items: Entries with id, label, onSelect, and optional group, keywords, icon, shortcut, or disabled. The application handles the shortcut key itself.
trigger / open / defaultOpen / onOpenChange: Opening element and dialog state.
searchLabel / placeholder / emptyMessage: Search and empty feedback.
limit: The most matches drawn at once. Searching still covers every item.
size / className: Width preset or utility override.`),
    ],
  },
  {
    name: "Feedback", Icon: RiNotification3Line, description: "Messages, loading indicators, and empty states.", components: [
      doc("Banner", "Banner", "Use an inline message for status or guidance near the content it affects.", '<Banner tone="warning">Your session expires soon.</Banner>',
        `tone: neutral, info, success, warning, or danger. Sets tint and filled status icon.
children: Message content. Danger defaults to the alert role.
className: Style the container.`),
      doc("Toast", "Toast, useToastManager, Button", "Use a provider to announce temporary feedback without moving focus. The stack expands on hover or keyboard focus.",
        `import { Button, Toast, useToastManager } from "sato-ui";

function SaveAction({ onSave }: { onSave: () => void }) {
  const toast = useToastManager();

  function save() {
    onSave();
    toast.add({ title: "Saved", type: "success" });
  }

  return <Button onClick={save}>Save project</Button>;
}

export function ProjectSave({ onSave }: { onSave: () => void }) {
  return <Toast><SaveAction onSave={onSave} /></Toast>;
}`,
        `layout: stacked (default) or anchored, using separate providers when both are needed.
closeLabel / viewportLabel: Names for dismissal and the notification region.
toastManager: Optional manager created with createToastManager.
type: neutral (default), info, success, warning, or error. Pass it to toast.add to pick the notification tone.
timeout: Milliseconds before automatic dismissal. Set 0 to keep the notification visible.
title / description / actionProps: Message content and an optional follow-up action.
positionerProps.anchor: The element the notification follows in the anchored layout.`),
      doc("Loader", "Loader", "Use for work with an unknown completion time.", '<Loader label="Loading projects" />',
        `label: Accessible status label, defaults to Loading.
size: sm, md, or lg.`),
      doc("Skeleton Line", "SkeletonLine", "Use decorative placeholders while text content loads.", '<SkeletonLine className="w-32" />',
        `size: sm, md, or lg.
className: Control width or layout. The placeholder is hidden from assistive technology.`),
      doc("Empty", "Empty", "Explain why a region is empty and offer a next step when relevant.", '<Empty heading="No projects" description="Create a project to get started." />',
        `heading: Main empty-state message.
description / icon: Optional explanation and illustration icon.
children: Optional action or supporting content.`),
    ],
  },
  {
    name: "Content", Icon: RiLayoutGridLine, description: "Present and organize labels, people, code, and related content.", components: [
      doc("Avatar", "Avatar", "Show a person’s profile photo or initials in a circular avatar.", '<Avatar alt="Harper" src="/people/harper.jpg" />',
        `alt: The person’s accessible name. Pass an empty string for a decorative avatar.
src: Optional profile image URL.
fallback: Custom content to display in place of the image. Defaults to initials from alt.
size: sm, md (default), or lg.`),
      doc("Badge", "Badge", "Show short status or category labels. Use the outlined dot appearance for low-emphasis status.", '<Badge variant="success" appearance="dot">Healthy</Badge>',
        `variant: Primary, secondary, semantic status, outline, beta, and color variants. Use lowercase API values.
appearance: filled (default) or dot. Dots are available for success, warning, error, and neutral.
icon: Optional leading React element or component for filled badges.
tone: Supported for legacy badge compositions.`),
      doc("Card", "Card", "Use a card for related content. The default places its body on a nested panel, with the heading in the outer layer. Compose the same slots into KPI, product, and project summary cards.", '<Card heading="Project overview" description="Studio workspace"><p>3 active projects</p></Card>',
        `variant: layered (default), outline, elevated, or recessed.
heading / description: Optional heading and supporting text.
actions: Optional control in the header.
children / footer: Main content and optional footer.
className: Width and layout overrides.`),
      doc("Code Highlighted", "CodeHighlighted", "Render a source snippet as text with optional syntax highlighting and copy action.", '<CodeHighlighted code="const count = 1;" language="javascript" showLineNumbers copyable />',
        `code: Source text.
language: text, javascript, typescript, or json.
showLineNumbers / copyable: Enable line numbers or copying.
copyLabels / density: Copy announcements and spacing preset.`),
      doc("Collapsible", "Collapsible", "Hide optional detail behind a disclosure control.", '<Collapsible trigger="Details">Additional information</Collapsible>',
        `trigger: Content inside the disclosure button.
open / defaultOpen / onOpenChange: Disclosure state.
disabled / tone: Availability and base or elevated styling.`),
      doc("Kbd", "Kbd, KbdGroup", "Display a keyboard key or a group of shortcut keys.", '<KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>',
        `Kbd.children: The key label or symbol.
KbdGroup.children: Keys that form a shortcut.`),
      doc("Bento", "Bento, BentoItem, Card", "Arrange content in a responsive grid with tiles that can span columns or rows.",
        `<Bento columns={3}>
  <BentoItem colSpan={2}>
    <Card className="h-full" heading="Workspace overview">12 projects</Card>
  </BentoItem>
  <BentoItem>
    <Card variant="outline" className="h-full" heading="Due this week">3 projects</Card>
  </BentoItem>
</Bento>`,
        `columns: Number of desktop columns. Accepts 2, 3, or 4 and defaults to 4. The grid uses one column on mobile and two at the small breakpoint.
BentoItem.colSpan: Requested column span from 1 to 4, limited by the available columns.
BentoItem.rowSpan: One row by default. A value of 2 spans two rows at the desktop breakpoint.
children: Place BentoItem elements in reading order. Compose Card or your own content inside each tile.`),
    ],
  },
  {
    name: "Data display", Icon: RiBarChartBoxLine, description: "Present structured data and measurements.", components: [
      doc("Table", "Table, DataTable", "Use Table for semantic markup when your app renders its own rows and actions. Use DataTable for a TanStack Table v8 instance. Configure sorting, filtering, or pagination in TanStack and pass the instance to DataTable.",
        `import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "sato-ui";

type Project = { name: string; status: string };

export function Projects({ data, columns }: { data: Project[]; columns: ColumnDef<Project>[] }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  return <DataTable table={table} flexRender={flexRender} caption="Projects" />;
}`,
        `table: TanStack v8 instance with a core row model. Add a sorted row model to enable client-side sorting.
flexRender: Renderer imported from @tanstack/react-table in the consuming app.
caption / emptyMessage: Accessible table caption and no-results content.
density / striped: Compact or comfortable cells, with optional zebra striping.
wrapperClassName / className: Style the scroll wrapper and table independently.
Table.children: Supply native table markup, including column headers and rows.`),
      doc("Chart", "Chart", "Compare categories, show trends, or visualize proportions with chart styles that use Sato’s theme tokens.",
        `<Chart type="bar" title="Requests by region" categoryLabel="Region" valueLabel="Requests"
  data={[{ label: "East", value: 1200 }, { label: "West", value: 850 }]} />`,
        `type: bar (horizontal), column, line, area, or donut.
data: Ordered label and numeric value pairs for one series. Donut charts use nonnegative values.
title / description: Visible title and optional context for the figure.
categoryLabel / valueLabel: Column labels for the value table and horizontal bars.
formatValue: Override formatting for exact values. Axis tick labels use compact numbers.
emptyMessage: Text shown when there is no usable data.
className: Width and layout overrides for the chart container.`),
      doc("Event Calendar", "EventCalendar", "Show events by month, week, or day, or as a list, and let people add, edit, and delete them. Use Date Picker when people need to choose dates.",
        `<EventCalendar defaultDate={new Date(2026, 5, 1)} onEventClick={(event) => console.log(event.title)} events={[
  { id: "standup", title: "Standup", start: new Date(2026, 5, 10, 9), end: new Date(2026, 5, 10, 9, 30), tone: "info" },
  { id: "offsite", title: "Offsite", start: new Date(2026, 5, 17), end: new Date(2026, 5, 19), allDay: true, tone: "purple" },
]} />`,
        `events: Items with id, title, and start, plus optional end, allDay, and tone. The end is exclusive, so an all-day event from June 17 to June 19 covers the 17th and 18th. Dates use the browser's time zone. Pass each occurrence of a repeating event separately.
events.tone: neutral, info, success, warning, danger, teal, or purple. Color is decorative, so put essential meaning in the title.
date / defaultDate / onDateChange: Control or initialize the selected day, which decides the month, week, or day shown. Defaults to today.
view / defaultView / onViewChange: Control or initialize the view: month, week, day, or list. Defaults to month.
views: Views offered in the dropdown, in order. With only one view, the dropdown is hidden.
onRangeChange: Receives the visible start and end dates after mount and whenever they change, so you know which events to load. The end is exclusive, and the month view includes adjoining days shown in the grid.
onEventSave: Turns on adding, editing, and duplicating. Receives the event to store and { action, previous }, where action is add, edit, duplicate, or restore. Apply the change to events; the calendar keeps no copy. Added and duplicated events get a new id. If events share an id, use previous to find the one being edited.
onEventDelete: Turns on deleting. Remove the event from events. Undo is offered when onEventSave is also set, and calls it with action restore.
onEventSave / onEventDelete promises: Return a promise to show progress. If it rejects, the form or details stay open with an error, so nothing typed is lost.
eventDetails: Shows a card with an event's date and time when it is opened. Defaults to true with onEventSave or onEventDelete. Set false to use onEventClick alone.
toastManager: Shows messages in your own Toast, using a manager from createToastManager. Without it, the calendar shows its own.
onEventClick: Runs when an event is opened. Without it, eventDetails, onEventSave, or onEventDelete, events are plain text.
onDateClick: Runs after a day or time is selected. Month days report midnight with allDay true. Week and day views add half-hour slots that report their start with allDay false. In a narrow month, the first press shows a day's events and pressing the selected day again calls this.
renderEvent: Replace an event's visible content in every view. Do not return interactive elements.
maxEventsPerDay: Event rows shown per day in the month and in the all-day row before the rest move into a popover. Defaults to 3.
actions: Optional header content, such as a search field.
daySidebar: Optional content below the date picker in day view, such as the selected event's details.
shortcuts: Keys that work while focus is in the calendar. M, W, D, and L change the view. ⌘K or Ctrl K opens a menu that searches events and commands. Set to false to turn all of them off.
locale / weekStartsOn / labels: Localize dates, the first day of the week, and built-in text. Text for details, the form, and messages is in labels.editing.`),
      doc("Meter", "Meter", "Show a numeric measurement within a known range.", '<Meter label="Storage used" value={65} />',
        `label / value: Name and current measurement.
min / max: Bounds.
customValue: Optional visible value formatter output.
tone: neutral, success, warning, danger, or info.`),
    ],
  },
] as const;

export const backgroundDoc = doc("Background", "Background", "Add an interactive decorative pattern to a surface or behind content.",
        '<Background variant="dither" className="min-h-32 rounded-sato-card bg-sato-recessed" />',
        `variant: dither (default), dot-grid, or waves. Dither and Waves move while visible. Dot Grid moves in response to the pointer or touch. All three stay still with reduced motion.
children: Optional content displayed above the pattern.
className: Set the surface color, dimensions, spacing, and corner radius.`);
export const backgroundUrl = "#/background";

export type ComponentName = (typeof componentGroups)[number]["components"][number]["name"] | typeof backgroundDoc.name;

export function componentUrl(name: string) {
  return name === backgroundDoc.name ? backgroundUrl : "#/components/" + slug(name);
}

export function sectionUrl(name: string) {
  return "#/sections/" + slug(name);
}
