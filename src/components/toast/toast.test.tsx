import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { Toast, useToastManager } from "./toast";
import { Button } from "../button";

function Notify() {
  const manager = useToastManager();
  return <Button onClick={() => manager.add({ title: "Saved", type: "success", timeout: 0 })}>Notify</Button>;
}

it("shows a notification and allows dismissal", async () => {
  const user = userEvent.setup();
  render(<Toast><Notify /></Toast>);
  await user.click(screen.getByRole("button", { name: "Notify" }));
  expect(await screen.findByText("Saved")).toBeVisible();
  const toast = screen.getByRole("dialog", { name: "Saved" });
  expect(toast).not.toHaveClass("border");
  expect(toast).toHaveClass("[--sato-toast-icon:var(--sato-success)]");
  expect(toast.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  await user.click(screen.getByRole("button", { name: "Dismiss notification" }));
  expect(screen.queryByText("Saved")).not.toBeInTheDocument();
});

function NotifyMany() {
  const manager = useToastManager();
  return <Button onClick={() => {
    manager.add({ title: "First update", timeout: 0 });
    manager.add({ title: "Latest update", timeout: 0 });
  }}>Notify twice</Button>;
}

it("stacks the newest toast in front and expands the stack on hover", async () => {
  const user = userEvent.setup();
  render(<Toast><NotifyMany /></Toast>);
  await user.click(screen.getByRole("button", { name: "Notify twice" }));

  const latest = await screen.findByRole("dialog", { name: "Latest update" });
  const first = screen.getByRole("dialog", { name: "First update" });
  expect(latest.style.getPropertyValue("--toast-index")).toBe("0");
  expect(first.style.getPropertyValue("--toast-index")).toBe("1");
  expect(first.querySelector("[data-behind]")).toBeInTheDocument();
  expect(first).not.toHaveAttribute("data-expanded");

  await user.hover(latest);
  expect(first).toHaveAttribute("data-expanded");
  expect(latest).toHaveAttribute("data-expanded");
});
