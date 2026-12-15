import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { TagInput } from "./tag-input";
import { Field } from "../field";

it("adds and removes tags and inherits field invalid state", async () => {
  const user = userEvent.setup();
  render(<Field label="Tags" error="Check tags"><TagInput /></Field>);
  const input = screen.getByRole("textbox", { name: "Tags" });
  expect(input).toHaveAttribute("aria-invalid", "true");
  await user.type(input, "react{Enter}");
  await user.click(screen.getByRole("button", { name: "Remove react" }));
  expect(screen.queryByRole("button", { name: "Remove react" })).not.toBeInTheDocument();
  expect(input).toHaveFocus();
});

it("submits committed tags as repeated form values and disables editing when locked", async () => {
  const user = userEvent.setup();
  render(<form aria-label="Tags form"><TagInput aria-label="Tags" name="tags" defaultValue={["react"]} /></form>);
  await user.type(screen.getByRole("textbox", { name: "Tags" }), "design{Enter}");
  const form = screen.getByRole<HTMLFormElement>("form", { name: "Tags form" });
  expect(new FormData(form).getAll("tags")).toEqual(["react", "design"]);

  render(<TagInput aria-label="Locked tags" disabled defaultValue={["locked"]} />);
  expect(screen.getByRole("textbox", { name: "Locked tags" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Remove locked" })).toBeDisabled();
});
