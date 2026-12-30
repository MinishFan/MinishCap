import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import html from '@html-eslint/eslint-plugin';
import { parse } from 'acorn';
import { analyze } from 'eslint-scope';
import globals from 'globals';

// Classic scripts share one scope. Read declarations from the scripts actually
// loaded by the page, including generated data, without executing any game code.
function gameGlobals() {
  const read = file => readFileSync(new URL('./src/' + file, import.meta.url), 'utf8');
  const bindings = { Viewer3D: 'readonly' };
  const scripts = /<script\b[^>]*\bsrc="((?:[\w-]+\/)*[\w.-]+\.js)"/gi;
  for (const [, file] of read('index.html').matchAll(scripts)) {
    if (file.startsWith('vendor/')) continue;
    let ast;
    try {
      ast = parse(read(file), { ecmaVersion: 'latest', sourceType: 'script', ranges: true });
    } catch (error) {
      throw new Error(`src/${file}: ${error.message}`, { cause: error });
    }
    const { globalScope } = analyze(ast, { ecmaVersion: 2025, sourceType: 'script' });
    for (const { name, defs } of globalScope.variables) {
      if (Object.hasOwn(bindings, name)) throw new Error(`src/${file}: duplicate game global ${name}`);
      bindings[name] = ['let', 'var'].includes(defs[0].kind) ? 'writable' : 'readonly';
    }
  }
  return bindings;
}

export default [
  {
    ignores: [
      'proof/**', 'src/vendor/**', 'src/*-data.js', '!src/ascent-data.js',
      'src/{ascent-props,fort-assets,gem,library,maps,portal-props,text,village-art}.js',
    ],
  },
  {
    ...js.configs.recommended,
    files: ['*.config.mjs'],
    languageOptions: { globals: globals.nodeBuiltin },
  },
  {
    files: ['src/**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, ...gameGlobals() },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-empty': ['error', { allowEmptyCatch: true }],
      // Other scripts use top-level declarations. Check duplicates across the
      // page above and let ESLint check redeclarations within each script.
      'no-redeclare': ['error', { builtinGlobals: false }],
      'no-unused-vars': ['error', { vars: 'local', args: 'none' }],
    },
  },
  {
    files: ['src/**/*.html'],
    plugins: { html },
    language: 'html/html',
    rules: {
      'html/require-doctype': 'error',
      'html/require-lang': 'error',
      'html/require-title': 'error',
      'html/require-img-alt': 'error',
      'html/require-closing-tags': 'error',
      'html/no-duplicate-id': 'error',
      'html/no-duplicate-attrs': 'error',
      'html/no-duplicate-in-head': 'error',
      'html/no-nested-interactive': 'error',
    },
  },
];
