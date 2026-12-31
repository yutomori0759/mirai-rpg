import { defineConfig } from "@playwright/test";
// チャプターごとの流れを実際のブラウザで通しで流すテスト（npm run e2e）。インストール済みのChromeを使う。
export default defineConfig({
  testDir: "e2e",
  timeout: 240_000,
  fullyParallel: true,
  workers: 3,
  use: {
    baseURL: "http://localhost:5199",
    channel: "chrome",
    viewport: { width: 800, height: 600 },
  },
  webServer: {
    command: "E2E=1 npx vite --port 5199 --strictPort",
    url: "http://localhost:5199",
    reuseExistingServer: true,
  },
});
