import { useEffect, useRef, useState, type ReactNode } from "react";
import { RiComputerLine, RiSmartphoneLine, RiTabletLine } from "@remixicon/react";
import { Tabs } from "../src";

const platforms = [
  { value: "desktop", name: "Desktop", Icon: RiComputerLine, width: 1440, height: 900 },
  { value: "tablet", name: "Tablet", Icon: RiTabletLine, width: 1024, height: 768 },
  { value: "mobile", name: "Mobile", Icon: RiSmartphoneLine, width: 390, height: 844 },
];

interface BlockPreviewFrameProps {
  preview: string;
  title: string;
  onPreviewLocationChange?: (url: URL) => void;
  /** Shown at full size for desktop, instead of a scaled frame. */
  desktop?: ReactNode;
}

export function BlockPreviewFrame({ preview, title, onPreviewLocationChange, desktop }: BlockPreviewFrameProps) {
  const [platform, setPlatform] = useState("desktop");
  const [loadedPreview, setLoadedPreview] = useState<string>();
  const [viewportWidth, setViewportWidth] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const locationListener = useRef<AbortController>(null);
  const { name, width, height } = platforms.find(({ value }) => value === platform) ?? platforms[0];
  const scale = viewportWidth / width;
  const framed = desktop == null || platform !== "desktop";

  function syncMode() {
    const root = frame.current?.contentDocument?.documentElement;
    if (root) root.dataset.mode = getComputedStyle(document.documentElement).colorScheme === "dark" ? "dark" : "light";
  }

  useEffect(() => {
    const element = viewport.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    setViewportWidth(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => setViewportWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [framed]);

  useEffect(() => {
    const observer = new MutationObserver(syncMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => locationListener.current?.abort(), []);

  return (
    <section aria-labelledby="block-preview" className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="block-preview" className="font-medium text-sato-ink-strong">Preview</h2>
        <Tabs
          aria-label="Preview platform"
          size="sm"
          value={platform}
          onValueChange={setPlatform}
          tabs={platforms.map(({ value, name, Icon }) => ({
            value,
            label: <><Icon aria-hidden="true" className="size-4" /><span className="sr-only">{name}</span></>,
          }))}
        />
      </div>
      {desktop != null && <div hidden={framed} className="rounded-sato-card border-2 border-dotted border-sato-line p-2 sm:p-5">{desktop}</div>}
      {framed && <div className="rounded-[calc(var(--sato-radius-card)+2px)] border-2 border-dotted border-sato-line bg-sato-recessed p-2 sm:p-4">
        <div
          ref={viewport}
          className="relative mx-auto w-full overflow-hidden rounded-sato-card bg-sato-canvas ring-1 ring-sato-line"
          style={{ maxWidth: width, aspectRatio: `${width} / ${height}` }}
        >
          <iframe
            ref={frame}
            title={`${title} ${name.toLowerCase()} preview`}
            src={`?preview=${preview}`}
            onLoad={(event) => {
              syncMode();
              const url = event.currentTarget.contentDocument?.URL;
              if (url && new URL(url).searchParams.get("preview") === preview) {
                setLoadedPreview(preview);
              }
              locationListener.current?.abort();
              const previewWindow = event.currentTarget.contentWindow;
              if (previewWindow && onPreviewLocationChange) {
                const listener = new AbortController();
                locationListener.current = listener;
                const syncLocation = () => onPreviewLocationChange(new URL(previewWindow.location.href));
                previewWindow.addEventListener("hashchange", syncLocation, { signal: listener.signal });
                syncLocation();
              }
            }}
            className="absolute start-0 top-0 origin-top-left border-0"
            style={{ width, height, transform: `scale(${scale})`, visibility: loadedPreview === preview ? "visible" : "hidden" }}
          />
        </div>
      </div>}
    </section>
  );
}

