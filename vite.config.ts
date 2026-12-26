import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'airi-notice',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'NOTICE.txt', source: "Powered by Project AIRI (https://github.com/moeru-ai/airi)\nLicensed under the MIT License — Copyright (c) 2024-PRESENT Neko Ayaka.\nDesktop Studio UI & Bridge Layer © SuperAI Studio.\n" })
      },
    },
  ],
  // Let Rollup write the notice: the mounted workspace rejects copyFile chmod.
  build: { reportCompressedSize: false, copyPublicDir: false },
  test: { environment: 'jsdom' },
})
