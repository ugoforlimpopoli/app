import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { execSync } from 'node:child_process'

// GIT_SHA comes from CI (the Docker build has no .git); local builds ask git.
const sha = process.env.GIT_SHA || (() => { try { return execSync('git rev-parse HEAD').toString() } catch { return 'dev' } })()

export default defineConfig({
  plugins: [preact()],
  define: { __APP_VERSION__: JSON.stringify(`v${process.env.npm_package_version}+${sha.trim().slice(0, 7)}`) },
  server: { proxy: { '/api': 'http://localhost:8080', '/auth': 'http://localhost:8080' } },
})
