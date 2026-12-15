import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { Pagination } from "./pagination";

it("disables the previous page at the first page and reports the next page", async () => {
  const user = userEvent.setup();
  const onPageChange = vi.fn();
  render(<Pagination page={1} pageCount={100} onPageChange={onPageChange} />);
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(onPageChange).toHaveBeenCalledWith(2);
});
