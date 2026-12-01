import puppeteer from 'puppeteer-core';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    defaultViewport: { width: 1400, height: 1800, deviceScaleFactor: 2 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });

  // Click on "GM Desk" tab
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('GM Desk')) {
      await btn.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 500));

  // Click on "Online Ingestion Feeds" sub-tab
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Online Ingestion Feeds')) {
      await btn.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/self_managed_daemon.png', fullPage: false });
  console.log('Saved self_managed_daemon.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
