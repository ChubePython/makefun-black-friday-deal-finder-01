// Take the entry's four screenshots from app/ served on localhost.
// Usage: node serve.ts --port 8081 (in another shell) then:
//   node scripts/screenshots.mjs [base-url] [out-screenshots-dir]
// Writes 1-board.jpg, 2-filtered.jpg, 3-detail.jpg, 4-board-phone.jpg.
// JPEG quality is lowered until each file is <= 256 KiB.
// Requires the Playwright Chromium already downloaded on this machine.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/make-fun/training/household-budget-site/node_modules/playwright-core');

const base = process.argv[2] ?? 'http://localhost:8081/';
const dir = process.argv[3] ?? '/home/hatch/workspace/make-fun/training/black-friday-deal-finder-01/entry/screenshots';
mkdirSync(dir, { recursive: true });

const exe = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--force-device-scale-factor=1'] });

async function shot(name, url, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  let quality = 92;
  let buf = await page.screenshot({ type: 'jpeg', quality });
  while (buf.length > 262144 && quality > 40) {
    quality -= 8;
    buf = await page.screenshot({ type: 'jpeg', quality });
  }
  writeFileSync(join(dir, name), buf);
  console.log(`${name}: ${buf.length} bytes (${(buf.length / 1024).toFixed(1)} KiB) quality ${quality}`);
  await page.close();
  return buf.length;
}

await shot('1-board.jpg', `${base}#/`, 1280, 800);
await shot('2-filtered.jpg', `${base}#/?category=TVs&min=40&sort=discount`, 1280, 800);
await shot('3-detail.jpg', `${base}#/deal/airpods-pro-3`, 1280, 800);
await shot('4-board-phone.jpg', `${base}#/`, 390, 844);

await browser.close();
console.log('done');
