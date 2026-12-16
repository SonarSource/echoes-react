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

import { forwardRef, useCallback, useRef } from 'react';
import { PropsWithLabels } from '~types/utils';
import { SelectBase, SelectBaseProps } from './SelectCommons';

export type SelectAsyncProps = Omit<SelectBaseProps, 'filter' | 'isSearchable' | 'onSearch'> &
  Required<Pick<SelectBaseProps, 'onSearch'>>;

export const SelectAsync = forwardRef<HTMLInputElement, PropsWithLabels<SelectAsyncProps>>(
  (props, ref) => {
    const { onChange, onSearch, value, ...selectProps } = props;

    const previousSearchQuery = useRef<string>('');

    const handleSearchInput = useCallback(
      (searchQuery: string) => {
        if (searchQuery !== previousSearchQuery.current) {
          previousSearchQuery.current = searchQuery;
          onSearch(searchQuery);
        }
      },
      [onSearch],
    );

    // Mantine reports both input edits and automatic selected-label updates here. Input edits
    // have already reached handleSearchInput during capture, so nonempty updates only record text.
    // Example: search for "ad", then select "salad". Set previousSearchQuery to "salad".
    // Otherwise it still contains "ad", and searching for "ad" again is ignored as a duplicate.
    // Empty resets still notify consumers so they can restore their default suggestions
    const handleSearchChange = useCallback(
      (searchQuery: string) => {
        if (searchQuery === '') {
          handleSearchInput(searchQuery);
        } else {
          previousSearchQuery.current = searchQuery;
        }
      },
      [handleSearchInput],
    );

    return (
      <SelectBase
        filter={() => true} // Filtering is done on search
        isSearchable
        onChange={onChange}
        onSearch={handleSearchChange}
        onSearchInput={handleSearchInput}
        ref={ref}
        value={value ?? null}
        {...selectProps}
      />
    );
  },
);
SelectAsync.displayName = 'SelectAsync';
