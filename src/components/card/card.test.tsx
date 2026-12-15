import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { Card } from "./card";

it("defaults to a layered card with optional header actions and footer", () => {
  render(<Card heading="Projects" description="Studio workspace" actions={<button>Edit</button>} footer="3 projects">Project activity</Card>);
  const card = screen.getByRole("article", { name: "Projects" });
  expect(card).toHaveClass("bg-sato-layer-shell");
  expect(within(card).getByRole("button", { name: "Edit" })).toBeInTheDocument();
  expect(within(card).getByText("Project activity").parentElement).toHaveClass("bg-sato-layer-panel");
  expect(within(card).getByText("3 projects")).toBeInTheDocument();
});

it("supports a flat outlined variant", () => {
  render(<Card heading="Settings" variant="outline">Preferences</Card>);
  expect(screen.getByRole("article", { name: "Settings" })).toHaveClass("bg-sato-base");
  expect(screen.getByText("Preferences").parentElement).not.toHaveClass("shadow-sato-card");
});
