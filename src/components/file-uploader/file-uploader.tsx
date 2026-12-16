import * as React from "react";
import { RiCloseLine, RiDeleteBinLine, RiFileLine, RiFileZipLine, RiHeadphoneLine, RiImage2Line, RiUpload2Line, RiUserLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { Button } from "../button";
import { FilePicker } from "../file-picker";

export interface FileUploaderProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  variant?: "dropzone" | "compact" | "avatar" | "gallery";
  accept?: string;
  maxSize?: number;
  description?: React.ReactNode;
  defaultFiles?: readonly File[];
  multiple?: boolean;
  disabled?: boolean;
  uploading?: boolean;
  label?: string;
  uploadLabel?: string;
  onUpload: (files: readonly File[]) => void;
}

function matchesType(file: File, types: readonly string[]) {
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return types.length === 0 || types.some((type) =>
    type.startsWith(".") ? name.endsWith(type)
      : type.endsWith("/*") ? mime.startsWith(type.slice(0, -1))
      : mime === type,
  );
}

function FileIcon({ file }: { file: File }) {
  const Icon = file.type.startsWith("image/") ? RiImage2Line
    : file.type.startsWith("audio/") ? RiHeadphoneLine
    : /\.(zip|rar|7z|gz)$/i.test(file.name) ? RiFileZipLine
    : RiFileLine;
  return <Icon aria-hidden="true" className="size-5 text-sato-ink-subtle" />;
}

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MiB`;
}

function FileThumbnail({ file }: { file: File }) {
  const [src, setSrc] = React.useState<string>();

  React.useEffect(() => {
    if (!file.type.startsWith("image/") || typeof URL.createObjectURL !== "function") return;
    let url: string;
    try {
      url = URL.createObjectURL(file);
    } catch {
      return;
    }
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return src
    ? <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
    : <FileIcon file={file} />;
}

export function FileUploader({
  variant = "dropzone", accept, maxSize, description, defaultFiles = [], multiple, disabled, uploading, label, uploadLabel = "Upload",
  onUpload, className, ...props
}: FileUploaderProps) {
  const avatar = variant === "avatar";
  const allowsMultiple = !avatar && multiple;
  const [entries, setEntries] = React.useState(() =>
    (allowsMultiple ? defaultFiles : defaultFiles.slice(0, 1)).map((file, id) => ({ file, id })),
  );
  const [message, setMessage] = React.useState("");
  const [selectionRejected, setSelectionRejected] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const picker = React.useRef<HTMLInputElement>(null);
  const pickerButton = React.useRef<HTMLButtonElement>(null);
  const restoreChooserFocus = React.useRef(false);
  React.useEffect(() => {
    if (entries.length === 0 && restoreChooserFocus.current) {
      restoreChooserFocus.current = false;
      pickerButton.current?.focus();
    }
  }, [entries.length]);
  const dragDepth = React.useRef(0);
  const nextId = React.useRef(defaultFiles.length);
  const blocked = disabled || uploading;
  const compact = variant === "compact";
  const gallery = variant === "gallery";
  const acceptedTypes = accept ?? (avatar || gallery ? "image/*" : undefined);
  const chooserLabel = label ?? (avatar ? "Choose avatar" : "Choose files");

  function addFiles(files: FileList | null) {
    if (blocked || !files?.length) return;
    const types = acceptedTypes?.toLowerCase().split(",").map((type) => type.trim()).filter(Boolean) ?? [];
    const matching = Array.from(files).filter((file) => matchesType(file, types));
    const accepted = maxSize === undefined ? matching : matching.filter((file) => file.size <= maxSize);
    const selected = allowsMultiple ? accepted : accepted.slice(0, 1);
    const additions = selected.map((file) => ({ id: nextId.current++, file }));
    if (additions.length) {
      setEntries((previous) => allowsMultiple ? [...previous, ...additions] : additions);
      if (avatar) onUpload(selected);
    }

    const rejected = files.length - matching.length;
    const tooLarge = matching.length - accepted.length;
    setSelectionRejected(rejected > 0 || tooLarge > 0 || (!allowsMultiple && accepted.length > 1));
    setMessage([
      selected.length ? `${selected.length} ${selected.length === 1 ? "file" : "files"} selected.` : "",
      rejected ? `${rejected} ${rejected === 1 ? "file was" : "files were"} skipped because the type is unsupported.` : "",
      tooLarge ? `${tooLarge} ${tooLarge === 1 ? "file exceeds" : "files exceed"} the size limit.` : "",
      !allowsMultiple && accepted.length > 1 ? "Only one file can be selected." : "",
    ].filter(Boolean).join(" "));
  }

  return (
    <div className={cn("grid min-w-0 gap-3", className)} {...props}>
      <div
        className={cn(
          avatar ? "relative w-fit justify-self-center" : "grid min-w-0 gap-3 rounded-sato-card border border-dashed border-sato-line bg-sato-base p-3 sm:p-4",
          dragging && !blocked && !avatar && "border-sato-focus bg-sato-tint",
        )}
        onDragEnter={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          dragDepth.current += 1;
          setDragging(true);
        }}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = blocked ? "none" : "copy";
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        {avatar ? (
          <>
            <Button ref={pickerButton} type="button" variant="ghost" size="icon"
              disabled={blocked} loading={uploading} aria-label={entries.length ? "Change avatar" : chooserLabel}
              className={cn("relative size-20 overflow-hidden rounded-full border-2 border-sato-line bg-sato-base text-sato-ink-subtle",
                entries.length === 0 && "border-dashed",
                dragging && !blocked && "border-sato-focus bg-sato-tint")}
              onClick={() => picker.current?.click()}>
              {entries[0] ? <FileThumbnail key={entries[0].id} file={entries[0].file} />
                : <RiUserLine aria-hidden="true" className="size-5" />}
            </Button>
            {entries[0] && (
              <Button type="button" variant="secondary" size="icon" disabled={blocked} aria-label={`Remove ${entries[0].file.name}`}
                className="absolute end-0 top-0 size-6 rounded-full"
                onClick={() => {
                  restoreChooserFocus.current = true;
                  setSelectionRejected(false);
                  setMessage(`Removed ${entries[0].file.name}.`);
                  setEntries([]);
                }}>
                <RiCloseLine aria-hidden="true" />
              </Button>
            )}
          </>
        ) : entries.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-sato-ink-strong">Files ({entries.length})</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" disabled={blocked} onClick={() => picker.current?.click()}>
                <RiUpload2Line aria-hidden="true" />{allowsMultiple ? "Add files" : "Change file"}
              </Button>
              {allowsMultiple && (
                <Button type="button" variant="ghost" disabled={blocked} onClick={() => {
                  setEntries([]);
                  setMessage("Removed all files.");
                  restoreChooserFocus.current = true;
                }}>
                  <RiDeleteBinLine aria-hidden="true" />Remove all
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className={cn(
            "gap-3",
            compact ? "flex flex-wrap items-center" : "grid min-h-40 justify-items-center py-4 text-center",
          )}>
            <div className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-sato-control border border-sato-line bg-sato-recessed">
              <RiFileLine aria-hidden="true" className="size-5 text-sato-ink-subtle" />
            </div>
            <div className={cn("min-w-0", compact && "flex-1")}>
              <p className="text-sm font-semibold text-sato-ink-strong">Drop {allowsMultiple ? "files" : "a file"} here</p>
              {description != null && <p className="mt-1 text-xs text-sato-ink-subtle">{description}</p>}
            </div>
            <Button ref={pickerButton} type="button" variant="secondary" disabled={blocked} onClick={() => picker.current?.click()}>
              <RiUpload2Line aria-hidden="true" />{chooserLabel}
            </Button>
          </div>
        )}

        <FilePicker ref={picker} hidden accept={acceptedTypes} multiple={allowsMultiple} disabled={blocked}
          onChange={(event) => {
            addFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }} />

        {!avatar && entries.length > 0 && (
          <ul aria-label="Selected files" className={cn("m-0 grid list-none gap-2 p-0", gallery && "grid-cols-2 gap-3 sm:grid-cols-3")}>
            {entries.map(({ id, file }) => (
              <li key={id} className={cn("relative min-w-0 rounded-sato-card border border-sato-line text-sm text-sato-ink",
                gallery ? "bg-sato-base" : "flex items-center gap-3 p-2")}>
                <div className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-sato-recessed",
                  gallery ? "aspect-square rounded-t-sato-card border-b border-sato-line" : "size-10 rounded-sato-control border border-sato-line")}>
                  {gallery ? <FileThumbnail file={file} /> : <FileIcon file={file} />}
                </div>
                <div className={cn("min-w-0 flex-1", gallery && "p-2.5")}>
                  <p className="break-all font-medium text-sato-ink-strong">{file.name}</p>
                  <p className="text-xs tabular-nums text-sato-ink-subtle">{fileSize(file.size)}</p>
                </div>
                <Button type="button" variant={gallery ? "secondary" : "ghost"} size="icon" disabled={blocked}
                  className={gallery ? "absolute end-1.5 top-1.5 size-7 rounded-full" : undefined}
                  aria-label={`Remove ${file.name}`} onClick={() => {
                    if (entries.length === 1) restoreChooserFocus.current = true;
                    setEntries((previous) => previous.filter((entry) => entry.id !== id));
                    setMessage(`Removed ${file.name}.`);
                  }}>
                  <RiCloseLine aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {avatar && description != null && <p className="text-center text-xs text-sato-ink-subtle">{description}</p>}
      <p role="status" className={message && (!avatar || selectionRejected) ? "text-sm text-sato-ink-subtle" : "sr-only"}>{message}</p>
      {!avatar && <Button type="button" className="justify-self-end" disabled={blocked || entries.length === 0} loading={uploading}
        onClick={() => onUpload(entries.map(({ file }) => file))}>
        {uploadLabel}
      </Button>}
    </div>
  );
}
