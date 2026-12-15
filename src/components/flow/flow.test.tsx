import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Flow } from "./flow";

it("renders sequential stages with grouped parallel steps", () => {
  render(<Flow stages={[{ id: "start", steps: [{ id: "read", label: "Read" }] }, {
    id: "parallel", steps: [{ id: "save", label: "Save" }, { id: "send", label: "Send" }],
  }]} />);
  expect(screen.getByRole("list", { name: "Parallel steps" })).toHaveTextContent("SaveSend");
  expect(screen.getByText("Read")).toBeVisible();
});
