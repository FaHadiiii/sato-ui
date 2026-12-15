import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { InlineCopyText } from "./inline-copy-text";

it("copies the full value and announces success", async () => {
  const user = userEvent.setup();
  render(<InlineCopyText>project-id</InlineCopyText>);
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(await navigator.clipboard.readText()).toBe("project-id");
  expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard");
});
