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

import { ReactNode, Ref } from 'react';
import { isDefined } from '~common/helpers/types';
import { TextNode, TextNodeOptional } from '~types/utils';

/**
 * A single selectable option within a FilterDropdown category.
 */
export interface FilterDropdownOption {
  /**
   * Whether the option is disabled and cannot be selected.
   * @defaultValue false
   */
  isDisabled?: boolean;
  /**
   * Display label for the option.
   */
  label: string;
  /**
   * Optional icon or element shown between the checkbox/radio indicator and the label.
   */
  prefix?: ReactNode;
  /**
   * Optional suffix shown to the right of the label.
   */
  suffix?: TextNodeOptional;
  /**
   * Unique string value identifying this option.
   */
  value: string;
}

/**
 * A standard category that renders a list of selectable items in the right panel.
 * Use {@link FilterDropdownCategoryWithContent} to render arbitrary content instead.
 */
export interface FilterDropdownCategoryWithItems {
  /**
   * Must not be set on an items-based category.
   * Use {@link FilterDropdownCategoryWithContent} to render custom content.
   */
  content?: never;
  /**
   * Content shown in the right panel when `items` is empty and there is no search query.
   * An empty search result uses `labelNotFound`. The loading state takes precedence over both messages.
   * @defaultValue "No filter option available"
   */
  emptyContent?: TextNode;
  /**
   * Unique identifier for this category.
   * Used as the React key for the category list and passed to `onCategorySelect`.
   */
  id: string;
  /**
   * Shows the loading spinner in place of options and empty messages, even when `items` is provided.
   * @defaultValue false
   */
  isLoading?: boolean;
  /**
   * Whether items in this category support multi-selection (checkboxes).
   * When false, only one item can be selected at a time (radio buttons).
   * @defaultValue false
   */
  isMultiSelect?: boolean;
  /**
   * Whether to show a search input above the items list for this category.
   * @defaultValue false
   */
  isSearchable?: boolean;
  /**
   * Items to display for this category.
   * When `undefined`, the right panel shows a loading state and `onCategorySelect` is fired.
   */
  items?: FilterDropdownOption[];
  /**
   * Display label for this category.
   */
  label: string;
  /**
   * Message shown when a nonempty search query matches no options in this category.
   * @defaultValue "No results"
   */
  labelNotFound?: string;
  /**
   * Placeholder text for the search input of this category.
   * @defaultValue "Search"
   */
  labelSearchPlaceholder?: string;
  /**
   * Called every time the search query changes for this category.
   * When provided, the component skips its built-in client-side filtering and
   * delegates search entirely to the consumer. The consumer is expected to update
   * `items` in response. Use `isLoading` while fetching results for the current query.
   * /!\ This callback is NOT debounced — implement debouncing in the parent component if needed.
   */
  onSearch?: (query: string) => void;
}

/**
 * A category that renders arbitrary custom content in the right panel instead of an items list.
 * The FilterDropdown handles left↔right keyboard navigation (ArrowRight/ArrowLeft between panels),
 * but navigation within the custom content is the consumer's responsibility.
 * Use {@link FilterDropdownCategoryWithItems} to render a standard items list instead.
 */
export interface FilterDropdownCategoryWithContent {
  /**
   * Custom content to render in the right panel for this category.
   * When set, `items`, `isLoading`, `isMultiSelect`, `isSearchable`, `labelNotFound`,
   * `labelSearchPlaceholder`, and `onSearch` must not be provided.
   */
  content: ReactNode;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  emptyContent?: never;
  /**
   * Unique identifier for this category.
   * Used as the React key for the category list and passed to `onCategorySelect`.
   */
  id: string;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  isLoading?: never;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  isMultiSelect?: never;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  isSearchable?: never;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  items?: never;
  /**
   * Display label for this category.
   */
  label: string;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  labelNotFound?: never;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  labelSearchPlaceholder?: never;
  /**
   * Called when keyboard navigation moves focus into the custom content panel
   * (e.g. when the user presses ArrowRight from the left panel).
   * Use this to programmatically focus a specific element within your content
   * (e.g. an input field or the first interactive control).
   */
  onFocusContent: () => void;
  /**
   * Not applicable when using custom content.
   * @see FilterDropdownCategoryWithItems
   */
  onSearch?: never;
  /**
   * Number of active selections to display as a badge on the left-panel category button.
   * Unlike items-based categories (where the count is derived automatically from `selectedValues`),
   * custom-content categories cannot compute a count internally — the consumer must provide it.
   * @defaultValue 0
   */
  selectionCount?: number;
}

/**
 * A category shown in the left panel of a FilterDropdown.
 * Each category either renders a list of selectable items ({@link FilterDropdownCategoryWithItems})
 * or arbitrary custom content ({@link FilterDropdownCategoryWithContent}) in the right panel.
 */
export type FilterDropdownCategory =
  | FilterDropdownCategoryWithItems
  | FilterDropdownCategoryWithContent;

/**
 * Selected values grouped by category id — e.g. `{ severity: ['high', 'medium'], type: ['bug'] }`.
 * Only categories with at least one selected value are present as keys.
 */
export type FilterDropdownSelectedValues = Record<string, string[]>;

/**
 * Props for the FilterDropdown component.
 */
export interface FilterDropdownProps {
  /**
   * Categories to display in the left panel.
   * Each category shows its items in the right panel when active.
   */
  categories: FilterDropdownCategory[];
  /**
   * The trigger element. Wrapped with Radix Popover.Trigger using asChild.
   * The trigger button and its badge counter are the consumer's responsibility.
   */
  children: ReactNode;
  /**
   * Additional CSS class name applied to the popover content container.
   */
  className?: string;
  /**
   * Controls the open state externally.
   * When omitted, the component manages its own open/closed state.
   *
   * **Controlled mode**: when `isOpen` is provided, the component cannot close itself — the
   * consumer must flip `isOpen` to `false` in response to `onClose` (and to `true` in response
   * to `onOpen`) for the popover to open and close correctly.
   */
  isOpen?: boolean;
  /**
   * Label for the Apply button.
   * @defaultValue "Apply filters"
   */
  labelApply?: string;
  /**
   * Accessible label for the categories listbox (left panel).
   * @defaultValue "Categories"
   */
  labelCategories?: string;
  /**
   * Label for the Clear button.
   * @defaultValue "Clear filters"
   */
  labelClear?: string;
  /**
   * Accessible label for the filter popover dialog.
   * @defaultValue "Filters"
   */
  labelFilters?: string;
  /**
   * Called when the user clicks Apply.
   * Receives the full set of pending selected values, grouped by category id, at the
   * time of confirmation.
   * When omitted, the Apply button is not rendered and the consumer should use
   * `onItemSelect` to react to selection changes immediately.
   */
  onApply?: (values: FilterDropdownSelectedValues) => void;
  /**
   * Called every time the active category changes, including on initial open.
   * Use this to load or refresh items for the newly active category.
   */
  onCategorySelect?: (categoryId: string) => void;
  /**
   * Called when the user clicks Clear.
   */
  onClear: () => void;
  /**
   * Called when the popover closes (whether by Apply, Clear, or Escape/outside click).
   */
  onClose?: () => void;
  /**
   * Called immediately after every item toggle with the full current pending selection,
   * grouped by category id.
   * Useful when `onApply` is omitted and the consumer wants to react to changes without
   * waiting for an explicit Apply action.
   */
  onItemSelect?: (values: FilterDropdownSelectedValues) => void;
  /**
   * Called when the popover opens.
   */
  onOpen?: () => void;
  /**
   * Ref forwarded to the popover content element.
   */
  ref?: Ref<HTMLDivElement>;
  /**
   * The currently committed selected values, grouped by category id.
   * Used to initialize the pending selection state each time the popover opens.
   * @defaultValue {}
   */
  selectedValues?: FilterDropdownSelectedValues;
}

/** @internal */
export function isCategoryWithContent(
  category?: FilterDropdownCategory,
): category is FilterDropdownCategoryWithContent {
  return isDefined(category?.content);
}
