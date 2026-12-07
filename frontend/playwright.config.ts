import { defineConfig } from '@playwright/test'

const port = 18765

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
  webServer: {
    command: `npm run build && uv run --locked --project .. python e2e/serve.py ${port}`,
    url: `http://127.0.0.1:${port}/api/status`,
    timeout: 120_000,
  },
})
