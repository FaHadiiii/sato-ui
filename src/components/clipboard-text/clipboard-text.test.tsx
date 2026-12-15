import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { ClipboardText } from "./clipboard-text";

it("copies the full value and announces success", async () => {
  const user = userEvent.setup();
  render(<ClipboardText text="project-id" />);
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(await navigator.clipboard.readText()).toBe("project-id");
  expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard");
});

it("blocks repeated activation while copying and restores the default state after feedback", async () => {
  vi.useFakeTimers();
  userEvent.setup();
  let finishCopy!: () => void;
  const writeText = vi.spyOn(navigator.clipboard, "writeText")
    .mockImplementationOnce(() => new Promise<void>((resolve) => { finishCopy = resolve; }))
    .mockResolvedValue(undefined);

  try {
    render(<ClipboardText text="project-id" />);
    const copy = screen.getByRole("button", { name: "Copy" });
    fireEvent.click(copy);
    fireEvent.click(copy);
    expect(writeText).toHaveBeenCalledOnce();
    expect(copy).toHaveAttribute("aria-disabled", "true");

    await act(async () => { finishCopy(); });
    expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard");
    fireEvent.click(copy);
    expect(writeText).toHaveBeenCalledOnce();

    await act(async () => { vi.advanceTimersByTime(1500); });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(copy).not.toHaveAttribute("aria-disabled");
    await act(async () => { fireEvent.click(copy); });
    expect(writeText).toHaveBeenCalledTimes(2);
  } finally {
    writeText.mockRestore();
    vi.useRealTimers();
  }
});
