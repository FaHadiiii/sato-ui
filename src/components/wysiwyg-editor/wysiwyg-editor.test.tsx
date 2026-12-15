import { render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Field } from "../field";
import { WysiwygContent, WysiwygEditor, WysiwygToolbar, WysiwygToolbarButton } from ".";

it("initializes a custom toolbar and associates the editor with its field", async () => {
  render(
    <Field label="Project notes" description="Visible to your team.">
      <WysiwygEditor defaultValue="<p>Draft notes</p>">
        <WysiwygToolbar><WysiwygToolbarButton command="bold" /></WysiwygToolbar>
        <WysiwygContent />
      </WysiwygEditor>
    </Field>,
  );

  const editor = await screen.findByRole("textbox", { name: "Project notes" });
  expect(editor).toHaveAccessibleDescription("Visible to your team.");
  expect(editor).toHaveTextContent("Draft notes");
  const bold = screen.getByRole("button", { name: "Bold" });
  expect(bold).not.toHaveAttribute("aria-disabled", "true");
  expect(bold).toHaveAttribute("aria-pressed", "false");
  expect(screen.queryByRole("button", { name: "Italic" })).not.toBeInTheDocument();
});

it("synchronizes controlled HTML without reporting external changes as edits", async () => {
  const onValueChange = vi.fn();
  const view = render(
    <form aria-label="Project form">
      <WysiwygEditor aria-label="Notes" name="notes" value="<p>Initial</p>" onValueChange={onValueChange} />
    </form>,
  );
  const editor = await screen.findByRole("textbox", { name: "Notes" });
  const form = screen.getByRole<HTMLFormElement>("form", { name: "Project form" });

  expect(new FormData(form).get("notes")).toBe("<p>Initial</p>");
  view.rerender(
    <form aria-label="Project form">
      <WysiwygEditor aria-label="Notes" name="notes" value="<p><strong>Updated</strong></p>" onValueChange={onValueChange} readOnly />
    </form>,
  );

  await waitFor(() => expect(editor).toHaveAttribute("contenteditable", "false"));
  expect(editor.querySelector("strong")).toHaveTextContent("Updated");
  expect(new FormData(form).get("notes")).toBe("<p><strong>Updated</strong></p>");
  expect(onValueChange).not.toHaveBeenCalled();

  view.rerender(
    <form aria-label="Project form">
      <WysiwygEditor aria-label="Notes" name="notes" value="<p>Updated</p>" disabled />
    </form>,
  );
  expect(new FormData(form).has("notes")).toBe(false);
});
