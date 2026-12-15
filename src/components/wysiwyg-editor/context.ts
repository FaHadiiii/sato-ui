import * as React from "react";
import type { Editor } from "@tiptap/react";

interface WysiwygContextValue {
  editor: Editor | null;
  editable: boolean;
  placeholder?: string;
}

export const WysiwygContext = React.createContext<WysiwygContextValue | null>(null);

export function useWysiwygContext() {
  const context = React.useContext(WysiwygContext);
  if (!context) throw new Error("Wysiwyg parts must be used inside WysiwygEditor.");
  return context;
}
