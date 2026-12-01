import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { stripTypeScriptTypes } from 'node:module'
import { expect, it } from 'vitest'

it('loads declared plugin imports in the host and refreshes consumers after provider reloads', () => {
  const output = execFileSync(process.execPath, ['--import', 'tsx', path.resolve('test/fixtures/plugin-import-host.mjs')], {
    encoding: 'utf8', timeout: 20000,
  })
  expect(output).toContain('Host startup and provider/consumer reload passed without dependency links')
})

it('resolves declared plugin exports without links, shares provider state, and respects exports and reload epochs', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'llbot-plugin-imports-'))
  try {
    writeFileSync(path.join(root, 'package.json'), '{"type":"module"}')
    for (const name of ['resolve-hook', 'builtin-runtime']) {
      const source = readFileSync(path.resolve(`src/plugin/host/${name}.ts`), 'utf8')
        .replace("'./builtin-runtime'", "'./builtin-runtime.js'")
      writeFileSync(path.join(root, name + '.js'), stripTypeScriptTypes(source))
    }
    const script = `
      import assert from 'node:assert/strict';
      import { mkdirSync, writeFileSync } from 'node:fs';
      import { installPluginResolver } from './resolve-hook.js';
      const base = new URL('./', import.meta.url);
      function fixture(dir, name, exports, files) {
        const root = new URL(dir + '/', base);
        mkdirSync(root, { recursive: true });
        writeFileSync(new URL('package.json', root), JSON.stringify({ name, type: 'module', exports }));
        for (const [name, content] of Object.entries(files)) writeFileSync(new URL(name, root), content);
        return root.href;
      }
      const provider = fixture('different-root/provider', '@test/provider', {
        '.': './index.js', './helpers': { import: './helpers.js', require: './common.cjs' }, './common': './common.cjs'
      }, {
        'index.js': "export { state } from './helpers.js'",
        'helpers.js': 'export const state = { value: 1 }',
        'common.cjs': 'module.exports = { value: 3 }',
        'private.js': 'export const secret = true'
      });
      const consumer = fixture('plugins/consumer', '@test/consumer', { '.': './index.js' }, {
        'index.js': "export { state } from '@test/provider/helpers'",
        'private.js': "import '@test/provider/private.js'"
      });
      const stranger = fixture('plugins/stranger', '@test/stranger', { '.': './index.js' }, {
        'index.js': "import '@test/provider/helpers'"
      });
      let epoch = 1;
      const state = { shared: new Map(), roots: [provider, consumer, stranger], imports: new Map(), epoch: () => epoch,
        plugins: new Map([
          ['@test/provider', { root: provider, dependencies: {} }],
          ['@test/consumer', { root: consumer, dependencies: { '@test/provider': '^1.0.0' } }],
          ['@test/stranger', { root: stranger, dependencies: {} }]
        ]) };
      const stop = installPluginResolver(state);
      assert(stop, 'Node must support module.registerHooks');
      try {
        const account = await import(provider + 'index.js?v=1');
        account.state.value = 42;
        const adapter = await import(consumer + 'index.js?v=9');
        assert.equal(adapter.state, account.state);
        assert.equal(adapter.state.value, 42);
        assert(state.imports.get('@test/consumer').has('@test/provider'));
        await assert.rejects(import(consumer + 'private.js?v=9'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
        await assert.rejects(import(stranger + 'index.js?v=1'), { code: 'ERR_MODULE_NOT_FOUND' });
        writeFileSync(new URL('helpers.js', provider), 'export const state = { value: 2 }');
        epoch = 2;
        const updated = await import(provider + 'index.js?v=2');
        const refreshed = await import(consumer + 'index.js?v=10');
        assert.equal(refreshed.state, updated.state);
        assert.equal(refreshed.state.value, 2);
        writeFileSync(new URL('common.js', consumer), "export { default } from '@test/provider/common'");
        assert.equal((await import(consumer + 'common.js?v=10')).default.value, 3);
        console.log('ok');
      } finally { stop(); }
    `
    writeFileSync(path.join(root, 'verify.js'), script)
    expect(execFileSync(process.execPath, [path.join(root, 'verify.js')], { encoding: 'utf8', timeout: 20000 }).trim()).toBe('ok')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
