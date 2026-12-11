import { readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: { index: 'src/index.ts', react: 'src/react.tsx' },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    target: 'es2020',
    external: ['react'], // peer dependency — never bundled
    // esbuild drops module-level directives, so add it after the build. Same line, so source maps stay aligned.
    // Lets Next.js App Router server components import @bdxi/web3js/react without a local 'use client' wrapper.
    async onSuccess() {
      for (const file of ['dist/react.js', 'dist/react.cjs']) {
        const code = await readFile(file, 'utf8')
        if (!code.startsWith("'use client';")) await writeFile(file, "'use client';" + code)
      }
    }
  },
  {
    // Browser global for <script> usage: window.BdxWeb3
    entry: { 'bdx-web3': 'src/index.ts' },
    format: ['iife'],
    globalName: 'BdxWeb3',
    sourcemap: true,
    minify: true,
    target: 'es2020'
  }
])
