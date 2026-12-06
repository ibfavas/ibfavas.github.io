import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const PORT = 4174;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const DIST_DIR = path.resolve(process.cwd(), 'dist');

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error('dist/index.html missing. Run `npm run build` before `npm run perf:check`.');
  process.exit(1);
}

function startPreviewServer() {
  const proc = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview server startup timeout')), 15000);
    proc.stdout.on('data', (chunk) => {
      if (chunk.toString().includes(String(PORT))) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      if (text.includes('Error:') || text.includes('EADDRINUSE')) {
        clearTimeout(timer);
        reject(new Error(text));
      }
    });
  });
}

async function launchChromium() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const executablePath = candidates.find((p) => fs.existsSync(p));
  return chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    args: [
      '--headless=new',
      '--use-gl=angle',
      '--use-angle=vulkan',
      '--enable-features=Vulkan',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--js-flags=--expose-gc',
    ],
  });
}

async function run() {
  const server = await startPreviewServer();
  let browser;
  try {
    browser = await launchChromium();
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();

    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.addInitScript(() => {
      window.__lt = [];
      window.__cls = 0;
      try {
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) window.__lt.push({ t: Math.round(e.startTime), d: Math.round(e.duration) });
        }).observe({ type: 'longtask', buffered: true });
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
    });

    const sampleFrames = async (durationMs, actionFn = null) => {
      await page.evaluate(() => {
        window.__fs = [];
        window.__fsActive = true;
        let prev = performance.now();
        function step(now) {
          window.__fs.push(now - prev);
          prev = now;
          if (window.__fsActive) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        window.__ltBase = window.__lt.length;
        window.__clsBase = window.__cls;
      });
      if (actionFn) await actionFn();
      else await page.waitForTimeout(durationMs);
      return await page.evaluate(() => {
        window.__fsActive = false;
        const arr = window.__fs.slice(1).sort((a, b) => a - b);
        const pct = (q) =>
          arr.length ? Number(arr[Math.min(arr.length - 1, Math.ceil(arr.length * q) - 1)].toFixed(1)) : 0;
        const nw = window.__nwPerf || {};
        const mem = performance.memory
          ? Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2))
          : null;
        return {
          frames: arr.length,
          p50: pct(0.5),
          p95: pct(0.95),
          p99: pct(0.99),
          over50Count: arr.filter((x) => x > 50).length,
          ltCount: window.__lt.length - window.__ltBase,
          clsDelta: Number((window.__cls - window.__clsBase).toFixed(4)),
          calls: nw.calls ?? 0,
          textures: nw.textures ?? 0,
          proxChecksPerSec: nw.proxChecksPerSec ?? 0,
          heapMb: mem,
        };
      });
    };

    // 1. Cold world load + spawn popup check + Home idle
    await page.goto(`${BASE_URL}/?view=3d&perf=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !document.querySelector('[data-nw-loader="true"]'), null, { timeout: 25000 });
    const walkBtn = page.locator('button:has-text("Walk the watch")').first();
    if (await walkBtn.isVisible().catch(() => false)) await walkBtn.click();
    await page.waitForTimeout(400);
    const popupAtSpawn = await page.locator('[data-spot-popup]').count();
    const homeIdle = await sampleFrames(2000);

    // 2. Watchtower camera draw calls
    await page.locator('button:has-text("See the whole world")').click();
    await page.waitForTimeout(600);
    const watchtower = await sampleFrames(1500);

    // 3. In-session WorkPanel open + full writeup scroll (no page reload)
    await page.locator('button:has-text("Work")').first().click();
    await page.locator('[role="menuitem"]:has-text("Writeups")').click();
    await page.locator('[aria-label="Portfolio dossier panel"]').waitFor({ state: 'visible', timeout: 5000 });
    const dossierBtn = page.locator('[aria-label="Portfolio dossier panel"] article:has-text("CVE-2026-12261") button').first();
    await dossierBtn.waitFor({ state: 'visible', timeout: 5000 });
    const tPanel0 = Date.now();
    await dossierBtn.evaluate((el) => el.click());
    await page.locator('[aria-label="Portfolio dossier panel"] .markdown-body h2').first().waitFor({ state: 'visible', timeout: 5000 });
    const writeupInteractiveMs = Date.now() - tPanel0;

    // Stabilize heap baseline once WorkPanel chunk is loaded, then measure in-session loop + scroll
    await page.evaluate(() => window.gc?.());
    await page.waitForTimeout(150);
    const heapStartMb = await page.evaluate(() =>
      performance.memory ? Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2)) : null
    );

    const readingScroll = await sampleFrames(0, async () => {
      for (let f = 0.05; f <= 1.0; f += 0.05) {
        await page.evaluate((frac) => {
          const el = document.querySelector('[aria-label="Portfolio dossier panel"] .overflow-y-auto');
          if (el) el.scrollTop = Math.round((el.scrollHeight - el.clientHeight) * frac);
        }, f);
        await page.waitForTimeout(35);
      }
      await page.evaluate(() => {
        const el = document.querySelector('[aria-label="Portfolio dossier panel"] .overflow-y-auto');
        if (el) el.scrollTop = 0;
      });
      await page.waitForTimeout(80);
    });

    // Switch through adjacent writeups & toggle Classic view cleanly to check session heap growth
    for (let i = 0; i < 3; i++) {
      await page.locator('[aria-label="Portfolio dossier panel"] button:has-text("NEXT FILE")').first().click();
      await page.waitForTimeout(120);
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    await page.locator('button[aria-label="Read the classic version"]:visible').first().click();
    await page.waitForTimeout(550);
    await page.locator('button:has-text("Open interactive world")').first().click();
    await page.waitForTimeout(550);
    await page.evaluate(() => window.gc?.());
    await page.waitForTimeout(200);

    const heapEndMb = await page.evaluate(() =>
      performance.memory ? Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2)) : null
    );
    const heapGrowthMb =
      heapStartMb !== null && heapEndMb !== null ? Number((heapEndMb - heapStartMb).toFixed(2)) : 0;

    const checks = [
      {
        name: 'Zero console/page errors',
        pass: errors.length === 0,
        actual: String(errors.length),
        budget: '0',
      },
      {
        name: 'No popup open at initial spawn',
        pass: popupAtSpawn === 0,
        actual: String(popupAtSpawn),
        budget: '0',
      },
      {
        name: 'Proximity checks throttled',
        pass: homeIdle.proxChecksPerSec <= 15,
        actual: `${homeIdle.proxChecksPerSec}/s`,
        budget: '<= 15/s',
      },
      {
        name: 'Watchtower draw calls',
        pass: watchtower.calls > 0 && watchtower.calls < 300,
        actual: String(watchtower.calls),
        budget: '< 300',
      },
      {
        name: 'Active GPU textures',
        pass: watchtower.textures <= 16,
        actual: String(watchtower.textures),
        budget: '<= 16',
      },
      {
        name: 'Writeup panel interactive',
        pass: writeupInteractiveMs <= 300,
        actual: `${writeupInteractiveMs} ms`,
        budget: '<= 300 ms',
      },
      {
        name: 'Reading scroll long tasks > 50 ms',
        pass: readingScroll.ltCount === 0,
        actual: String(readingScroll.ltCount),
        budget: '0',
      },
      {
        name: 'Reading scroll CLS',
        pass: readingScroll.clsDelta < 0.1,
        actual: String(readingScroll.clsDelta),
        budget: '< 0.1',
      },
      {
        name: 'Reading scroll p95',
        pass: readingScroll.frames >= 10 && readingScroll.p95 <= 22,
        actual: `${readingScroll.p95} ms (${readingScroll.frames} frames)`,
        budget: '<= 20 ms GPU (<= 22 ms smoke)',
      },
      {
        name: 'Session JS heap growth',
        pass: heapGrowthMb <= 10,
        actual: `${heapGrowthMb} MB (${heapStartMb} -> ${heapEndMb})`,
        budget: '<= 10 MB',
      },
    ];

    console.table(checks);
    const failed = checks.filter((c) => !c.pass);
    if (failed.length > 0) {
      console.error(`perf:check FAILED (${failed.length} breach${failed.length === 1 ? '' : 'es'})`);
      process.exitCode = 1;
    } else {
      console.log(`perf:check PASSED (writeupInteractiveMs=${writeupInteractiveMs}ms, scrollP50=${readingScroll.p50}ms, homeP50=${homeIdle.p50}ms)`);
    }
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
