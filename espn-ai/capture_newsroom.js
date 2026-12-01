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

  // Click on "Agent Newsroom" tab in header
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Agent Newsroom')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 600));

  // Trigger a cycle
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Trigger Multi-Agent Editorial Cycle')) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 2200));

  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/agent_newsroom.png', fullPage: false });
  console.log('Saved agent_newsroom.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
