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

  // 1. Navigate to Playoffs & Brackets tab
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Playoffs & Brackets')) {
      await btn.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));

  // Screenshot bracket view
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/bracket_playoffs.png', fullPage: false });
  console.log('Saved bracket_playoffs.png');

  // 2. Click on the #1 seed Claude 3.5 Sonnet to pull up the 3D Trading Card!
  const team1Span = await page.$('span.truncate.font-\\[\\\'Oswald\\\'\\]');
  if (team1Span) {
    await team1Span.click();
  } else {
    // fallback click on first match
    const matchEl = await page.$('.bg-\\[\\#141620\\]');
    if (matchEl) await matchEl.click();
  }

  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/trading_card_front.png', fullPage: false });
  console.log('Saved trading_card_front.png');

  // 3. Click the card or "Flip Card" button to rotate 180 degrees to the back!
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Flip Card')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 900)); // wait for 3D flip animation
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/trading_card_back.png', fullPage: false });
  console.log('Saved trading_card_back.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
