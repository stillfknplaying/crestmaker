import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import locales from "../src/i18n/locales.json" with { type: "json" };

const DIST = path.resolve("dist");
const port = process.env.PRERENDER_PORT || "4173";
const BASE_URL = "http://127.0.0.1:" + port;

// Routes to prerender (locale prefixes are part of the path)
const LANGS = Object.keys(locales);
const ROUTES = [
  "/",
  "/guide",
  "/privacy",
  "/terms",
  "/gdpr",
  "/cookies",
  "/icons",
];

function distFileFor(urlPath) {
  // /en/guide -> dist/en/guide/index.html
  const clean = urlPath.replace(/\/+$/, "");
  const segs = clean.split("/").filter(Boolean);
  if (segs.length === 0) return path.join(DIST, "index.html");
  return path.join(DIST, ...segs, "index.html");
}

async function waitForServer() {
  const maxMs = 15000;
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    try {
      const res = await fetch(BASE_URL, { redirect: "manual" });
      if (res.ok || res.status === 200 || res.status === 304 || res.status === 301 || res.status === 302) return;
    } catch {}
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error("vite preview did not start in time");
}

async function main() {
  if (!existsSync(DIST)) {
    throw new Error("dist/ not found. Run build first.");
  }

  const preview = spawn(process.execPath, [path.resolve("node_modules/vite/bin/vite.js"), "preview", "--host", "127.0.0.1", "--port", port, "--strictPort"], {
    stdio: "ignore",
  });

  try {
    await waitForServer();

    const browser = await chromium.launch();
    const page = await browser.newPage();

    for (const lang of LANGS) {
      for (const r of ROUTES) {
        const urlPath = r === "/" ? `/${lang}/` : `/${lang}${r}`;
        const url = BASE_URL + urlPath;

        await page.goto(url, { waitUntil: "networkidle" });
        await page.waitForSelector("#routeRoot", { timeout: 15000 });

        const html = await page.content();

        const outFile = distFileFor(urlPath);
        await mkdir(path.dirname(outFile), { recursive: true });
        await writeFile(outFile, html, "utf8");
        // eslint-disable-next-line no-console
        console.log("prerendered:", urlPath, "->", path.relative(process.cwd(), outFile));
      }
    }

    await browser.close();
  } finally {
    preview.kill("SIGTERM");
  }
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
