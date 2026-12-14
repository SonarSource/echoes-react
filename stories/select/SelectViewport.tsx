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

import type { Decorator } from '@storybook/react-vite';
import { PropsWithChildren, useMemo, useState } from 'react';
import { cssVar } from '../../src';
import { PortalContext } from '../../src/common/components/PortalContext';

export const selectViewportOptions = Array.from({ length: 20 }, (_, index) => ({
  label: `Option ${index + 1}`,
  value: String(index + 1),
}));

export const selectViewportDecorator: Decorator = (Story) => (
  <SelectViewport>
    <Story />
  </SelectViewport>
);

function SelectViewport({ children }: Readonly<PropsWithChildren>) {
  const [portalRef, setPortalRef] = useState<HTMLDivElement | null>(null);
  const portalContext = useMemo(() => ({ portalReference: portalRef ?? undefined }), [portalRef]);

  return (
    <PortalContext.Provider value={portalContext}>
      <section
        aria-label="Scrollable Select preview"
        style={{
          border: `${cssVar('border-width-default')} solid ${cssVar('color-border-weak')}`,
          boxSizing: 'border-box',
          height: 360,
          left: '50%',
          overflow: 'hidden',
          position: 'fixed',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 640,
        }}>
        <div
          style={{
            left: '50%',
            position: 'absolute',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}>
          {children}
        </div>

        <div ref={setPortalRef} />
      </section>
    </PortalContext.Provider>
  );
}

SelectViewport.displayName = 'SelectViewport';
