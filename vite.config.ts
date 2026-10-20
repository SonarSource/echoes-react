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

import babel from '@rolldown/plugin-babel';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import license from 'rollup-plugin-license';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import packageJson from './package.json' with { type: 'json' };

const peerDependencies = Object.keys(packageJson.peerDependencies);

/*
 * Subpaths count as external too. The emotion babel plugin rewrites
 * `@emotion/styled` imports to `@emotion/styled/base`, which an exact match
 * would bundle, using its browser build that skips styles during SSR.
 */
function isPeerDependency(id: string) {
  return peerDependencies.some(
    (dependency) => id === dependency || id.startsWith(`${dependency}/`),
  );
}

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    lib: {
      entry: path.resolve('src/index.ts'),
      name: 'Echoes',
      formats: ['es'],
      fileName: `index`,
      cssFileName: `style`,
    },
    outDir: 'dist',
    rollupOptions: {
      external: isPeerDependency,
      output: {
        intro: `import './style.css';`,
        globals: {
          react: 'react',
          'react-dom': 'ReactDOM',
        },
        plugins: [
          license({
            sourcemap: true,
            banner: {
              commentStyle: 'ignored',
              content: {
                file: path.resolve(import.meta.dirname, 'config/license/LICENSE-BANNER.txt'),
              },
            },
          }),
        ],
      },
    },
  },
  plugins: [
    viteStaticCopy({
      targets: [
        {
          src: 'src/generated/tailwindConfig.js',
          dest: '.',
          rename: { name: 'tailwind.js', stripBase: true },
        },
        {
          src: 'src/generated/styles/*.css',
          dest: 'styles',
          rename: { stripBase: true },
        },
        {
          src: 'src/generated/tokens/**/*.json',
          dest: 'tokens',
          rename: { stripBase: 3 },
        },
        {
          src: 'src/generated/fonts/**/*',
          dest: 'fonts',
          rename: { stripBase: 3 },
        },
        {
          src: 'NOTICE.txt',
          dest: '.',
        },
      ],
    }),
    react({ jsxImportSource: '@emotion/react' }),
    babel({ include: [/src\/.*\.[jt]sx?$/], plugins: ['@emotion/babel-plugin'] }),
    dts({
      entryRoot: 'src',
      exclude: [
        '**/config/**',
        '**/stories/**',
        '**/__tests__/**',
        '**/*-stories.*',
        '**/test-utils.*',
        '**/react-router-adapter.*',
      ],
      beforeWriteFile(filePath, content) {
        // The static-copy plugin places token JSON at dist/tokens/ (stripping the
        // "generated/" segment), but the .d.ts emitter resolves ~generated to
        // ../generated/tokens/. Rewrite so consumers can resolve the imports.
        return {
          filePath,
          content: content.replace(/(['"])\.\.\/generated\/tokens\//g, '$1../tokens/'),
        };
      },
    }),
  ],
  resolve: {
    alias: {
      '~common': path.resolve(import.meta.dirname, './src/common'),
      '~generated': path.resolve(import.meta.dirname, './src/generated'),
      '~utils': path.resolve(import.meta.dirname, './src/utils'),
      '~types': path.resolve(import.meta.dirname, './src/types'),
    },
  },
});
