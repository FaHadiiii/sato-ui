import * as React from "react";
import { EditorContent, useEditorState } from "@tiptap/react";
import { cn } from "../../lib/cn";
import { useWysiwygContext } from "./context";

export type WysiwygContentProps = Omit<React.ComponentPropsWithoutRef<"div">, "children">;

export const WysiwygContent = React.forwardRef<HTMLDivElement, WysiwygContentProps>(function WysiwygContent(
  { className, ...props }, ref,
) {
  const { editor, placeholder, editable } = useWysiwygContext();
  const isEmpty = useEditorState({ editor, selector: () => editor?.isEmpty ?? true });

  return (
    <div ref={ref} className={cn("relative min-w-0", className)} {...props}>
      {editable && placeholder && isEmpty !== false && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 px-3 py-2.5 text-sm text-sato-ink-placeholder">
          {placeholder}
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
});
