/*
 * Echoes React
 * Copyright (C) 2023-2025 SonarSource Sàrl
 * mailto:info AT sonarsource DOT com
 *
 * This program is free software; you can redistribute it and/or
 * modify it under the terms of the GNU Lesser General Public
 * License as published by the Free Software Foundation; either
 * version 3 of the License, or (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU
 * Lesser General Public License for more details.
 *
 * You should have received a copy of the GNU Lesser General Public License
 * along with this program; if not, write to the Free Software Foundation,
 * Inc., 51 Franklin Street, Fifth Floor, Boston, MA  02110-1301, USA.
 */

import { fireEvent, screen } from '@testing-library/react';
import { render } from '~common/helpers/test-utils';
import { SelectAsync, SelectAsyncProps } from '..';

const data = [
  { value: 'o-cheese', label: 'cheese' },
  { value: 'o-bread', label: 'bread' },
  { value: 'o-salad', label: 'salad' },
  { value: 'o-no', label: 'oh, no!' },
];

it('should behave as expected', async () => {
  const onChange = jest.fn();
  const onSearch = jest.fn();

  const { user, container } = setupSelectAsync({ onChange, onSearch });

  await user.click(screen.getByRole('combobox', { name: 'select' }));

  expect(screen.getByRole('listbox')).toBeInTheDocument();
  expect(screen.getAllByRole('option')).toHaveLength(4);

  await expect(container).toHaveNoA11yViolations();

  await user.type(screen.getByRole('combobox', { name: 'select' }), 'ad');

  expect(onSearch).toHaveBeenCalledTimes(2); // 'a', and 'ad'
  expect(onSearch).toHaveBeenLastCalledWith('ad');

  onSearch.mockClear();

  await user.click(screen.getByRole('option', { name: 'salad' }));

  expect(onChange).toHaveBeenLastCalledWith('o-salad', data[2]);
  expect(onSearch).not.toHaveBeenCalled();
});

it('should reset the value and the search query when clicking the clear button', async () => {
  const onChange = jest.fn();
  const onSearch = jest.fn();

  const { user } = setupSelectAsync({ onChange, onSearch, value: 'o-salad' });

  await user.type(screen.getByRole('combobox', { name: 'select' }), 'x');
  onSearch.mockClear();

  await user.click(screen.getByRole('button', { name: 'Clear select field' }));

  expect(onChange).toHaveBeenCalledWith(null, null);
  expect(onSearch).toHaveBeenCalledWith('');
});

it('repeats an earlier query after selecting a result and synchronizing the controlled value', async () => {
  const onSearch = jest.fn();
  const { user, rerender } = setupSelectAsync({ onSearch });
  const input = screen.getByRole('combobox', { name: 'select' });

  await user.click(input);
  await user.paste('ad');

  onSearch.mockClear();

  await user.click(screen.getByRole('option', { name: 'salad' }));

  rerender(createSelectAsync({ onSearch, value: 'o-salad' }));

  expect(onSearch).not.toHaveBeenCalled();
  expect(input).toHaveValue('salad');

  await user.click(input);
  await user.keyboard('{Control>}a{/Control}');
  await user.paste('ad');

  expect(onSearch).toHaveBeenCalledTimes(1);
  expect(onSearch).toHaveBeenLastCalledWith('ad');
});

it('searches for a previously selected label after editing the input', async () => {
  const onSearch = jest.fn();
  const { user, rerender } = setupSelectAsync({ onSearch });
  const input = screen.getByRole('combobox', { name: 'select' });

  await user.click(input);
  await user.click(screen.getByRole('option', { name: 'salad' }));

  rerender(createSelectAsync({ onSearch, value: 'o-salad' }));

  await user.click(input);
  await user.keyboard('{Control>}a{/Control}');
  await user.paste('other');

  onSearch.mockClear();

  await user.keyboard('{Control>}a{/Control}');
  await user.paste('salad');

  expect(onSearch).toHaveBeenCalledTimes(1);
  expect(onSearch).toHaveBeenLastCalledWith('salad');
});

it('keeps unchanged query events deduplicated when options update', async () => {
  const onSearch = jest.fn();
  const { user, rerender } = setupSelectAsync({ onSearch });
  const input = screen.getByRole('combobox', { name: 'select' });

  await user.click(input);
  await user.paste('ad');

  rerender(createSelectAsync({ onSearch, data: [...data] }));

  expect(onSearch).toHaveBeenCalledTimes(1);
  expect(onSearch).toHaveBeenLastCalledWith('ad');
});

it('searches for the pending label when the controlled parent has not accepted the selection', async () => {
  const onSearch = jest.fn();
  const { user, rerender } = setupSelectAsync({ onSearch, value: null });
  const input = screen.getByRole('combobox', { name: 'select' });

  await user.click(input);
  await user.paste('ad');
  await user.click(screen.getByRole('option', { name: 'salad' }));

  onSearch.mockClear();

  await user.click(input);
  await user.keyboard('{Control>}a{/Control}');
  await user.paste('salad');

  expect(onSearch).toHaveBeenCalledTimes(1);
  expect(onSearch).toHaveBeenLastCalledWith('salad');

  onSearch.mockClear();

  rerender(createSelectAsync({ onSearch, value: 'o-salad' }));

  expect(onSearch).not.toHaveBeenCalled();
});

it.each([undefined, null, '', 'unknown'])(
  'resets the query on blur when value is %p without a matching option',
  async (value) => {
    const onSearch = jest.fn();
    const { user } = setupSelectAsync({ onSearch, value });
    const input = screen.getByRole('combobox', { name: 'select' });

    await user.click(input);
    await user.paste('ad');

    onSearch.mockClear();

    await user.tab();

    expect(input).toHaveValue('');
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenLastCalledWith('');
  },
);

it('treats unfocused autofill as selection without starting a search', () => {
  const onChange = jest.fn();
  const onSearch = jest.fn();

  setupSelectAsync({ onChange, onSearch });

  fireEvent.change(screen.getByRole('combobox', { name: 'select' }), {
    target: { value: 'salad' },
  });

  expect(onChange).toHaveBeenCalledWith('o-salad', data[2]);
  expect(onSearch).not.toHaveBeenCalled();
});

it.each([
  { kind: 'flat', items: data },
  { kind: 'grouped', items: [{ group: 'Food', items: data }] },
])('searches after accepting a selection removed from $kind search results', async ({ items }) => {
  const onSearch = jest.fn();
  const { user, rerender } = setupSelectAsync({ data: items, onSearch, value: null });
  const input = screen.getByRole('combobox', { name: 'select' });

  await user.click(input);
  await user.paste('ad');
  await user.click(screen.getByRole('option', { name: 'salad' }));
  await user.click(input);
  await user.keyboard('{Control>}a{/Control}');
  await user.paste('other');

  rerender(createSelectAsync({ data: [], onSearch, value: 'o-salad' }));
  onSearch.mockClear();

  await user.keyboard('{Control>}a{/Control}');
  await user.paste('salad');

  expect(onSearch).toHaveBeenCalledTimes(1);
  expect(onSearch).toHaveBeenLastCalledWith('salad');
});

function createSelectAsync(props: Partial<SelectAsyncProps> = {}) {
  return (
    <SelectAsync
      ariaLabel="select"
      data={data}
      onChange={jest.fn()}
      onSearch={jest.fn()}
      value={undefined}
      {...props}
    />
  );
}

function setupSelectAsync(props: Partial<SelectAsyncProps> = {}) {
  return render(createSelectAsync(props));
}
