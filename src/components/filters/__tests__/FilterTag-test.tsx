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

import { screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { render } from '~common/helpers/test-utils';
import { FilterTag, FilterTagProps } from '../FilterTag';

describe('FilterTag', () => {
  it('renders the label and dismiss button', async () => {
    const { container } = renderFilterTag({ labelDismiss: 'Remove severity filter' });

    expect(screen.getByText('Severity')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove severity filter' })).toBeInTheDocument();
    await expect(container).toHaveNoA11yViolations();
  });

  it('generates the dismiss button label from children when labelDismiss is not provided', () => {
    renderFilterTag();

    expect(screen.getByRole('button', { name: 'Remove Severity filter' })).toBeInTheDocument();
  });

  it('uses a fallback when an untyped caller passes a null dismiss label', () => {
    const stringProps: FilterTagProps = {
      children: 'Severity',
      // @ts-expect-error null is not a valid dismiss label.
      labelDismiss: null,
      onDismiss: jest.fn(),
    };
    const nodeProps: FilterTagProps = {
      children: <strong>High</strong>,
      // @ts-expect-error null is not a valid dismiss label.
      labelDismiss: null,
      onDismiss: jest.fn(),
    };

    render(
      <>
        <FilterTag {...stringProps} />
        <FilterTag {...nodeProps} />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Remove Severity filter' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove filter' })).toBeInTheDocument();
  });

  it('renders React node children with a descriptive dismiss label', async () => {
    const onDismiss = jest.fn();
    const { container, user } = render(
      <FilterTag labelDismiss="Remove high severity filter" onDismiss={onDismiss}>
        Severity: <strong>High</strong>
      </FilterTag>,
    );

    expect(screen.getByText('High').tagName).toBe('STRONG');
    expect(screen.getByRole('button', { name: 'Remove high severity filter' })).toBeInTheDocument();
    await expect(container).toHaveNoA11yViolations();
    await user.click(screen.getByRole('button', { name: 'Remove high severity filter' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders a horizontal rule in React node children', async () => {
    const { container } = render(
      <FilterTag labelDismiss="Remove high severity filter" onDismiss={jest.fn()}>
        Severity
        <hr />
        High
      </FilterTag>,
    );

    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove high severity filter' })).toBeInTheDocument();
    await expect(container).toHaveNoA11yViolations();
  });

  it('accepts numeric children', () => {
    render(
      <FilterTag labelDismiss="Remove 42 filter" onDismiss={jest.fn()}>
        {42}
      </FilterTag>,
    );

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove 42 filter' })).toBeInTheDocument();
  });

  it('uses the custom dismiss label for React node children', () => {
    render(
      <FilterTag labelDismiss="Remove high severity filter" onDismiss={jest.fn()}>
        <strong>High</strong>
      </FilterTag>,
    );

    expect(screen.getByRole('button', { name: 'Remove high severity filter' })).toBeInTheDocument();
  });

  it('requires a dismiss label for non-string children in TypeScript but falls back at runtime', async () => {
    const onDismiss = jest.fn();
    // @ts-expect-error Non-string children require a dismiss label.
    const invalidProps: FilterTagProps = { children: <strong>High</strong>, onDismiss };
    // @ts-expect-error Numeric children also require a dismiss label.
    const invalidNumberProps: FilterTagProps = { children: 42, onDismiss };

    const { user } = render(
      <>
        <FilterTag {...invalidProps} />
        <FilterTag {...invalidNumberProps} />
      </>,
    );
    const [richButton, numberButton] = screen.getAllByRole('button', { name: 'Remove filter' });

    await user.click(richButton);
    await user.click(numberButton);
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('localizes the fallback dismiss label', () => {
    // @ts-expect-error Non-string children require a dismiss label.
    const invalidProps: FilterTagProps = { children: <strong>High</strong>, onDismiss: jest.fn() };

    render(
      <IntlProvider locale="fr" messages={{ 'filter.tag.dismiss.generic': 'Retirer le filtre' }}>
        <FilterTag {...invalidProps} />
      </IntlProvider>,
    );

    expect(screen.getByRole('button', { name: 'Retirer le filtre' })).toBeInTheDocument();
  });

  it('calls onDismiss when the dismiss button is clicked', async () => {
    const onDismiss = jest.fn();
    const { user } = renderFilterTag({ onDismiss, labelDismiss: 'Remove filter' });

    await user.click(screen.getByRole('button', { name: 'Remove filter' }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('activates the dismiss button via keyboard', async () => {
    const onDismiss = jest.fn();
    const { user } = renderFilterTag({ onDismiss, labelDismiss: 'Remove filter' });

    await user.tab();
    await user.keyboard('{Enter}');

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('forwards extra props to the root element', () => {
    renderFilterTag({ 'data-testid': 'my-tag' });

    expect(screen.getByTestId('my-tag')).toBeInTheDocument();
  });

  it('accepts a custom className', () => {
    renderFilterTag({ className: 'my-tag', 'data-testid': 'root' });

    expect(screen.getByTestId('root')).toHaveClass('my-tag');
  });
});

// This helper accepts string children only
function renderFilterTag(
  props: Partial<Omit<FilterTagProps, 'children'>> & {
    children?: string;
    'data-testid'?: string;
  } = {},
) {
  return render(
    <FilterTag {...props} onDismiss={props.onDismiss ?? jest.fn()}>
      {props.children ?? 'Severity'}
    </FilterTag>,
  );
}
