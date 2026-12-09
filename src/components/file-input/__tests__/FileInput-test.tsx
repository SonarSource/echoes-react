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
import { createRef, useState } from 'react';
import { render } from '~common/helpers/test-utils';
import { FileInput } from '../FileInput';

const FILE_A = new File(['a'], 'private-key.pem', { type: 'application/x-pem-file' });
const FILE_B = new File(['b'], 'config.json', { type: 'application/json' });
const FILE_C = new File(['c'], 'other.json', { type: 'application/json' });

function setupFileInput(props: Record<string, unknown> = {}) {
  const view = render(
    <FileInput data-testid="native-input" label="Backup" {...(props as object)} />,
  );

  return {
    ...view,
    getNativeInput: () => screen.getByTestId<HTMLInputElement>('native-input'),
  };
}

it('should render a labelled button and the empty state text', () => {
  setupFileInput({ helpText: 'Pick a file' });

  expect(screen.getByRole('button', { name: 'Backup Choose file' })).toBeInTheDocument();
  expect(screen.getByRole('button', { description: 'Pick a file' })).toBeInTheDocument();
  expect(screen.getByText('No file selected')).toBeInTheDocument();
});

it('should open the file picker from the button and from the label', async () => {
  const { getNativeInput, user } = setupFileInput();
  const onNativeClick = jest.fn();
  getNativeInput().addEventListener('click', onNativeClick);

  await user.click(screen.getByRole('button', { name: /Choose file/ }));
  expect(onNativeClick).toHaveBeenCalledTimes(1);

  await user.click(screen.getByText('Backup'));
  expect(onNativeClick).toHaveBeenCalledTimes(2);
});

it('should not clear an existing selection when the label is clicked', async () => {
  const onFileSelected = jest.fn();
  const { getNativeInput, user } = setupFileInput({ onFileSelected });
  const onNativeClick = jest.fn();

  await user.upload(getNativeInput(), FILE_A);
  getNativeInput().addEventListener('click', onNativeClick);
  onFileSelected.mockClear();

  await user.click(screen.getByText('Backup'));

  expect(onNativeClick).toHaveBeenCalledTimes(1);
  expect(onFileSelected).not.toHaveBeenCalled();
  expect(screen.getByText('private-key.pem')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Backup Clear' })).toBeInTheDocument();
});

it('should reset the selection when the parent form is reset', async () => {
  const onFileSelected = jest.fn();
  const view = render(
    <form data-testid="form">
      <FileInput data-testid="native-input" label="Backup" onFileSelected={onFileSelected} />
      <button type="reset">Reset</button>
    </form>,
  );

  await view.user.upload(screen.getByTestId('native-input'), FILE_A);
  expect(screen.getByText('private-key.pem')).toBeInTheDocument();

  // user-event fakes the `files` property, emulate what a native reset does to the input
  Object.defineProperty(screen.getByTestId('native-input'), 'files', {
    configurable: true,
    value: [],
  });
  await view.user.click(screen.getByRole('button', { name: 'Reset' }));

  expect(await screen.findByText('No file selected')).toBeInTheDocument();
  expect(onFileSelected).toHaveBeenLastCalledWith(undefined);
  expect(screen.getByRole('button', { name: 'Backup Choose file' })).toBeInTheDocument();
});

it('should open the file picker with the keyboard', async () => {
  const { getNativeInput, user } = setupFileInput();
  const click = jest.spyOn(getNativeInput(), 'click');

  await user.tab();
  expect(screen.getByRole('button', { name: /Choose file/ })).toHaveFocus();

  await user.keyboard('{Enter}');
  await user.keyboard(' ');
  expect(click).toHaveBeenCalledTimes(2);
});

it('should select a single file, display its name and clear it', async () => {
  const onFileSelected = jest.fn();
  const { getNativeInput, user } = setupFileInput({ onFileSelected });

  await user.upload(getNativeInput(), FILE_A);

  expect(onFileSelected).toHaveBeenLastCalledWith(FILE_A);
  expect(screen.getByText('private-key.pem')).toBeInTheDocument();
  expect(screen.queryByText('No file selected')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Backup Clear' }));

  expect(onFileSelected).toHaveBeenLastCalledWith(undefined);
  expect(getNativeInput().files).toHaveLength(0);
  expect(screen.getByText('No file selected')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Backup Choose file' })).toHaveFocus();
});

it('should announce selection changes through a polite live region while focus stays on the button', async () => {
  const { getNativeInput, user } = setupFileInput({ isMultiple: true });

  // The live region is already mounted with the neutral default text, and it must be the same
  // element whose content changes, otherwise assistive technologies would not announce the update
  const status = screen.getByText('No file selected');
  expect(status).toHaveAttribute('aria-live', 'polite');

  await user.upload(getNativeInput(), [FILE_B, FILE_C]);
  expect(status).toHaveTextContent('2 files selected');

  await user.click(screen.getByRole('button', { name: 'Backup Clear' }));
  expect(status).toHaveTextContent('No file selected');
  expect(status).toHaveAttribute('aria-live', 'polite');
  expect(screen.getByRole('button', { name: 'Backup Choose files' })).toHaveFocus();
});

it('should reset the selection when a form reset also re-renders the parent with new callbacks', async () => {
  const onFileSelected = jest.fn();

  function ResettableForm() {
    const [file, setFile] = useState<File>();

    return (
      <form onReset={() => setFile(undefined)}>
        <FileInput
          data-testid="native-input"
          label="Backup"
          onFileSelected={(file) => {
            onFileSelected(file);
            setFile(file);
          }}
        />
        <button type="reset">Reset</button>
        <p>parent file: {typeof file}</p>
      </form>
    );
  }

  const { user } = render(<ResettableForm />);

  await user.upload(screen.getByTestId('native-input'), FILE_A);
  expect(screen.getByText('parent file: object')).toBeInTheDocument();

  Object.defineProperty(screen.getByTestId('native-input'), 'files', {
    configurable: true,
    value: [],
  });
  onFileSelected.mockClear();
  await user.click(screen.getByRole('button', { name: 'Reset' }));

  expect(await screen.findByText('No file selected')).toBeInTheDocument();
  expect(onFileSelected).toHaveBeenLastCalledWith(undefined);
  expect(screen.getByText('parent file: undefined')).toBeInTheDocument();
});

it('should clear the selection with the keyboard', async () => {
  const onFileSelected = jest.fn();
  const { getNativeInput, user } = setupFileInput({ onFileSelected });

  await user.upload(getNativeInput(), FILE_A);
  screen.getByRole('button', { name: 'Backup Clear' }).focus();
  await user.keyboard('{Enter}');

  expect(onFileSelected).toHaveBeenLastCalledWith(undefined);
  expect(screen.getByText('No file selected')).toBeInTheDocument();
});

it('should select several files when isMultiple is set', async () => {
  const onFilesSelected = jest.fn();
  const { getNativeInput, user } = setupFileInput({ isMultiple: true, onFilesSelected });

  expect(getNativeInput()).toHaveAttribute('multiple');
  expect(screen.getByRole('button', { name: 'Backup Choose files' })).toBeInTheDocument();

  await user.upload(getNativeInput(), [FILE_B, FILE_C]);

  expect(onFilesSelected).toHaveBeenLastCalledWith([FILE_B, FILE_C]);
  expect(screen.getByText('2 files selected')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Backup Clear' }));

  expect(onFilesSelected).toHaveBeenLastCalledWith([]);
  expect(screen.getByText('No file selected')).toBeInTheDocument();
});

it('should use the singular form when one file is selected with isMultiple', async () => {
  const { getNativeInput, user } = setupFileInput({ isMultiple: true });

  await user.upload(getNativeInput(), FILE_B);

  expect(screen.getByText('1 file selected')).toBeInTheDocument();
});

it('should allow overriding every label', async () => {
  const { getNativeInput, user } = setupFileInput({
    isMultiple: true,
    labelChoose: 'Browse',
    labelClear: 'Remove',
    labelFilesSelected: (count: number) => `${count} documents`,
    labelNoFile: 'Nothing yet',
  });

  expect(screen.getByRole('button', { name: 'Backup Browse' })).toBeInTheDocument();
  expect(screen.getByText('Nothing yet')).toBeInTheDocument();

  await user.upload(getNativeInput(), [FILE_B, FILE_C]);

  expect(screen.getByRole('button', { name: 'Backup Remove' })).toBeInTheDocument();
  expect(screen.getByText('2 documents')).toBeInTheDocument();
});

it('should forward accept, name, required and the ref to the native input', () => {
  const ref = createRef<HTMLInputElement>();
  const { getNativeInput } = setupFileInput({
    accept: '.pem',
    isRequired: true,
    name: 'backup',
    ref,
  });

  expect(getNativeInput()).toHaveAttribute('accept', '.pem');
  expect(getNativeInput()).toHaveAttribute('name', 'backup');
  expect(getNativeInput()).toBeRequired();
  expect(ref.current).toBe(getNativeInput());
  expect(screen.getByText('Backup', { exact: false })).toHaveTextContent('*');
});

it('should be disabled when isDisabled is set', () => {
  const { getNativeInput } = setupFileInput({ isDisabled: true });

  expect(screen.getByRole('button', { name: /Choose file/ })).toBeDisabled();
  expect(getNativeInput()).toBeDisabled();
});

it('should support aria labelling without a visible label', () => {
  render(<FileInput ariaLabel="Upload the backup" />);

  expect(screen.getByRole('button', { name: 'Upload the backup' })).toBeInTheDocument();
});

it('should display the validation message instead of the help text', () => {
  const commonProps = { helpText: 'Pick a file', messageInvalid: 'A file is required' };
  const { rerender } = setupFileInput({ ...commonProps, validation: 'none' });

  expect(screen.queryByText('A file is required')).not.toBeInTheDocument();
  expect(screen.getByText('Pick a file')).toBeVisible();

  rerender(<FileInput label="Backup" {...commonProps} validation="invalid" />);

  expect(screen.getByText('A file is required')).toBeInTheDocument();
  expect(screen.getByText('Pick a file')).not.toBeVisible();
});

it("shouldn't have any a11y violations", async () => {
  const { container, user, getNativeInput } = setupFileInput({
    helpText: 'Help text',
    isRequired: true,
  });
  await expect(container).toHaveNoA11yViolations();

  await user.upload(getNativeInput(), FILE_A);
  await expect(container).toHaveNoA11yViolations();
});
