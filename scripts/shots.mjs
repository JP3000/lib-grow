import { chromium } from 'playwright-core';

const executablePath =
  '/Users/hejingping/Library/Caches/ms-playwright/chromium-1187/chrome-mac/Chromium.app/Contents/MacOS/Chromium';
const base = process.env.BASE || 'http://localhost:3000';

const browser = await chromium.launch({ executablePath, headless: true });

async function desktopShots() {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: '/tmp/shot-home.png' });

  await page.getByRole('button', { name: 'DEMO' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: '/tmp/shot-sheet.png' });

  await page.getByRole('button', { name: /参加活动/ }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/shot-action.png' });

  await page.getByRole('button', { name: '加速 +50' }).click();
  await page.waitForTimeout(1400);
  await page.screenshot({ path: '/tmp/shot-celebrate.png' });

  const continueBtn = page.getByRole('button', { name: '继续生长' });
  if (await continueBtn.isVisible().catch(() => false)) await continueBtn.click();
  await page.waitForTimeout(500);

  await page.goto(`${base}/records`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await page.screenshot({ path: '/tmp/shot-records.png' });

  await page.goto(`${base}/titles`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await page.screenshot({ path: '/tmp/shot-titles.png' });

  await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: '/tmp/shot-admin.png' });

  await context.close();
}

async function mobileShots() {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: '/tmp/shot-mobile-home.png' });

  await page.getByRole('button', { name: 'DEMO' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: '/tmp/shot-mobile-sheet.png' });

  await context.close();
}

await desktopShots();
await mobileShots();
await browser.close();

const resetPage = await browser.newPage();
await resetPage.goto(base, { waitUntil: 'networkidle' });
await resetPage.evaluate(() => window.localStorage.removeItem('lib-grow:db:v1'));
await resetPage.close();
console.log('local demo data reset');
