import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("renders and handles clicks", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("applies variant and size classes", () => {
    render(
      <Button variant="secondary" size="sm">
        Cancel
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Cancel" })).toHaveClass("bg-sato-base", "h-7");
  });

  it("disables itself while loading", () => {
    render(<Button loading>Saving</Button>);

    const button = screen.getByRole("button", { name: "Saving" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("adds the elevated gradient layer to emphasis buttons", () => {
    render(<Button>Primary</Button>);

    const button = screen.getByRole("button", { name: "Primary" });
    expect(button).toHaveClass("rounded-sato-control");
    expect(button).not.toHaveClass("rounded-sato-card");
    expect(button).toHaveAttribute("style", expect.stringContaining("--sato-button-top"));
    expect(button.style.getPropertyValue("--sato-button-bottom")).toBe("var(--sato-raised-bottom)");
    expect(button.querySelector(".bg-linear-to-b")).toBeInTheDocument();
  });

  it("supports Base UI render prop", () => {
    render(
      <Button variant="secondary" nativeButton={false} render={<a href="/docs" />}>
        Docs
      </Button>,
    );

    const linkButton = screen.getByRole("button", { name: "Docs" });
    expect(linkButton.tagName).toBe("A");
    expect(linkButton).toHaveAttribute("href", "/docs");
  });
});
