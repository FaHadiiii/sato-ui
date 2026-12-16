import { useState } from "react";
import { FileUploader, type FileUploaderProps } from "sato-ui";

export function FileUploaderExample(props: Pick<FileUploaderProps, "variant" | "accept" | "multiple" | "maxSize" | "description" | "defaultFiles"> = {}) {
  const [message, setMessage] = useState("");

  return (
    <div className="grid w-full max-w-2xl gap-2">
      <FileUploader multiple accept="image/*,.pdf" {...props} onUpload={(files) => {
        setMessage(`${files.length} ${files.length === 1 ? "file is" : "files are"} ready to upload.`);
      }} />
      <p role="status" className={message && props.variant !== "avatar" ? "text-sm text-sato-ink-subtle" : "sr-only"}>{message}</p>
    </div>
  );
}
