import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { DataTable, type DataTableModel } from "./data-table";

function StatefulModel({ empty }: { empty?: boolean }) {
  const [ascending, setAscending] = React.useState(false);
  const table: DataTableModel<object, { name: string }> = {
    getVisibleLeafColumns: () => ["name"],
    getHeaderGroups: () => [{ id: "header", headers: [{
      id: "name",
      colSpan: 1,
      isPlaceholder: false,
      column: {
        columnDef: { header: "Project" },
        getCanSort: () => true,
        getIsSorted: () => ascending ? "asc" : false,
        getToggleSortingHandler: () => () => setAscending(true),
      },
      getContext: () => ({}),
    }] }],
    getRowModel: () => ({
      rows: (empty ? [] : ascending ? ["Archive", "Studio"] : ["Studio", "Archive"]).map((name) => ({
        id: name,
        getVisibleCells: () => [{
          id: name,
          column: { columnDef: { cell: (context: { name: string }) => context.name } },
          getContext: () => ({ name }),
        }],
      })),
    }),
  };

  return <DataTable
    table={table}
    caption="Projects"
    flexRender={(value, context) => typeof value === "function" ? React.createElement(value, context) : value}
  />;
}

it("renders the current row model and delegates sorting to the column", async () => {
  const user = userEvent.setup();
  render(<StatefulModel />);
  expect(screen.getByRole("table", { name: "Projects" })).toBeInTheDocument();
  expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["Studio", "Archive"]);
  await user.click(screen.getByRole("button", { name: "Project" }));
  expect(screen.getByRole("columnheader", { name: "Project" })).toHaveAttribute("aria-sort", "ascending");
  expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["Archive", "Studio"]);
});

it("displays an empty state for an empty row model", () => {
  render(<StatefulModel empty />);
  expect(screen.getByRole("cell", { name: "No results." })).toBeInTheDocument();
});
