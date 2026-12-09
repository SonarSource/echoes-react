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

import type { Meta, StoryObj } from '@storybook/react-vite';
import { cssVar } from '~utils/design-tokens';
import { FilterTag, IconSeverityHigh } from '../../src';
import { basicWrapperDecorator } from '../helpers/BasicWrapper';

const meta: Meta<typeof FilterTag> = {
  component: FilterTag,
  decorators: [basicWrapperDecorator],

  parameters: {
    controls: { exclude: ['className', 'onDismiss'] },
  },

  title: 'Echoes Patterns/Filters/FilterTag',
};

export default meta;

type Story = StoryObj<typeof FilterTag>;

export const Default: Story = {
  args: {
    children: 'Duplications: < 3%',
    onDismiss: () => {},
  },
};

export const ReactNodeChildren: Story = {
  args: {
    children: (
      <>
        Severity
        <hr
          aria-orientation="vertical"
          style={{
            border: 0,
            borderInlineStart: `${cssVar('border-width-default')} solid ${cssVar('color-border-bold')}`,
            display: 'inline-block',
            height: cssVar('line-height-10'),
            margin: `0 ${cssVar('dimension-space-50')}`,
            verticalAlign: 'middle',
          }}
        />
        <IconSeverityHigh /> High
      </>
    ),
    labelDismiss: 'Remove high severity filter',
    onDismiss: () => {},
  },
};

export const LongLabel: Story = {
  args: {
    children: 'A very long filter label that gets truncated',
    onDismiss: () => {},
  },
};
