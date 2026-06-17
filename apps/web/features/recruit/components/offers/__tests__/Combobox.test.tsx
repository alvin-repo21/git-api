import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Combobox } from '@payezy/ui';

interface Row {
  id: string;
  name: string;
}

const ITEMS: Row[] = [
  { id: 'a', name: 'Ada Lovelace' },
  { id: 'b', name: 'Bryan May' },
];

function setup(overrides: Record<string, unknown> = {}) {
  const onValueChange = vi.fn();
  const onSearchChange = vi.fn();
  render(
    <Combobox<Row>
      items={ITEMS}
      selectedItem={null}
      onValueChange={onValueChange}
      searchValue=""
      onSearchChange={onSearchChange}
      getItemKey={(r) => r.id}
      renderItem={(r) => <span>{r.name}</span>}
      renderValue={(r) => <span>{r.name}</span>}
      placeholder="Pick person"
      searchPlaceholder="Search…"
      {...overrides}
    />,
  );
  return { onValueChange, onSearchChange };
}

describe('Combobox', () => {
  it('shows placeholder when nothing selected', () => {
    setup();
    expect(screen.getByRole('button')).toHaveTextContent('Pick person');
  });

  it('opens on click and renders all items', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button'));
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('Bryan May')).toBeInTheDocument();
  });

  it('calls onSearchChange when typing', async () => {
    const user = userEvent.setup();
    const { onSearchChange } = setup();
    await user.click(screen.getByRole('button'));
    await user.type(screen.getByPlaceholderText('Search…'), 'Ada');
    expect(onSearchChange).toHaveBeenCalled();
  });

  it('calls onValueChange with key and item when an item is selected', async () => {
    const user = userEvent.setup();
    const { onValueChange } = setup();
    await user.click(screen.getByRole('button'));
    await user.click(screen.getByText('Ada Lovelace'));
    expect(onValueChange).toHaveBeenCalledWith('a', ITEMS[0]);
  });

  it('shows emptyText when there are no items and not loading', async () => {
    const user = userEvent.setup();
    setup({ items: [], emptyText: 'Nobody here' });
    await user.click(screen.getByRole('button'));
    expect(screen.getByText('Nobody here')).toBeInTheDocument();
  });

  it('renders the selected value via renderValue', () => {
    setup({ selectedItem: ITEMS[1] });
    expect(screen.getByRole('button')).toHaveTextContent('Bryan May');
  });
});
