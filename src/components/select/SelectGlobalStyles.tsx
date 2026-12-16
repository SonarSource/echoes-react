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

import { css, Global } from '@emotion/react';
import { cssVar } from '~utils/design-tokens';

/*
 * These styles are meant for the dropdown part of the select, which can be portalled.
 * In that case, they aren't children of the root component, so they aren't scoped to the SelectStyled
 * wrapper below.
 * Instead, these styles are added as Global emotion styles in the EchoesProvider.
 */
export function SelectGlobalStyles() {
  return <Global styles={selectGlobalStyles} />;
}

const selectGlobalStyles = css`
  // Dropdown element - wrapper around the select items
  .echoes-select-dropdown,
  .echoes-select-dropdown-auto-width {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    position: absolute;

    overflow: hidden;

    background-color: ${cssVar('color-surface-default')};
    border: ${cssVar('border-width-default')} solid ${cssVar('color-border-weak')};
    border-radius: ${cssVar('border-radius-400')};

    box-shadow: ${cssVar('box-shadow-medium')};

    & .echoes-select-options-wrapper {
      max-height: 250px;
      min-height: 0;
      overflow-y: auto;

      padding: ${cssVar('dimension-space-100')} ${cssVar('dimension-space-0')};
    }
  }

  .echoes-select-dropdown-auto-width {
    width: auto !important; // We need to override the element width set by Mantine
  }

  // Inside the dropdown - Group wrapper, contains a group label and all the items of a group
  .echoes-select-group {
    display: flex;
    flex-direction: column;
    padding: ${cssVar('dimension-space-0')};
  }

  // Inside the dropdown - Group header label
  .echoes-select-group-label {
    padding: ${`${cssVar('dimension-space-50')} ${cssVar('dimension-space-200')}
      ${cssVar('dimension-space-100')}`};

    font: ${cssVar('typography-text-small-semi-bold')};
    color: ${cssVar('color-text-default')};
  }

  // Inside the dropdown - Adds a divider between two groups
  .echoes-select-group + .echoes-select-group::before {
    content: '';

    flex: 1;
    padding: ${cssVar('dimension-space-25')} ${cssVar('dimension-space-0')};

    border-top: ${cssVar('border-width-default')} solid ${cssVar('color-border-weak')};
  }

  .echoes-select-empty {
    font: ${cssVar('typography-text-small-medium')};
    color: ${cssVar('color-text-subtle')};
    text-align: center;

    padding: ${cssVar('dimension-space-50')} ${cssVar('dimension-space-150')};
  }
`;
