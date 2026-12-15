import { render, screen } from "@testing-library/react";
import { RiCheckLine } from "@remixicon/react";
import { expect, it } from "vitest";
import { Badge, badgeVariants } from "./badge";

it("renders primary, outline, and dashed beta badges", () => {
  render(
    <>
      <Badge>Primary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="beta">Beta</Badge>
    </>,
  );

  expect(screen.getByText("Primary")).toHaveClass("bg-sato-accent", "text-sato-accent-ink");
  expect(screen.getByText("Outline")).toHaveClass("border-solid", "bg-sato-base");
  expect(screen.getByText("Beta")).toHaveClass("border-dashed", "border-sato-accent");
});

it("renders a status dot in place of an icon for dot appearance", () => {
  render(
    <>
      <Badge variant="success" appearance="dot" icon={RiCheckLine}>Healthy</Badge>
      <Badge variant="success" icon={RiCheckLine}>Verified</Badge>
    </>,
  );

  expect(screen.getByText("Healthy").querySelector(".bg-sato-success")).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByText("Healthy").querySelector("svg")).not.toBeInTheDocument();
  expect(screen.getByText("Verified").querySelector("svg")).toBeInTheDocument();
});

it("preserves legacy tone and ghost usage", () => {
  render(<Badge tone="success" variant="ghost">Ghost</Badge>);
  expect(screen.getByText("Ghost")).toHaveClass("bg-transparent", "text-sato-success");
  expect(badgeVariants({ tone: "accent" })).toContain("bg-sato-accent");
});
