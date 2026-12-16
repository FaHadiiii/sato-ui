import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Stepper } from "./index";

const steps = [
  { value: "details", label: "Details" },
  { value: "members", label: "Members" },
  { value: "review", label: "Review", disabled: true },
];

it("reports the current and completed steps and only requests enabled changes", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(<Stepper aria-label="Setup" steps={steps} value="members" onValueChange={onValueChange} />);

  const list = within(screen.getByRole("list", { name: "Setup" }));
  expect(list.getByRole("listitem", { current: "step" })).toHaveTextContent("Members");
  await user.click(list.getByRole("button", { name: "Review" }));
  expect(onValueChange).not.toHaveBeenCalled();
  const completed = list.getByRole("button", { name: /^Details/ });
  expect(completed).toHaveTextContent("(completed)");
  await user.click(completed);
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("details");
});
