import * as React from "react";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { cn } from "../../lib/cn";
import { FieldContext, useFieldProps } from "../../lib/field-context";
import { WysiwygContext } from "./context";
import { WysiwygContent } from "./wysiwyg-content";
import { WysiwygToolbar } from "./wysiwyg-toolbar";

const extensions = [StarterKit.configure({ heading: { levels: [2, 3] }, link: false })];

export interface WysiwygEditorProps extends Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (html: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  name?: string;
  form?: string;
}

export const WysiwygEditor = React.forwardRef<HTMLDivElement, WysiwygEditorProps>(function WysiwygEditor(
  { value, defaultValue = "", onValueChange, disabled = false, readOnly = false, placeholder, name, form, className, children,
    id, "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid, ...props }, ref,
) {
  const field = React.useContext(FieldContext);
  const fieldProps = useFieldProps({ id, "aria-describedby": describedBy, "aria-invalid": invalid });
  const accessibleLabelId = labelledBy ?? (!ariaLabel ? field?.labelId : undefined);
  const initialValue = React.useRef(defaultValue);
  const hiddenInput = React.useRef<HTMLInputElement>(null);
  const [html, setHtml] = React.useState(value ?? defaultValue);
  const editable = !disabled && !readOnly;

  const editor = useEditor({
    extensions,
    content: value ?? initialValue.current,
    editable,
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        class: "sato-wysiwyg-prose min-h-32 px-3 py-2.5 text-sm outline-none",
        role: "textbox",
        "aria-multiline": "true",
        ...(fieldProps.id ? { id: fieldProps.id } : {}),
        ...(accessibleLabelId
          ? { "aria-labelledby": accessibleLabelId }
          : { "aria-label": ariaLabel ?? "Rich text" }),
        ...(fieldProps["aria-describedby"] ? { "aria-describedby": fieldProps["aria-describedby"] } : {}),
        ...(fieldProps["aria-invalid"] != null ? { "aria-invalid": String(fieldProps["aria-invalid"]) } : {}),
        ...(placeholder && editable ? { "aria-placeholder": placeholder } : {}),
        ...(!editable ? { "aria-readonly": "true" } : {}),
        ...(disabled ? { "aria-disabled": "true", tabindex: "-1" } : { tabindex: "0" }),
      },
    },
    onCreate: ({ editor: current }) => setHtml(current.getHTML()),
    onUpdate: ({ editor: current }) => {
      const next = current.getHTML();
      setHtml(next);
      onValueChange?.(next);
    },
  });

  React.useEffect(() => {
    if (editor && editor.isEditable !== editable) editor.setEditable(editable, false);
  }, [editor, editable]);

  React.useEffect(() => {
    if (editor && value !== undefined && editor.getHTML() !== value) {
      editor.chain().setMeta("addToHistory", false).setContent(value, { emitUpdate: false }).run();
      setHtml(editor.getHTML());
    }
  }, [editor, value, html]);

  React.useEffect(() => {
    const owner = hiddenInput.current?.form;
    if (!editor || !owner || value !== undefined) return;

    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || !editor || editor.isDestroyed) return;
        editor.chain().setMeta("addToHistory", false).setContent(initialValue.current, { emitUpdate: false }).run();
        setHtml(editor.getHTML());
      });
    }

    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [editor, form, name, value]);

  return (
    <WysiwygContext.Provider value={{ editor, editable, placeholder }}>
      <div
        ref={ref}
        className={cn(
          "min-w-0 overflow-hidden rounded-sato-control border border-sato-line bg-sato-base text-sato-ink shadow-xs",
          editable && "focus-within:border-sato-focus focus-within:ring-2 focus-within:ring-sato-focus/20",
          disabled && "opacity-50",
          fieldProps["aria-invalid"] && fieldProps["aria-invalid"] !== "false" && "border-sato-danger",
          className,
        )}
        {...props}
      >
        {children ?? <><WysiwygToolbar /><WysiwygContent /></>}
        {name && <input ref={hiddenInput} type="hidden" name={name} form={form} value={html} disabled={disabled} />}
      </div>
    </WysiwygContext.Provider>
  );
});
