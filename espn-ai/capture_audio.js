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

  // 1. Screenshot homepage with the new Audio Broadcast Bar
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/audio_broadcast_bar.png', fullPage: false });
  console.log('Saved audio_broadcast_bar.png');

  // 2. Click "Play Boomer's Intro" to trigger visualizer wave bars and on-air state
  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes("Play Boomer's Intro")) {
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: '/Users/sam/Developer/games/espn-ai/on_air_speaking.png', fullPage: false });
  console.log('Saved on_air_speaking.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
