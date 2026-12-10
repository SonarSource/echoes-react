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
import { ReactNode, Ref } from 'react';
import { useIntl } from 'react-intl';
import { DismissButton } from '~common/components/DismissButton';
import { truncate } from '~common/helpers/styles';
import { isDefined } from '~common/helpers/types';
import { cssVar } from '~utils/design-tokens';
import { Label } from '../typography';

interface FilterTagBaseProps {
  /**
   * Optional CSS class name applied to the root element.
   */
  className?: string;

  /**
   * Called when the user clicks the dismiss button to remove the filter.
   */
  onDismiss: () => void;

  /** React ref forwarded to the root element. */
  ref?: Ref<HTMLDivElement>;
}

export type FilterTagProps = FilterTagBaseProps & {
  /**
   * The label content displayed inside the filter tag. Long inline text is truncated
   * with an ellipsis; block or flex content may be clipped instead.
   */
  children: ReactNode;
  /**
   * Accessible label describing the filter to remove, e.g. "Remove severity filter".
   * Required for non-string children. For string children, defaults to "Remove {filter} filter".
   */
  labelDismiss?: string;
} & (
    | { children: string; labelDismiss?: string }
    | { children: Exclude<ReactNode, string>; labelDismiss: string }
  );

/**
 * FilterTag displays an active filter criterion with a dismiss button.
 * Use it to show currently applied filters that users can remove.
 */
export function FilterTag(props: Readonly<FilterTagProps>) {
  const { children, labelDismiss, onDismiss, className, ref, ...restProps } = props;
  const { formatMessage } = useIntl();

  let dismissLabel: string;
  if (isDefined(labelDismiss)) {
    dismissLabel = labelDismiss;
  } else if (typeof children === 'string') {
    dismissLabel = formatMessage(
      {
        id: 'filter.tag.dismiss',
        defaultMessage: 'Remove {filter} filter',
        description:
          'Accessible label for the dismiss button of a filter tag, where {filter} is the name of the filter to be removed',
      },
      { filter: children },
    );
  } else {
    dismissLabel = formatMessage({
      id: 'filter.tag.dismiss.generic',
      defaultMessage: 'Remove filter',
      description: 'Accessible label for the dismiss button of a filter tag',
    });
  }

  return (
    <FilterTagWrapper {...restProps} className={className} ref={ref}>
      <FilterTagLabel as="div">{children}</FilterTagLabel>
      <FilterTagDismissButton ariaLabel={dismissLabel} onClick={onDismiss} size="small" />
    </FilterTagWrapper>
  );
}

FilterTag.displayName = 'FilterTag';

const FilterTagWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${cssVar('dimension-space-50')};

  max-width: ${cssVar('filter-tag-sizes-max-width-default')};

  padding: ${cssVar('dimension-space-50')} ${cssVar('dimension-space-100')}
    ${cssVar('dimension-space-50')} ${cssVar('dimension-space-150')};

  border: ${cssVar('border-width-default')} solid
    ${cssVar('filter-tag-colors-border-default', cssVar('color-border-bold'))};
  border-radius: ${cssVar('border-radius-full')};

  background-color: ${cssVar('filter-tag-colors-background-default', cssVar('color-surface-default'))};
`;

FilterTagWrapper.displayName = 'FilterTagWrapper';

const FilterTagDismissButton = styled(DismissButton)`
  background-color: ${cssVar('filter-tag-colors-dismiss-default', cssVar('color-surface-default'))};

  &:hover {
    background-color: ${cssVar('filter-tag-colors-dismiss-hover', cssVar('color-surface-hover'))};
  }

  &:active {
    background-color: ${cssVar('filter-tag-colors-dismiss-active', cssVar('color-surface-hover'))};
  }

  &:focus {
    background-color: ${cssVar('filter-tag-colors-dismiss-focus', cssVar('color-surface-active'))};

    &:hover {
      background-color: ${cssVar('filter-tag-colors-dismiss-focus-hover', cssVar('color-surface-active'))};
    }

    &:active {
      background-color: ${cssVar('filter-tag-colors-dismiss-focus-active', cssVar('color-surface-active'))};
    }
  }
`;

FilterTagDismissButton.displayName = 'FilterTagDismissButton';

const FilterTagLabel = styled(Label)`
  flex: 1 0 0;
  min-width: 0;

  font-size: ${cssVar('font-size-10')};
  line-height: ${cssVar('line-height-10')};

  ${truncate}
`;

FilterTagLabel.displayName = 'FilterTagLabel';
