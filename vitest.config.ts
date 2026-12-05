import { defineConfig } from 'vitest/config'
import { createRequire } from 'node:module'
import path from 'node:path'

const requireFe = createRequire(path.resolve(import.meta.dirname, 'src/plugin/internal/service/webui/FE/package.json'))

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@shared': path.resolve(import.meta.dirname, 'src/common'),
      'qrcode': path.resolve(import.meta.dirname, 'node_modules/qrcode/lib/server.js'),
      // Builtin plugins' WebUI (src/plugin/internal/*/*/client) resolves shared packages through the FE workspace
      'zustand': path.dirname(requireFe.resolve('zustand/package.json')),
      // For tests rendering WebUI components to a string, with the React those components import
      'react': path.dirname(requireFe.resolve('react/package.json')),
      'react-dom/server': requireFe.resolve('react-dom/server.node'),
    },
  },
  test: {
    include: ['test/webui/**/*.test.ts', 'test/unit/**/*.test.ts'],
    environment: 'node',
    setupFiles: ['test/unit/setup.ts'],
    mockReset: true,
  },
})
