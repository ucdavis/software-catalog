import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { DataTable } from '@/shared/dataTable.tsx';

afterEach(cleanup);

describe('data table keyboard controls', () => {
  it('sorts with the keyboard and exposes the sort direction', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={[{ accessorKey: 'name', header: 'Name' }]}
        data={[{ name: 'Zoe' }, { name: 'Ada' }]}
        globalFilter="none"
      />
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'Name' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('columnheader')).toHaveAttribute(
      'aria-sort',
      'ascending'
    );
    expect(
      within(screen.getAllByRole('row')[1]).getByRole('cell')
    ).toHaveTextContent('Ada');

    await user.keyboard(' ');
    expect(screen.getByRole('columnheader')).toHaveAttribute(
      'aria-sort',
      'descending'
    );
    expect(
      within(screen.getAllByRole('row')[1]).getByRole('cell')
    ).toHaveTextContent('Zoe');
  });

  it('provides named search and clear controls', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={[{ accessorKey: 'name', header: 'Name' }]}
        data={[{ name: 'Zoe' }, { name: 'Ada' }]}
      />
    );

    const search = screen.getByRole('textbox', { name: 'Search table' });
    await user.type(search, 'Ada');
    expect(screen.queryByRole('cell', { name: 'Zoe' })).not.toBeInTheDocument();
    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Clear table search' })
    ).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(search).toHaveValue('');
    expect(screen.getByRole('cell', { name: 'Zoe' })).toBeInTheDocument();
  });

  it('paginates filtered rows and resets to the first page when searching', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={[{ accessorKey: 'name', header: 'Name' }]}
        data={[{ name: 'Ada' }, { name: 'Ben' }, { name: 'Ann' }]}
        initialState={{ pagination: { pageIndex: 0, pageSize: 1 } }}
      />
    );

    const next = screen.getByRole('button', { name: 'Next' });
    const previous = screen.getByRole('button', { name: 'Previous' });
    expect(previous).toBeDisabled();
    await user.click(next);
    expect(screen.getByRole('cell')).toHaveTextContent('Ben');

    await user.type(screen.getByRole('textbox', { name: 'Search table' }), 'A');
    expect(screen.getByRole('cell')).toHaveTextContent('Ada');
    expect(previous).toBeDisabled();
    await user.click(next);
    expect(screen.getByRole('cell')).toHaveTextContent('Ann');
    expect(next).toBeDisabled();
  });
});
