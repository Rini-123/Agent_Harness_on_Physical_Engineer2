import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/data-table";

interface TestRow {
  id: string;
  name: string;
  score: number;
}

const rows: readonly TestRow[] = [
  { id: "R-3", name: "Gamma", score: 3 },
  { id: "R-1", name: "Alpha", score: 1 },
  { id: "R-2", name: "Beta", score: 2 },
];

const columns: readonly DataTableColumn<TestRow>[] = [
  {
    id: "id",
    header: "ID",
    accessor: (row) => row.id,
    sortable: true,
  },
  {
    id: "name",
    header: "Name",
    accessor: (row) => row.name,
    sortable: true,
  },
  {
    id: "score",
    header: "Score",
    accessor: (row) => row.score,
    sortable: true,
  },
];

describe("DataTable", () => {
  it("sorts columns and paginates records", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={rows}
        getRowKey={(row) => row.id}
        pageSize={2}
      />,
    );

    const table = screen.getByRole("table");
    await user.click(
      within(table).getByRole("button", { name: "Sort by Name" }),
    );

    const firstDataRow = within(table).getAllByRole("row")[1];
    expect(firstDataRow).toHaveTextContent("Alpha");

    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    expect(screen.getByText("Gamma")).toBeInTheDocument();
  });

  it("renders a helpful empty state and action", () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        getRowKey={(row) => row.id}
        emptyTitle="Nothing here"
        emptyMessage="Change the filters."
        emptyAction={<button type="button">Reset</button>}
      />,
    );

    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Change the filters.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });
});
