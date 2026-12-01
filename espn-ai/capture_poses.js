import puppeteer from 'puppeteer-core';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    defaultViewport: { width: 1400, height: 1000, deviceScaleFactor: 2 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });

  for (const btn of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Stat Cards')) { await btn.click(); break; }
  }
  await new Promise(r => setTimeout(r, 500));

  const targets = [
    ['LLAMA', 'pose_llama_stance'],
    ['DEEPSEEK R1', 'pose_r1_dunk'],
    ['GEMINI', 'pose_gemini_sprint'],
  ];

  for (const [needle, name] of targets) {
    for (const btn of await page.$$('button')) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.toUpperCase().includes(needle)) { await btn.click(); break; }
    }
    await new Promise(r => setTimeout(r, 500));
    await page.screenshot({ path: `/Users/sam/Developer/games/espn-ai/${name}.png` });
    console.log(`Saved ${name}.png`);
  }

  await browser.close();
}

main().catch(err => { console.error(err); process.exit(1); });
