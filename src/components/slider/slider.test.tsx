import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Field } from "../field";
import { Slider } from "./slider";

it("uses the field label and changes its value with the keyboard", async () => {
  const user = userEvent.setup();
  const { container } = render(<Field label="Volume" description="Playback volume"><Slider defaultValue={30} step={5} /></Field>);
  const slider = screen.getByRole("slider", { name: "Volume" });
  expect(slider).toHaveAccessibleDescription("Playback volume");
  const activeSegments = () => container.querySelectorAll("[aria-hidden=true] > [data-active]").length;
  const initialActiveSegments = activeSegments();
  expect(initialActiveSegments).toBeGreaterThan(0);
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(slider).toHaveValue("35");
  expect(activeSegments()).toBeGreaterThan(initialActiveSegments);
});

it("disables all thumbs when disabled", () => {
  render(<Slider defaultValue={[10, 50]} getThumbLabel={(index) => index === 0 ? "Minimum" : "Maximum"} disabled />);
  expect(screen.getByRole("slider", { name: "Minimum" })).toBeDisabled();
  expect(screen.getByRole("slider", { name: "Maximum" })).toBeDisabled();
});
