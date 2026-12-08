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

import { matchers } from '@emotion/jest';
import { act, screen } from '@testing-library/react';
import { ComponentProps, createRef } from 'react';
import { render } from '~common/helpers/test-utils';
import { Theme } from '~generated/themes';
import { ThemeProvider } from '~utils/theme';
import { Tooltip } from '../Tooltip';

expect.extend(matchers);

it('toggles when trigger is hovered', async () => {
  const { baseElement, user } = setupTooltip();
  const trigger = screen.getByRole('button', { name: 'Trigger' });

  expect(screen.queryByRole('tooltip', { name: 'content' })).not.toBeInTheDocument();
  expect(trigger).not.toHaveAccessibleDescription();

  await user.hover(trigger);
  expect(await screen.findByRole('tooltip', { name: 'content' })).toBeInTheDocument();
  expect(trigger).toHaveAccessibleDescription('content');

  await expectNoTooltipA11yViolations(baseElement);

  await user.keyboard('[Escape]');
  expect(screen.queryByRole('tooltip', { name: 'content' })).not.toBeInTheDocument();
  expect(trigger).not.toHaveAccessibleDescription();
});

it('does not repeat the trigger name when descriptions are disabled', async () => {
  const { baseElement, user } = setupTooltip({ content: 'Trigger', disableDescription: true });
  const trigger = screen.getByRole('button', { name: 'Trigger' });

  await user.hover(trigger);

  expect(await screen.findByRole('tooltip', { name: 'Trigger' })).toBeInTheDocument();
  expect(trigger).toHaveAccessibleName('Trigger');
  expect(trigger).not.toHaveAccessibleDescription();

  await expectNoTooltipA11yViolations(baseElement);
});

it.each([
  [undefined, 'Trigger context Tooltip context content'],
  [false, 'Trigger context Tooltip context content'],
  [true, 'Trigger context Tooltip context'],
])(
  'preserves caller descriptions with disableDescription=%s',
  async (disableDescription, description) => {
    const { user } = setupDescribedTooltip(disableDescription);
    const trigger = screen.getByRole('button', { name: 'Trigger' });

    expect(trigger).toHaveAccessibleDescription('Trigger context Tooltip context');

    await user.hover(trigger);

    expect(await screen.findByRole('tooltip', { name: 'content' })).toBeInTheDocument();
    expect(trigger).toHaveAccessibleDescription(description);

    await user.keyboard('[Escape]');

    expect(trigger).toHaveAccessibleDescription('Trigger context Tooltip context');
  },
);

it.each([false, true])(
  'keeps refs and keyboard handlers with disableDescription=%s',
  async (disableDescription) => {
    const ref = createRef<HTMLElement>();
    const childRef = createRef<HTMLButtonElement>();
    const onBlur = jest.fn();
    const onFocus = jest.fn();
    const onKeyDown = jest.fn();

    const { user } = setupTooltip(
      { content: 'Trigger', disableDescription, ref },
      { onBlur, onFocus, onKeyDown, ref: childRef },
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    expect(ref.current).toBe(trigger);
    expect(childRef.current).toBe(trigger);

    await user.tab();

    expect(await screen.findByRole('tooltip', { name: 'Trigger' })).toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(onFocus).toHaveBeenCalledTimes(1);

    await user.keyboard('[Escape]');

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'Escape' }));

    await user.tab();

    expect(trigger).not.toHaveFocus();
    expect(onBlur).toHaveBeenCalledTimes(1);
  },
);

it('lets long, unbreakable content wrap instead of overflowing the tooltip', async () => {
  const longContent = 'a'.repeat(100);
  const { user } = setupTooltip({ content: longContent });

  await user.hover(screen.getByText('Trigger'));

  // role="tooltip" matches Radix's visually-hidden a11y duplicate, not the styled popup;
  // the visible content (carrying our styles) is the first match by text, as in the theme test above.
  expect((await screen.findAllByText(longContent))[0]).toHaveStyleRule('overflow-wrap', 'anywhere');
});

it.each([
  ['null', null],
  ['undefined', undefined],
  ['empty', ''],
  ['false', false],
])('does not appear when content is %s', async (_, content) => {
  const { user } = setupTooltip({ content });

  await user.hover(screen.getByText('Trigger'));

  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});

it('keeps custom properties', async () => {
  const { user } = setupTooltip({ 'data-custom': 'test' } as any);

  await user.hover(screen.getByText('Trigger'));

  expect(await screen.findByRole('button')).toHaveAttribute('data-custom', 'test');
});

it('can override the theme', async () => {
  const { user } = render(
    <ThemeProvider theme={Theme.dark}>
      <Tooltip content="content">
        <button type="button">Trigger</button>
      </Tooltip>
    </ThemeProvider>,
  );

  await user.hover(screen.getByText('Trigger'));

  expect((await screen.findAllByText('content'))[0]).toHaveAttribute('data-echoes-theme', 'dark');
});

function setupTooltip(
  props: Readonly<Partial<ComponentProps<typeof Tooltip>>> = {},
  triggerProps: Readonly<ComponentProps<'button'>> = {},
) {
  return render(
    <Tooltip content="content" {...props}>
      <button {...triggerProps} type="button">
        Trigger
      </button>
    </Tooltip>,
  );
}

function setupDescribedTooltip(disableDescription?: boolean) {
  return render(
    <>
      <Tooltip
        aria-describedby="tooltip-context"
        content="content"
        disableDescription={disableDescription}>
        <button aria-describedby="trigger-context" type="button">
          Trigger
        </button>
      </Tooltip>

      <span id="trigger-context">Trigger context</span>

      <span id="tooltip-context">Tooltip context</span>
    </>,
  );
}

async function expectNoTooltipA11yViolations(baseElement: HTMLElement) {
  await act(async () => {
    await expect(baseElement).toHaveNoA11yViolations({
      rules: {
        // Page landmark containment requires a full-page fixture
        region: { enabled: false },
      },
    });
  });
}
