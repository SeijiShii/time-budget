import { defineConfig, devices } from '@playwright/test';

/**
 * E2E (no-key): vite preview で built app を配信し、/api/* は各 spec で route-mock。
 * 実 DB/Clerk/Stripe なしで UI ジャーニーを実ブラウザ検証(§4.5.1#0 no-key 変種)。
 * 実バックエンド込みの E2E は release 後 preview デプロイ(Class B)で別途。
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    port: 4173,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Pixel 7'] } }],
});
