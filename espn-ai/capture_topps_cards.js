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

  // Click on "Stat Cards" tab in header
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Stat Cards')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 600));

  // 1. Screenshot the authentic Topps front
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/topps_front_portrait.png', fullPage: false });
  console.log('Saved topps_front_portrait.png');

  // 2. Click "Flip Card ↻" button to rotate to the authentic Topps back
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Flip Card')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/topps_back_stats.png', fullPage: false });
  console.log('Saved topps_back_stats.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
