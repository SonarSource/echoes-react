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

/**
 * Jest runs modules as CommonJS, where `import.meta` is a syntax error. Some ESM-only
 * dependencies (e.g. react-router) reference it, so replace it with a CommonJS equivalent.
 */
function transformImportMeta({ template }) {
  const buildImportMeta = template.expression(
    `({ url: require('url').pathToFileURL(__filename).href })`,
  );

  return {
    visitor: {
      MetaProperty(path) {
        if (path.node.meta.name === 'import' && path.node.property.name === 'meta') {
          path.replaceWith(buildImportMeta());
        }
      },
    },
  };
}

const babelOptions = {
  presets: [
    ['@babel/preset-env'],
    ['@babel/preset-react', { runtime: 'automatic' }],
    ['@babel/preset-typescript', { allowNamespaces: true }],
  ],
  plugins: ['@emotion', transformImportMeta],
};

module.exports = require('babel-jest').default.createTransformer(babelOptions);
