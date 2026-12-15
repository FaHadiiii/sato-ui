import * as React from "react";
import { RiArrowDownSLine, RiArrowUpDownLine, RiArrowUpSLine } from "@remixicon/react";
import { Button } from "../button";
import { Table, type TableProps } from "./table";

type Renderable<Context extends object> = React.ReactNode | React.ComponentType<Context>;

interface Column<HeaderContext extends object> {
  columnDef: { header?: Renderable<HeaderContext> };
  getCanSort(): boolean;
  getIsSorted(): false | "asc" | "desc";
  getToggleSortingHandler(): ((event: unknown) => void) | undefined;
}

interface Header<HeaderContext extends object> {
  id: string;
  colSpan: number;
  isPlaceholder: boolean;
  column: Column<HeaderContext>;
  getContext(): HeaderContext;
}

interface Cell<CellContext extends object> {
  id: string;
  column: { columnDef: { cell?: Renderable<CellContext> } };
  getContext(): CellContext;
}

/** View-facing subset of a TanStack Table v8 instance. */
export interface DataTableModel<HeaderContext extends object, CellContext extends object> {
  getHeaderGroups(): readonly { id: string; headers: readonly Header<HeaderContext>[] }[];
  getRowModel(): { rows: readonly { id: string; getVisibleCells(): readonly Cell<CellContext>[] }[] };
  getVisibleLeafColumns(): readonly unknown[];
}

export interface DataTableProps<HeaderContext extends object, CellContext extends object>
  extends Omit<TableProps, "children"> {
  table: DataTableModel<HeaderContext, CellContext>;
  flexRender: <Context extends object>(value: Renderable<Context>, context: Context) => React.ReactNode;
  caption?: React.ReactNode;
  emptyMessage?: React.ReactNode;
}

function DataTableView<HeaderContext extends object, CellContext extends object>(
  { table, flexRender, caption, emptyMessage = "No results.", ...props }: DataTableProps<HeaderContext, CellContext>,
  ref: React.ForwardedRef<HTMLTableElement>,
) {
  const { rows } = table.getRowModel();

  return (
    <Table ref={ref} {...props}>
      {caption != null && <caption>{caption}</caption>}
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => {
              const { column } = header;
              const sort = column.getIsSorted();
              const Icon = sort === "asc" ? RiArrowUpSLine : sort === "desc" ? RiArrowDownSLine : RiArrowUpDownLine;
              const content = !header.isPlaceholder && flexRender(column.columnDef.header, header.getContext());
              const sortable = !header.isPlaceholder && header.colSpan === 1 && column.getCanSort();
              return (
                <th key={header.id} colSpan={header.colSpan}
                  scope={header.isPlaceholder ? undefined : header.colSpan > 1 ? "colgroup" : "col"}
                  aria-sort={sortable && sort ? (sort === "asc" ? "ascending" : "descending") : undefined}>
                  {sortable ? (
                    <Button variant="ghost" size="sm" onClick={column.getToggleSortingHandler()}>
                      {content}<Icon aria-hidden="true" className="text-sato-ink-subtle" />
                    </Button>
                  ) : content}
                </th>
              );
            })}
          </tr>
        ))}
      </thead>
      <tbody>
        {rows.length ? rows.map((row) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
            ))}
          </tr>
        )) : <tr><td colSpan={Math.max(1, table.getVisibleLeafColumns().length)} className="text-center text-sato-ink-subtle">{emptyMessage}</td></tr>}
      </tbody>
    </Table>
  );
}

export const DataTable = React.forwardRef(DataTableView) as <
  HeaderContext extends object,
  CellContext extends object,
>(
  props: DataTableProps<HeaderContext, CellContext> & React.RefAttributes<HTMLTableElement>,
) => React.ReactElement;
