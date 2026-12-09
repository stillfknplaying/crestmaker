import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

if (process.env.CF_PAGES === "1") {
  const { chromium } = await import("playwright");
  if (!existsSync(chromium.executablePath())) {
    execFileSync(process.execPath, [path.resolve("node_modules/playwright/cli.js"), "install", "chromium"], {
      stdio: "inherit",
      timeout: 120_000,
    });
  }
  await import("./prerender.mjs");
}
