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

import styled from '@emotion/styled';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComponentProps, useCallback, useState } from 'react';
import { fn } from 'storybook/test';
import { cssVar, FormFieldWidth, MessageCallout, MessageVariety, Text } from '../../src';
import { IconPeople } from '../../src/components/icons';
import { SelectAsync, SelectOption } from '../../src/components/select';
import {
  formFieldsArgTypes,
  iconsElementsArgType,
  toDisabledControlArgType,
} from '../helpers/arg-types';
import { selectViewportDecorator, selectViewportOptions } from './SelectViewport';

const meta: Meta<typeof SelectAsync> = {
  component: SelectAsync,
  title: 'Echoes Components/Select/SelectAsync',
  argTypes: {
    ...formFieldsArgTypes,
    valueIcon: iconsElementsArgType,
    ...toDisabledControlArgType('onChange', 'onOpen'),
  },
};

export default meta;

type Story = StoryObj<typeof SelectAsync>;

export const SimpleAsync: Story = {
  args: { onSearch: fn() },
  render: (args) => (
    <SelectAsyncExample>
      <MessageCallout title="Try repeating a search" variety={MessageVariety.Info}>
        <Text as="ol">
          <li>
            Search for <strong>ad</strong> and select <strong>salad</strong>.
          </li>

          <li>
            Reopen the dropdown, select all text and enter <strong>ad</strong> again.
          </li>

          <li>Watch the search history below update with another entry.</li>
        </Text>
      </MessageCallout>

      <Wrapper args={args} />

      <Text as="p" isSubtle size="small">
        <strong>Expected:</strong> Two searches for <strong>ad</strong>, with no extra search when
        you select an option.
      </Text>
    </SelectAsyncExample>
  ),
};

export const WithCustomItemComponent: Story = {
  args: {},
  render: (args) => (
    <div>
      <Wrapper args={{ ...args, optionComponent: SelectItemComponent }} />
    </div>
  ),
};

export const ScrollableDropdown: Story = {
  args: {
    ariaLabel: 'Scrollable select',
    data: selectViewportOptions,
    isNotClearable: true,
    onOpen: fn(),
    onSearch: fn(),
    width: FormFieldWidth.Medium,
  },
  decorators: [selectViewportDecorator],
  render: (args) => <SelectAsyncViewport {...args} />,
};

function SelectAsyncViewport(args: Readonly<ComponentProps<typeof SelectAsync>>) {
  const [value, setValue] = useState(args.value);

  return <SelectAsync {...args} onChange={setValue} value={value} />;
}

SelectAsyncViewport.displayName = 'SelectAsyncViewport';

const SEARCH_DELAY = 1000;

const data = [
  { value: 'o-cheese', label: 'cheese' },
  { value: 'o-bread', label: 'bread' },
  { value: 'o-salad', label: 'salad' },
  { value: 'o-no', label: 'oh, no!' },
];
interface Props {
  args: ComponentProps<typeof SelectAsync>;
}

function Wrapper({ args }: Props) {
  const { onSearch } = args;
  const [options, setOptions] = useState(data);
  const [loading, setLoading] = useState(false);
  const [selection, setSelection] = useState<string>();
  const [searches, setSearches] = useState<string[]>([]);

  const doSearch = useCallback(
    (q: string) => {
      setSearches((previous) => [...previous, q]);
      onSearch?.(q);
      setLoading(true);
      setTimeout(() => {
        setOptions(data.filter((d) => d.label.includes(q)));
        setLoading(false);
      }, SEARCH_DELAY);
    },
    [onSearch],
  );

  const doChange = useCallback(
    (selection: string | null) => {
      setSelection(selection ?? undefined);
    },
    [setSelection],
  );

  return (
    <div style={{ width: 600 }}>
      <SelectAsync
        {...args}
        data={options}
        isLoading={args.isLoading ?? loading}
        onChange={doChange}
        onSearch={doSearch}
        value={selection}
      />
      <br />
      <div>Selected: {selection ?? '- None -'}</div>

      <SelectAsyncSearchHistory
        title={`Searches (${searches.length})`}
        variety={MessageVariety.Info}>
        <Text as="p" isHighlighted size="large">
          {searches.length === 0
            ? 'No searches yet'
            : searches.map((query) => query || '(empty)').join(' → ')}
        </Text>
      </SelectAsyncSearchHistory>
    </div>
  );
}

Wrapper.displayName = 'SelectAsyncStory';

function SelectItemComponent({ label }: Readonly<SelectOption>) {
  return (
    <>
      <IconPeople />
      <span>{label}</span> <br />
      <span>This is an item!</span>
    </>
  );
}

SelectItemComponent.displayName = 'SelectItem';

const SelectAsyncExample = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${cssVar('dimension-space-200')};
  max-width: 100%;
  width: min-content;
`;

SelectAsyncExample.displayName = 'SelectAsyncExample';

const SelectAsyncSearchHistory = styled(MessageCallout)`
  margin-top: ${cssVar('dimension-space-200')};
`;

SelectAsyncSearchHistory.displayName = 'SelectAsyncSearchHistory';
