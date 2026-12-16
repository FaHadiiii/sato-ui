import { RiArrowDownSLine, RiClaudeFill, RiLink, RiMarkdownLine, RiOpenaiFill } from "@remixicon/react";
import { Button, ButtonGroup, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "../src";
import { CopyFeedbackIcon, useCopyFeedback } from "../src/lib/copy-action";

export function PageActions({ markdown, markdownUrl, pageUrl }: {
  markdown: string;
  markdownUrl: string;
  pageUrl: string;
}) {
  const { state, copy } = useCopyFeedback(pageUrl);

  function openChat(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <ButtonGroup aria-label="Documentation page actions">
        <Button variant="secondary" onClick={() => void copy(markdown, true)}>
          <CopyFeedbackIcon state={state} />
          Copy Page
        </Button>
        <DropdownMenu align="end" trigger={
          <Button variant="secondary" aria-label="More page actions" className="size-8 p-0">
            <RiArrowDownSLine aria-hidden="true" />
          </Button>
        }>
          <DropdownMenuItem onClick={() => void copy(pageUrl, true)}>
            <RiLink aria-hidden="true" className="size-4 shrink-0" />
            Copy page link
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => window.location.assign(markdownUrl)}>
            <RiMarkdownLine aria-hidden="true" className="size-4 shrink-0" />
            View as Markdown
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => openChat("https://claude.ai/new")}>
            <RiClaudeFill aria-hidden="true" className="size-4 shrink-0" />
            Open in Claude
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openChat("https://chatgpt.com/")}>
            <RiOpenaiFill aria-hidden="true" className="size-4 shrink-0" />
            Open in ChatGPT
          </DropdownMenuItem>
        </DropdownMenu>
      </ButtonGroup>
      <span role="status" className="sr-only">
        {state === "copied" && "Copied to clipboard"}
        {state === "failed" && "Could not copy to clipboard"}
      </span>
    </>
  );
}
