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

  // 1. Homepage screenshot
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/homepage.png', fullPage: false });
  console.log('Saved homepage.png');

  // 2. Click on "GM Desk & Engine" tab
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('GM Desk & Engine')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/frontoffice.png', fullPage: false });
  console.log('Saved frontoffice.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
