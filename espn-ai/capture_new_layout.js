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

  // 1. Screenshot the new clean editorial homepage
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/new_editorial_homepage.png', fullPage: false });
  console.log('Saved new_editorial_homepage.png');

  // 2. Click on Wire view in the Scores & Wire bar
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.trim() === 'Wire') {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/new_layout_wire.png', fullPage: false });
  console.log('Saved new_layout_wire.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
