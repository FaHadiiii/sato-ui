import * as React from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import {
  RiArrowGoBackLine, RiArrowGoForwardLine, RiBold, RiCodeBoxLine, RiCodeSSlashLine,
  RiDoubleQuotesL, RiH2, RiH3, RiItalic, RiListOrdered, RiListUnordered, RiParagraph,
  RiSeparator, RiStrikethrough, RiUnderline,
} from "@remixicon/react";
import { cn } from "../../lib/cn";
import { Toolbar, ToolbarButton, ToolbarSeparator, type ToolbarButtonProps, type ToolbarProps } from "../toolbar";
import { useWysiwygContext } from "./context";

type Commands = ReturnType<Editor["chain"]>;
type Tool = {
  label: string;
  icon: typeof RiBold;
  apply: (chain: Commands) => Commands;
  isActive?: (editor: Editor) => boolean;
};

const tools = {
  paragraph: { label: "Paragraph", icon: RiParagraph, apply: (chain) => chain.setParagraph(), isActive: (editor) => editor.isActive("paragraph") },
  heading2: { label: "Heading 2", icon: RiH2, apply: (chain) => chain.toggleHeading({ level: 2 }), isActive: (editor) => editor.isActive("heading", { level: 2 }) },
  heading3: { label: "Heading 3", icon: RiH3, apply: (chain) => chain.toggleHeading({ level: 3 }), isActive: (editor) => editor.isActive("heading", { level: 3 }) },
  bold: { label: "Bold", icon: RiBold, apply: (chain) => chain.toggleBold(), isActive: (editor) => editor.isActive("bold") },
  italic: { label: "Italic", icon: RiItalic, apply: (chain) => chain.toggleItalic(), isActive: (editor) => editor.isActive("italic") },
  underline: { label: "Underline", icon: RiUnderline, apply: (chain) => chain.toggleUnderline(), isActive: (editor) => editor.isActive("underline") },
  strike: { label: "Strikethrough", icon: RiStrikethrough, apply: (chain) => chain.toggleStrike(), isActive: (editor) => editor.isActive("strike") },
  bulletList: { label: "Bullet list", icon: RiListUnordered, apply: (chain) => chain.toggleBulletList(), isActive: (editor) => editor.isActive("bulletList") },
  orderedList: { label: "Numbered list", icon: RiListOrdered, apply: (chain) => chain.toggleOrderedList(), isActive: (editor) => editor.isActive("orderedList") },
  blockquote: { label: "Quote", icon: RiDoubleQuotesL, apply: (chain) => chain.toggleBlockquote(), isActive: (editor) => editor.isActive("blockquote") },
  code: { label: "Inline code", icon: RiCodeSSlashLine, apply: (chain) => chain.toggleCode(), isActive: (editor) => editor.isActive("code") },
  codeBlock: { label: "Code block", icon: RiCodeBoxLine, apply: (chain) => chain.toggleCodeBlock(), isActive: (editor) => editor.isActive("codeBlock") },
  horizontalRule: { label: "Horizontal rule", icon: RiSeparator, apply: (chain) => chain.setHorizontalRule() },
  undo: { label: "Undo", icon: RiArrowGoBackLine, apply: (chain) => chain.undo() },
  redo: { label: "Redo", icon: RiArrowGoForwardLine, apply: (chain) => chain.redo() },
} satisfies Record<string, Tool>;

export type WysiwygCommand = keyof typeof tools;
export type WysiwygToolbarProps = ToolbarProps;
export { ToolbarSeparator as WysiwygToolbarSeparator };

export interface WysiwygToolbarButtonProps extends ToolbarButtonProps {
  command: WysiwygCommand;
}

const defaultGroups: readonly (readonly WysiwygCommand[])[] = [
  ["paragraph", "heading2", "heading3"],
  ["bold", "italic", "underline", "strike"],
  ["bulletList", "orderedList", "blockquote", "code", "codeBlock", "horizontalRule"],
  ["undo", "redo"],
];

export const WysiwygToolbar = React.forwardRef<HTMLDivElement, WysiwygToolbarProps>(function WysiwygToolbar(
  { children, className, ...props }, ref,
) {
  return (
    <Toolbar ref={ref} aria-label="Text formatting" className={cn("flex flex-wrap rounded-none border-0 border-b", className)} {...props}>
      {children ?? defaultGroups.map((group, index) => (
        <React.Fragment key={group[0]}>
          {index > 0 && <ToolbarSeparator />}
          {group.map((command) => <WysiwygToolbarButton key={command} command={command} />)}
        </React.Fragment>
      ))}
    </Toolbar>
  );
});

export const WysiwygToolbarButton = React.forwardRef<HTMLButtonElement, WysiwygToolbarButtonProps>(function WysiwygToolbarButton(
  { command, disabled, children, className, onMouseDown, onClick, ...props }, ref,
) {
  const { editor, editable } = useWysiwygContext();
  const { label, icon: Icon, apply, isActive }: Tool = tools[command];
  const state = useEditorState({
    editor,
    selector: () => ({
      pressed: editor && isActive ? isActive(editor) : undefined,
      available: editor != null && apply(editor.can().chain()).run(),
    }),
  });

  return (
    <ToolbarButton
      ref={ref}
      size="icon"
      aria-label={label}
      aria-pressed={state?.pressed}
      title={label}
      className={cn("size-7 aria-pressed:bg-sato-tint aria-pressed:text-sato-ink-strong", className)}
      {...props}
      disabled={disabled || !editable || !state?.available}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        if (!event.defaultPrevented) event.preventDefault();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && editor && editable && !disabled) apply(editor.chain().focus()).run();
      }}
    >
      {children ?? <Icon aria-hidden="true" />}
    </ToolbarButton>
  );
});
