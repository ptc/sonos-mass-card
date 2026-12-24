/** Verifiziert die stabile Render-Architektur: ha-card bleibt identisch, Sektionen werden gecacht, Scroll bleibt. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');
await page.evaluate(() => document.getElementById('card').scrollIntoView({ block: 'center' }));
await page.waitForTimeout(300);

// Referenzen merken
await page.evaluate(() => {
  const card = document.getElementById('card');
  window.__haCard = card.shadowRoot.querySelector('ha-card');
  window.__header = card.shadowRoot.getElementById('smc-header');
  window.__headerChild = window.__header.firstElementChild;
  window.__scrollY = window.scrollY;
});

// Mehrere Aktionen mit State-Updates auslösen
await page.click('[data-action="play-pause"]');
await page.waitForTimeout(300);
await page.click('[data-action="next"]');
await page.waitForTimeout(300);
await page.click('[data-action="shuffle"]');
await page.waitForTimeout(300);

const result = await page.evaluate(() => {
  const card = document.getElementById('card');
  return {
    haCardSame: card.shadowRoot.querySelector('ha-card') === window.__haCard,
    headerSame: card.shadowRoot.getElementById('smc-header') === window.__header,
    headerChildSame: card.shadowRoot.getElementById('smc-header').firstElementChild === window.__headerChild,
    scrollYBefore: window.__scrollY,
    scrollYAfter: window.scrollY,
  };
});

console.log(result.haCardSame ? '🟢 ha-card Element bleibt über Renders identisch' : '🔴 ha-card wurde neu erzeugt');
console.log(result.headerSame && result.headerChildSame
  ? '🟢 Header-Sektion unverändert (Section-Caching arbeitet)'
  : '🔴 Header wurde unnötig neu gerendert');
console.log(result.scrollYBefore === result.scrollYAfter
  ? `🟢 Page-Scrollposition stabil (${result.scrollYAfter})`
  : `🔴 Scroll gesprungen: ${result.scrollYBefore} -> ${result.scrollYAfter}`);

await browser.close();
