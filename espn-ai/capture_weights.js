import puppeteer from 'puppeteer-core';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    defaultViewport: { width: 1400, height: 1600, deviceScaleFactor: 2 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });

  // Click on "GM Desk & Engine" tab
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('GM Desk & Engine')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 600));

  // Click on "Ranking Formula Weights" sub-tab
  const subButtons = await page.$$('button');
  for (const btn of subButtons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Ranking Formula Weights')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/ranking_weights.png', fullPage: false });
  console.log('Saved ranking_weights.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
