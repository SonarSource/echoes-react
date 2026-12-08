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
import { SubmitEvent, useState } from 'react';
import { Button, ButtonVariety, FileInput, FormFieldValidation } from '../src';
import { basicWrapperDecorator } from './helpers/BasicWrapper';
import { formFieldsArgTypes, toTextControlArgTypes } from './helpers/arg-types';

const meta: Meta<typeof FileInput> = {
  component: FileInput,
  title: 'Echoes Components/FileInput',
  argTypes: {
    ...toTextControlArgTypes(
      'accept',
      'helpText',
      'label',
      'labelChoose',
      'labelClear',
      'labelNoFile',
      'messageInvalid',
      'messageValid',
    ),
    helpToggletipProps: formFieldsArgTypes.helpToggletipProps,
    validation: formFieldsArgTypes.validation,
    width: formFieldsArgTypes.width,
  },
  decorators: [basicWrapperDecorator],
};

export default meta;

type Story = StoryObj<typeof FileInput>;

export const Basic: Story = {
  args: {
    ariaLabel: 'Upload a file',
    width: 'medium',
  },
};

export const AsFormField: Story = {
  args: {
    helpText: 'The private key must be a .pem file.',
    isRequired: true,
    label: 'Private key',
    accept: '.pem',
    width: 'large',
  },
};

export const Multiple: Story = {
  args: {
    accept: '.json,application/json',
    helpText: 'You can select several JSON files at once.',
    isMultiple: true,
    label: 'Reports',
    width: 'large',
  },
};

export const Disabled: Story = {
  args: {
    isDisabled: true,
    label: 'Private key',
    width: 'large',
  },
};

export const WithCustomLabels: Story = {
  args: {
    isMultiple: true,
    label: 'Documents',
    labelChoose: 'Browse…',
    labelClear: 'Remove all',
    labelFilesSelected: (count: number) => `${count} documents ready to upload`,
    labelNoFile: 'Nothing uploaded yet',
    width: 'large',
  },
};

export const WithValidation: Story = {
  args: {
    accept: '.json',
    helpText: 'Upload the monorepo configuration file.',
    isRequired: true,
    label: 'Configuration',
    messageInvalid: 'A configuration file is required',
    messageValid: 'Configuration file selected',
    width: 'large',
  },
  render: () => <FileInputWithValidation />,
};

function FileInputWithValidation() {
  const [validation, setValidation] = useState<`${FormFieldValidation}`>(FormFieldValidation.None);
  const [hasFile, setHasFile] = useState(false);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidation(hasFile ? FormFieldValidation.Valid : FormFieldValidation.Invalid);
  };

  return (
    <form noValidate onSubmit={onSubmit}>
      <FileInput
        accept=".json"
        helpText="Upload the monorepo configuration file."
        isRequired
        label="Configuration"
        messageInvalid="A configuration file is required"
        messageValid="Configuration file selected"
        onFileSelected={(file) => {
          setHasFile(file !== undefined);
          setValidation(FormFieldValidation.None);
        }}
        validation={validation}
        width="large"
      />
      <br />
      <Button type="submit" variety={ButtonVariety.Primary}>
        Submit
      </Button>
    </form>
  );
}
