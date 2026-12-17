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
import {
  ChangeEvent,
  InputHTMLAttributes,
  Ref,
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react';
import { IntlShape, useIntl } from 'react-intl';
import { screenReaderOnly, truncate } from '~common/helpers/styles';
import { isDefined } from '~common/helpers/types';
import { useForwardedRef } from '~common/helpers/useForwardedRef';
import { PropsWithLabels, TextNodeOptional } from '~types/utils';
import { cssVar } from '~utils/design-tokens';
import { Button } from '../buttons';
import { FormField, FormFieldProps, ValidationProps } from '../form/FormField';
import { useFormFieldA11y } from '../form/useFormFieldA11y';
import { Text } from '../typography';

type FormFieldPropsSubset = Pick<FormFieldProps, 'helpToggletipProps' | 'isRequired' | 'width'>;

type InputAttributes = Pick<InputHTMLAttributes<HTMLInputElement>, 'form' | 'name'>;

interface FileInputPropsBase extends ValidationProps, FormFieldPropsSubset, InputAttributes {
  /**
   * The file types the input accepts, as a comma-separated list of file extensions and/or MIME
   * types, e.g. `.json,application/json` (optional). Equivalent to the HTML `accept` attribute.
   * Note that it only filters what the file picker offers, it does not validate the selection.
   */
  accept?: string;
  /**
   * Additional CSS class applied to the root of the field (optional).
   */
  className?: string;
  /**
   * A descriptive message for the field, giving more context about the expected file (optional).
   */
  helpText?: TextNodeOptional;
  /**
   * Whether the input is disabled (optional).
   *
   * @defaultValue false
   */
  isDisabled?: boolean;
  /**
   * Label of the button that opens the file picker (optional).
   *
   * @defaultValue "Choose file", or "Choose files" with `isMultiple`
   */
  labelChoose?: string;
  /**
   * Label of the button that clears the current selection (optional).
   *
   * @defaultValue "Clear"
   */
  labelClear?: string;
  /**
   * Text displayed when no file is selected (optional).
   *
   * @defaultValue "No file selected"
   */
  labelNoFile?: string;
  /**
   * Text announced by screen readers when the field is required (optional).
   *
   * @defaultValue "Required"
   */
  labelRequired?: string;
  /**
   * Ref to the underlying `<input type="file">` element (optional).
   */
  ref?: Ref<HTMLInputElement>;
}

interface FileInputSingleProps {
  /**
   * Whether the input accepts several files (optional).
   *
   * @defaultValue false
   */
  isMultiple?: false;
  /**
   * Not available when `isMultiple` is not set, use `labelNoFile` instead.
   */
  labelFilesSelected?: never;
  /**
   * Called when a file is selected, or with `undefined` when the selection is cleared (optional).
   */
  onFileSelected?: (file?: File) => void;
  /**
   * Only available with `isMultiple`, use `onFileSelected` instead.
   */
  onFilesSelected?: never;
}

interface FileInputMultipleProps {
  /**
   * Enables the selection of several files.
   */
  isMultiple: true;
  /**
   * Builds the text displayed when files are selected, from the number of selected files (optional).
   *
   * @defaultValue "{count, plural, one {# file selected} other {# files selected}}"
   */
  labelFilesSelected?: (fileCount: number) => string;
  /**
   * Only available without `isMultiple`, use `onFilesSelected` instead.
   */
  onFileSelected?: never;
  /**
   * Called with the selected files, or with an empty array when the selection is cleared (optional).
   */
  onFilesSelected?: (files: File[]) => void;
}

export type FileInputProps = PropsWithLabels<
  FileInputPropsBase & (FileInputSingleProps | FileInputMultipleProps)
>;

/**
 * A form field that lets users pick one or several files from their device.
 *
 * The selected file name (or the number of selected files) is displayed next to the button,
 * which turns into a "Clear" button to reset the selection.
 *
 * **Labelling**
 *
 * Prefer the `label`, `ariaLabel` or `ariaLabelledBy` props: the button is then named after the
 * field and its action (e.g. "Private key Choose file"). An external `<label htmlFor>` targeting
 * the `id` of this component opens the file picker, but it is attached to the hidden native input,
 * so assistive technologies announce the button without it.
 */
export function FileInput(props: Readonly<FileInputProps>) {
  const {
    accept,
    ariaLabel,
    ariaLabelledBy,
    className,
    form,
    helpText,
    helpToggletipProps,
    id,
    isDisabled = false,
    isMultiple = false,
    isRequired = false,
    label,
    labelChoose,
    labelClear,
    labelFilesSelected,
    labelNoFile,
    labelRequired,
    messageInvalid,
    messageValid,
    onFileSelected,
    onFilesSelected,
    ref,
    validation,
    width,
    ...restProps
  } = props;

  const intl = useIntl();
  const [inputRef, setInputRef] = useForwardedRef(ref ?? null);
  const buttonRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const defaultId = `${useId()}fileinput`;
  const { controlId, describedBy, helpTextId, labelId, validationMessageId } = useFormFieldA11y({
    controlId: id ?? defaultId,
    hasHelpText: isDefined(helpText),
    hasValidationMessage: isDefined(messageValid) || isDefined(messageInvalid),
  });

  const hasSelection = selectedFiles.length > 0;

  const notifySelection = useCallback(
    (files: File[]) => {
      if (isMultiple) {
        onFilesSelected?.(files);
      } else {
        onFileSelected?.(files[0]);
      }
    },
    [isMultiple, onFileSelected, onFilesSelected],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? []);
      setSelectedFiles(files);
      notifySelection(files);
    },
    [notifySelection],
  );

  const handleButtonClick = useCallback(() => {
    if (!hasSelection) {
      inputRef.current?.click();
      return;
    }

    if (isDefined(inputRef.current)) {
      inputRef.current.value = '';
    }
    setSelectedFiles([]);
    notifySelection([]);
  }, [hasSelection, inputRef, notifySelection]);

  // `form.reset()` empties the native input without firing a `change` event, so the selection
  // would stay displayed. The input is only emptied after the `reset` event, hence the timeout.
  // This is an effect event so a new callback identity from the parent doesn't re-run the effect,
  // which would cancel the pending timeout.
  const syncSelectionAfterFormReset = useEffectEvent(() => {
    if (inputRef.current?.files?.length === 0) {
      setSelectedFiles([]);
      notifySelection([]);
    }
  });

  useEffect(() => {
    const form = inputRef.current?.form;

    if (!hasSelection || !isDefined(form)) {
      return undefined;
    }

    let timeout: ReturnType<typeof setTimeout> | undefined;

    const handleFormReset = () => {
      clearTimeout(timeout);
      timeout = setTimeout(syncSelectionAfterFormReset, 0);
    };

    form.addEventListener('reset', handleFormReset);

    return () => {
      form.removeEventListener('reset', handleFormReset);
      clearTimeout(timeout);
    };
  }, [form, hasSelection, inputRef]);

  const buttonLabel = getButtonLabel({ hasSelection, intl, isMultiple, labelChoose, labelClear });

  const selectionLabel = getSelectionLabel({
    intl,
    isMultiple,
    labelFilesSelected,
    labelNoFile,
    selectedFiles,
  });

  // The button is the interactive control. Its accessible name combines the field label with the
  // button text, so screen reader users hear both what the field is and what the button does.
  // The label itself targets the native input (`controlId`), so clicking it always opens the file
  // picker and never triggers the button's "clear" action.
  const buttonId = `${controlId}-button`;
  const buttonTextId = `${buttonId}-text`;
  const requiredTextId = `${controlId}-required`;
  const buttonLabelledBy = getButtonLabelledBy({
    ariaLabel,
    ariaLabelledBy,
    buttonTextId,
    hasLabel: isDefined(label),
    labelId,
  });
  // The required indicator of the label is hidden from assistive technologies and `aria-required`
  // isn't supported on buttons, so the required state is exposed through the button's description.
  const buttonDescribedBy = isRequired
    ? [describedBy, requiredTextId].filter(isDefined).join(' ')
    : describedBy;
  const requiredLabel =
    labelRequired ??
    intl.formatMessage({
      id: 'file_input.required',
      defaultMessage: 'Required',
      description: 'Screen reader text announced when the FileInput is required',
    });

  return (
    <FormField
      className={className}
      controlId={controlId}
      helpText={helpText}
      helpTextId={helpTextId}
      helpToggletipProps={helpToggletipProps}
      isDisabled={isDisabled}
      isRequired={isRequired}
      label={label}
      labelId={labelId}
      messageInvalid={messageInvalid}
      messageValid={messageValid}
      validation={validation}
      validationMessageId={validationMessageId}
      width={width}>
      <FileInputWrapper>
        <FileInputButton
          aria-describedby={buttonDescribedBy}
          aria-labelledby={buttonLabelledBy}
          ariaLabel={ariaLabel}
          id={buttonId}
          isDisabled={isDisabled}
          onClick={handleButtonClick}
          ref={buttonRef}>
          <span id={buttonTextId}>{buttonLabel}</span>
        </FileInputButton>
        {/* Always mounted so assistive technologies announce selection changes while focus stays on the button */}
        <FileInputSelection aria-live="polite" isSubtle>
          {selectionLabel}
        </FileInputSelection>
        {isRequired && (
          <FileInputRequiredText id={requiredTextId}>{requiredLabel}</FileInputRequiredText>
        )}
        <FileInputNative
          // Everything above this line can't be overridden by the \`restProps\` object
          {...restProps}
          accept={accept}
          aria-hidden
          disabled={isDisabled}
          form={form}
          id={controlId}
          multiple={isMultiple}
          onChange={handleChange}
          // The native input is hidden, so whatever focuses it (label click, native validation)
          // hands the focus over to the visible button.
          onFocus={() => buttonRef.current?.focus()}
          ref={setInputRef}
          required={isRequired}
          tabIndex={-1}
          type="file"
        />
      </FileInputWrapper>
    </FormField>
  );
}

FileInput.displayName = 'FileInput';

interface ButtonLabelledByParams {
  ariaLabel?: string;
  ariaLabelledBy?: string;
  buttonTextId: string;
  hasLabel: boolean;
  labelId: string;
}

/**
 * The button is named after the field (visible label or `ariaLabelledBy`) followed by its own text.
 * An explicit `ariaLabel` replaces that composed name, and `aria-labelledby` would take precedence
 * over `aria-label`, so it must not be set in that case.
 */
function getButtonLabelledBy(params: Readonly<ButtonLabelledByParams>) {
  const { ariaLabel, ariaLabelledBy, buttonTextId, hasLabel, labelId } = params;

  if (isDefined(ariaLabelledBy)) {
    return `${ariaLabelledBy} ${buttonTextId}`;
  }

  if (hasLabel && !isDefined(ariaLabel)) {
    return `${labelId} ${buttonTextId}`;
  }

  return undefined;
}

interface ButtonLabelParams extends Pick<FileInputPropsBase, 'labelChoose' | 'labelClear'> {
  hasSelection: boolean;
  intl: IntlShape;
  isMultiple: boolean;
}

function getButtonLabel(params: Readonly<ButtonLabelParams>) {
  const { hasSelection, intl, isMultiple, labelChoose, labelClear } = params;

  if (hasSelection) {
    return (
      labelClear ??
      intl.formatMessage({
        id: 'file_input.clear',
        defaultMessage: 'Clear',
        description: 'Label of the button that clears the selection of the FileInput',
      })
    );
  }

  if (isMultiple) {
    return (
      labelChoose ??
      intl.formatMessage({
        id: 'file_input.choose_multiple',
        defaultMessage: 'Choose files',
        description:
          'Label of the button that opens the file picker of the FileInput accepting several files',
      })
    );
  }

  return (
    labelChoose ??
    intl.formatMessage({
      id: 'file_input.choose',
      defaultMessage: 'Choose file',
      description: 'Label of the button that opens the file picker of the FileInput',
    })
  );
}

interface SelectionLabelParams
  extends
    Pick<FileInputPropsBase, 'labelNoFile'>,
    Pick<FileInputMultipleProps, 'labelFilesSelected'> {
  intl: IntlShape;
  isMultiple: boolean;
  selectedFiles: File[];
}

function getSelectionLabel(params: Readonly<SelectionLabelParams>) {
  const { intl, isMultiple, labelFilesSelected, labelNoFile, selectedFiles } = params;

  if (selectedFiles.length === 0) {
    return (
      labelNoFile ??
      intl.formatMessage({
        id: 'file_input.no_file',
        defaultMessage: 'No file selected',
        description: 'Text of the FileInput when no file is selected',
      })
    );
  }

  if (!isMultiple) {
    return selectedFiles[0].name;
  }

  return (
    labelFilesSelected?.(selectedFiles.length) ??
    intl.formatMessage(
      {
        id: 'file_input.files_selected',
        defaultMessage: '{count, plural, one {# file selected} other {# files selected}}',
        description: 'Text of the FileInput displaying how many files are selected',
      },
      { count: selectedFiles.length },
    )
  );
}

const FileInputWrapper = styled.div`
  position: relative;

  display: flex;
  gap: ${cssVar('dimension-space-150')};
  align-items: center;
`;

FileInputWrapper.displayName = 'FileInputWrapper';

const FileInputButton = styled(Button)`
  flex-shrink: 0;
`;

FileInputButton.displayName = 'FileInputButton';

const FileInputSelection = styled(Text)`
  min-width: 0;

  ${truncate}
`;

FileInputSelection.displayName = 'FileInputSelection';

const FileInputRequiredText = styled.span`
  ${screenReaderOnly}
`;

FileInputRequiredText.displayName = 'FileInputRequiredText';

/**
 * The native input is only kept for form participation (submission, required validation) and for
 * the file picker. It is visually hidden rather than `display: none` so browsers can still anchor
 * their native validation bubble to it.
 *
 * It is clipped instead of using `pointer-events: none` so it never intercepts clicks meant for the
 * button, while `userEvent.upload` keeps working on it in consumers' tests.
 */
const FileInputNative = styled.input`
  ${screenReaderOnly}
`;

FileInputNative.displayName = 'FileInputNative';
