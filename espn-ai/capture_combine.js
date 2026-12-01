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

  // Click on "Scouting Combine" tab
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Scouting Combine')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 600));

  // Run the combine drill
  const runButtons = await page.$$('button');
  for (const btn of runButtons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Run Full Combine Test')) {
      await btn.click();
      break;
    }
  }

  // Wait for drills to finish executing and render the report card
  await new Promise(r => setTimeout(r, 3200));

  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/scouting_combine.png', fullPage: false });
  console.log('Saved scouting_combine.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
