import { defineConfig } from "@playwright/test";
const live = process.env.TEST_LIVE === "1";
export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  timeout: 35000,
  use: {
    baseURL: live
      ? "https://offprint-sahil-khilari.vercel.app"
      : "http://127.0.0.1:5181",
    channel: "chrome",
    screenshot: "only-on-failure",
    timezoneId: "Asia/Kolkata",
  },
  webServer: live
    ? undefined
    : {
        command: "npm run dev -- --host 127.0.0.1 --port 5181 --strictPort",
        url: "http://127.0.0.1:5181",
        reuseExistingServer: false,
      },
});
