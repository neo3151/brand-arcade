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

  // 1. Click on "Boomer's Desk" tab
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes("Boomer's Desk")) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/boomer_desk.png', fullPage: false });
  console.log('Saved boomer_desk.png');

  // 2. Click on Center Desk and click on Game of the Week to view Boomer's Anchor Take and Real Quotes
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Center Desk')) {
      await btn.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 400));

  // Click on Game of the Week hero card
  const heroCard = await page.$('h2');
  if (heroCard) {
    await heroCard.click();
  }
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/boxscore_boomer.png', fullPage: false });
  console.log('Saved boxscore_boomer.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
