import { useMemo, useState, type ReactNode } from "react";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessor: (row: T) => string | number | null | undefined;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  getRowKey: (row: T) => string;
  pageSize?: number;
  caption?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: ReactNode;
  tableLabel?: string;
}

type SortDirection = "asc" | "desc";

interface SortState {
  columnId: string;
  direction: SortDirection;
}

function compareValues(
  left: string | number | null | undefined,
  right: string | number | null | undefined,
): number {
  if (left === right) {
    return 0;
  }
  if (left === null || left === undefined) {
    return 1;
  }
  if (right === null || right === undefined) {
    return -1;
  }
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function DataTable<T>({
  columns,
  data,
  getRowKey,
  pageSize = 5,
  caption = "Data table",
  emptyTitle = "No records to display",
  emptyMessage = "There are no records matching the current view.",
  emptyAction,
  tableLabel = "Data table",
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState | null>(null);
  const [page, setPage] = useState(1);
  const effectivePageSize = Math.max(1, pageSize);

  const sortedData = useMemo(() => {
    if (!sort) {
      return [...data];
    }

    const column = columns.find((item) => item.id === sort.columnId);
    if (!column) {
      return [...data];
    }

    const direction = sort.direction === "asc" ? 1 : -1;
    return [...data].sort(
      (left, right) =>
        direction * compareValues(column.accessor(left), column.accessor(right)),
    );
  }, [columns, data, sort]);

  const pageCount = Math.max(
    1,
    Math.ceil(sortedData.length / effectivePageSize),
  );
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * effectivePageSize;
  const pageData = sortedData.slice(
    startIndex,
    startIndex + effectivePageSize,
  );

  function handleSort(column: DataTableColumn<T>) {
    if (!column.sortable) {
      return;
    }

    setSort((current) => {
      if (current?.columnId !== column.id) {
        return { columnId: column.id, direction: "asc" };
      }

      return {
        columnId: column.id,
        direction: current.direction === "asc" ? "desc" : "asc",
      };
    });
  }

  return (
    <div className="table-card">
      <div className="table-scroll">
        <table aria-label={tableLabel}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => {
                const isCurrentSort = sort?.columnId === column.id;
                const ariaSort = isCurrentSort
                  ? sort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : undefined;

                return (
                  <th key={column.id} scope="col" aria-sort={ariaSort}>
                    {column.sortable ? (
                      <button
                        type="button"
                        className="sort-button"
                        onClick={() => handleSort(column)}
                        aria-label={`Sort by ${column.header}`}
                      >
                        {column.header}
                        <span aria-hidden="true">
                          {isCurrentSort
                            ? sort.direction === "asc"
                              ? "↑"
                              : "↓"
                            : "↕"}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="table-empty" role="status">
                    <strong>{emptyTitle}</strong>
                    <p>{emptyMessage}</p>
                    {emptyAction}
                  </div>
                </td>
              </tr>
            ) : (
              pageData.map((row) => (
                <tr key={getRowKey(row)}>
                  {columns.map((column) => (
                    <td key={column.id}>
                      {column.render
                        ? column.render(row)
                        : column.accessor(row) ?? "Unavailable"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.length > 0 ? (
        <nav className="pagination" aria-label="Table pagination">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            Previous
          </button>
          <span aria-live="polite">
            Page {currentPage} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
            disabled={currentPage === pageCount}
            aria-label="Next page"
          >
            Next
          </button>
        </nav>
      ) : null}
    </div>
  );
}
