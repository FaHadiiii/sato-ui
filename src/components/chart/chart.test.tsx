import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Chart } from "./chart";

it("shows exact bar values and omits nonfinite points", () => {
  render(<Chart type="bar" title="Requests" formatValue={(value) => value + " req"} data={[
    { label: "East", value: 1200 },
    { label: "West", value: 0 },
    { label: "Invalid", value: Infinity },
  ]} />);
  const table = within(screen.getByRole("table", { name: "Requests" }));
  expect(table.getByRole("cell", { name: "1200 req" })).toBeInTheDocument();
  expect(table.getByRole("cell", { name: "0 req" })).toBeInTheDocument();
  expect(table.queryByRole("rowheader", { name: "Invalid" })).not.toBeInTheDocument();
});

it("exposes exact signed values for a column plot", async () => {
  const user = userEvent.setup();
  render(<Chart type="column" title="Net projects" data={[
    { label: "Gained", value: 12 },
    { label: "Lost", value: -8 },
  ]} />);
  await user.click(screen.getByText("View chart data"));
  const table = within(screen.getByRole("table", { name: "Net projects data" }));
  expect(table.getByRole("cell", { name: "-8" })).toBeVisible();
  expect(table.getByRole("cell", { name: "12" })).toBeVisible();
});

it("shows shares for a donut and an empty state when there is no positive total", () => {
  const { rerender } = render(<Chart type="donut" title="Channels" data={[
    { label: "API", value: 3 },
    { label: "Dashboard", value: 1 },
  ]} />);
  expect(screen.getByText("(75%)")).toBeInTheDocument();
  expect(screen.getByText("(25%)")).toBeInTheDocument();

  rerender(<Chart type="donut" title="Channels" data={[{ label: "API", value: 0 }]} />);
  expect(screen.getByText("No data to display.")).toBeInTheDocument();
});
