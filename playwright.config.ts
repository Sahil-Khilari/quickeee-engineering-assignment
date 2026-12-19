import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  timeout: 35000,
  use: {
    baseURL: "http://127.0.0.1:5181",
    channel: "chrome",
    screenshot: "only-on-failure",
    timezoneId: "Asia/Kolkata",
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 5181 --strictPort",
    url: "http://127.0.0.1:5181",
    reuseExistingServer: false,
  },
});
