import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Table } from "./table";

it("preserves native table, caption, and header semantics", () => {
  render(<Table><caption>Projects</caption><thead><tr><th scope="col">Name</th></tr></thead><tbody><tr><td>Sato</td></tr></tbody></Table>);
  expect(screen.getByRole("table", { name: "Projects" })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Name" })).toBeInTheDocument();
  expect(screen.getByRole("cell", { name: "Sato" })).toBeInTheDocument();
});
