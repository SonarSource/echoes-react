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
import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Divider,
  Link,
  LinkStandalone,
  Table,
  Tooltip,
  type TooltipProps,
  TooltipSide,
} from '../src';
import { BasicWrapper } from './helpers/BasicWrapper';

import { isDefined } from '~common/helpers/types';
import { cssVar } from '~utils/design-tokens';

const meta: Meta<typeof Tooltip> = {
  component: Tooltip,
  title: 'Echoes Components/Tooltip',
  parameters: {
    controls: { exclude: ['children', 'ref'] },
  },
};

export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Basic: Story = {
  args: {
    content: (
      <>
        This tooltip content is <strong>intentionaly</strong> very long to test the max width. It
        should have wrapped already.
      </>
    ),
  },
  render: (args) => (
    <BasicWrapper>
      <Tooltip {...args}>
        <Button>Hover this button to display the tooltip</Button>
      </Tooltip>

      <br />

      <Tooltip {...args}>
        <LinkStandalone to="#">Hover this link to display the tooltip</LinkStandalone>
      </Tooltip>
    </BasicWrapper>
  ),
};

export const TruncatedName: Story = {
  args: {
    content: 'A portfolio name that is deliberately long enough to be truncated in this example',
    disableDescription: true,
    isOpen: true,
  },
  argTypes: {
    content: { control: 'text' },
    disableDescription: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Toggle `disableDescription` to compare the live accessibility readout. The tooltip stays open.',
      },
    },
  },
  render: (args: Readonly<TooltipProps>) => <TooltipTruncatedName {...args} />,
};

export const OverflowHidden: Story = {
  args: {
    content: 'hello world',
    side: TooltipSide.Right,
  },
  render: (args) => (
    <div>
      <p>
        This story&apos;s purpose is to check the behavior of tooltips in a pane that does not
        overflow
      </p>
      <Wrapper>
        <Pane>
          <List>
            <ListItem>
              <Tooltip {...args}>
                <ListLink to="#">link1</ListLink>
              </Tooltip>
            </ListItem>
            <ListItem>
              <Tooltip {...args}>
                <ListLink to="#">link2</ListLink>
              </Tooltip>
            </ListItem>
            <ListItem>
              <Tooltip {...args}>
                <ListLink to="#">link with a long name that should trigger the overflow</ListLink>
              </Tooltip>
            </ListItem>
          </List>
        </Pane>
        <Pane>Other pane</Pane>
      </Wrapper>
    </div>
  ),
};

function TooltipTruncatedName(args: Readonly<TooltipProps>) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [accessibleName, setAccessibleName] = useState('');
  const [accessibleDescription, setAccessibleDescription] = useState('');
  const [describedBy, setDescribedBy] = useState('');

  useEffect(() => {
    const updateProperties = () => {
      const link = linkRef.current;

      if (!isDefined(link)) {
        return;
      }

      const descriptionIds = link.getAttribute('aria-describedby') ?? '';

      const description = descriptionIds
        .split(/\s+/)
        .map((id) => link.ownerDocument.getElementById(id)?.textContent)
        .join(' ');

      setAccessibleName(link.textContent ?? '');
      setAccessibleDescription(description);
      setDescribedBy(descriptionIds);
    };

    const observer = new MutationObserver(updateProperties);

    observer.observe(globalThis.document.body, {
      attributeFilter: ['aria-describedby'],
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    });

    updateProperties();

    return () => observer.disconnect();
  }, []);

  return (
    <BasicWrapper>
      <Tooltip {...args}>
        <TooltipTruncatedLink ref={linkRef} to="#">
          {args.content}
        </TooltipTruncatedLink>
      </Tooltip>

      <TooltipReadoutDivider />

      <p>
        Toggle <code>disableDescription</code> to compare the values below.
      </p>

      <Table ariaLabel="Link accessibility properties" gridTemplate="max-content minmax(0, 1fr)">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell label="Property" />

            <Table.ColumnHeaderCell label="Value" />
          </Table.Row>
        </Table.Header>

        <Table.Body>
          <Table.Row>
            <Table.RowHeaderCell content="Accessible name (link text in this story)" />

            <Table.CellText content={accessibleName || '(none)'} />
          </Table.Row>

          <Table.Row>
            <Table.RowHeaderCell content="Accessible description" />

            <Table.CellText content={accessibleDescription || '(none)'} />
          </Table.Row>

          <Table.Row>
            <Table.RowHeaderCell content="aria-describedby" />

            <Table.CellText content={describedBy || '(none)'} />
          </Table.Row>
        </Table.Body>
      </Table>
    </BasicWrapper>
  );
}

TooltipTruncatedName.displayName = 'TooltipTruncatedName';

const TooltipReadoutDivider = styled(Divider)`
  margin-block: ${cssVar('dimension-space-400')};
  width: 50%;
`;

TooltipReadoutDivider.displayName = 'TooltipReadoutDivider';

const TooltipTruncatedLink = styled(LinkStandalone)`
  display: block;
  max-width: ${cssVar('dimension-width-5000')};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

TooltipTruncatedLink.displayName = 'TooltipTruncatedLink';

const Wrapper = styled.div`
  display: flex;
  height: 2000px;
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
`;

const ListItem = styled.li`
  padding: 2px 4px;
`;

const ListLink = styled(Link)`
  display: block;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
`;

const Pane = styled.div`
  height: 300px;
  width: 100px;
  background: ${cssVar('color-background-neutral-subtle-default')};
  overflow: hidden;
  border: 1px solid black;
  margin: 1px;
`;
