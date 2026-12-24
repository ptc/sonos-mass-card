/**
 * Scroll-Jump-Repro: Scrollbare Seite, Card in der Mitte.
 * Misst vor/nach jedem Button-Klick: window.scrollY und Card-Höhe.
 * Aufruf: node test/e2e/scroll-repro.mjs
 */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const harnessUrl = 'file://' + path.resolve(here, 'harness.html');

const scenarios = [
  { name: 'Play/Pause', steps: ['[data-action="play-pause"]'] },
  { name: 'Next', steps: ['[data-action="next"]'] },
  { name: 'Shuffle', steps: ['[data-action="shuffle"]'] },
  { name: 'Repeat', steps: ['[data-action="repeat"]'] },
  { name: 'Mute', steps: ['[data-action="mute"]'] },
  { name: 'Power', steps: ['[data-action="power"]'] },
  { name: 'Player-Chip wechseln', steps: ['.player-chip >> nth=1'] },
  { name: 'Volume-Slider', steps: ['#smc-vol'] },
  { name: 'Browser öffnen/schließen', steps: ['[data-action="browse"]', '[data-action="browse-close"]'] },
  { name: 'Extras öffnen/schließen', steps: ['[data-action="extras"]', '[data-action="extras-close"]'] },
];

const browser = await chromium.launch();

for (const scenario of scenarios) {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  await page.goto(harnessUrl);
  await page.waitForSelector('.player-chip');
  // Card in den sichtbaren Bereich scrollen (Mitte der Seite)
  await page.evaluate(() => {
    const card = document.getElementById('card');
    const y = card.getBoundingClientRect().top + window.scrollY - 200;
    window.scrollTo(0, y);
  });
  await page.waitForTimeout(300);

  const before = await page.evaluate(() => ({
    scrollY: window.scrollY,
    cardHeight: document.getElementById('card').offsetHeight,
    docHeight: document.documentElement.scrollHeight,
  }));

  let failed = null;
  for (const selector of scenario.steps) {
    try {
      await page.click(selector, { timeout: 2500 });
      await page.waitForTimeout(350);
    } catch (e) { failed = selector; break; }
  }

  const after = await page.evaluate(() => ({
    scrollY: window.scrollY,
    cardHeight: document.getElementById('card').offsetHeight,
    docHeight: document.documentElement.scrollHeight,
  }));

  const scrollDelta = after.scrollY - before.scrollY;
  const heightDelta = after.cardHeight - before.cardHeight;
  const flag = Math.abs(scrollDelta) > 2 ? '🔴 SPRUNG' : '🟢 ok';
  console.log(`${flag}  ${scenario.name}: scrollY ${before.scrollY} -> ${after.scrollY} (Δ${scrollDelta}), Card-Höhe Δ${heightDelta}, Doku-Höhe Δ${after.docHeight - before.docHeight}${failed ? ' [Klick fehlgeschlagen: ' + failed + ']' : ''}`);
  await page.close();
}

await browser.close();
