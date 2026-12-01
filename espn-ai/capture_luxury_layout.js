import puppeteer from 'puppeteer-core';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    defaultViewport: { width: 1440, height: 1100, deviceScaleFactor: 2 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/luxury_frontpage.png' });
  console.log('Saved luxury_frontpage.png');

  // Wire view
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.trim() === 'Wire') { await btn.click(); break; }
  }
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/luxury_wire.png' });
  console.log('Saved luxury_wire.png');

  await browser.close();
}

main().catch(err => { console.error(err); process.exit(1); });
