import type { ReactNode } from 'react';
import {
  type ColumnDef,
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  FlexRender,
  globalFilteringFeature,
  type ReactTable,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  type TableOptions,
  useTable,
} from '@tanstack/react-table';

const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns,
  globalFilteringFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

export type DataTableColumn<TData extends object> = ColumnDef<
  typeof features,
  TData
>;

type TableActionsRenderer<TData extends object> =
  ReactNode | ((table: ReactTable<typeof features, TData>) => ReactNode);

interface DataTableProps<TData extends object> {
  columns: DataTableColumn<TData>[];
  data: TData[];
  filterPlaceholder?: string;
  globalFilter?: 'left' | 'right' | 'none'; // Controls the position of the search box
  initialState?: TableOptions<typeof features, TData>['initialState'];
  tableActions?: TableActionsRenderer<TData>;
}

export const DataTable = <TData extends object>({
  columns,
  data,
  filterPlaceholder = 'Search all columns...',
  globalFilter = 'right',
  initialState,
  tableActions,
}: DataTableProps<TData>) => {
  const table = useTable({
    columns,
    data,
    features,
    initialState,
  });

  const filterControl =
    globalFilter === 'none' ? null : (
      <div className="input input-bordered flex items-center gap-2 w-full max-w-sm">
        <svg
          aria-hidden="true"
          className="h-[1em] opacity-50"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
          </g>
        </svg>
        <input
          aria-label="Search table"
          className="grow"
          onChange={(e) => table.setGlobalFilter(e.target.value)}
          placeholder={filterPlaceholder}
          type="text"
          value={table.state.globalFilter ?? ''}
        />
        {table.state.globalFilter && (
          <button
            aria-label="Clear table search"
            className="btn btn-ghost btn-sm btn-circle"
            onClick={() => table.setGlobalFilter('')}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="currentColor"
              viewBox="0 0 16 16"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8 9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06 8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8 6.94 5.28 4.22Z" />
            </svg>
          </button>
        )}
      </div>
    );

  const resolvedTableActions =
    typeof tableActions === 'function' ? tableActions(table) : tableActions;

  const toolbarItems =
    globalFilter === 'left'
      ? [filterControl, resolvedTableActions]
      : [resolvedTableActions, filterControl];
  const hasToolbar = toolbarItems.some(Boolean);

  return (
    <div className="space-y-4">
      {hasToolbar && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {toolbarItems.map((item, index) =>
            item ? <div key={index}>{item}</div> : null
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        {' '}
        {/* enables horizontal scroll on small screens */}
        <table className="table table-zebra w-full">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    aria-sort={
                      header.column.getIsSorted() === 'asc'
                        ? 'ascending'
                        : header.column.getIsSorted() === 'desc'
                          ? 'descending'
                          : undefined
                    }
                    key={header.id}
                    scope="col"
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        className="flex w-full items-center gap-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                        onClick={header.column.getToggleSortingHandler()}
                        type="button"
                      >
                        <FlexRender header={header} />
                        <span aria-hidden="true">
                          {header.column.getIsSorted() === 'asc'
                            ? '▲'
                            : header.column.getIsSorted() === 'desc'
                              ? '▼'
                              : ''}
                        </span>
                      </button>
                    ) : (
                      <FlexRender header={header} />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    <FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {/* (Optional) Pagination controls */}
        <div className="flex justify-end space-x-2 py-2">
          <button
            className="btn btn-xs"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            type="button"
          >
            Previous
          </button>
          <button
            className="btn btn-xs"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            type="button"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
