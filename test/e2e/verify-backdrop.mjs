/** Verifiziert die Option backdrop: false (Blur-Hintergrund abschaltbar). */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');
await page.waitForTimeout(300);

const bg = () => page.evaluate(() =>
  document.getElementById('card').shadowRoot.getElementById('smc-backdrop')?.style.backgroundImage ?? '');

const initial = await bg();
console.log(initial.startsWith('url(') ? '🟢 Standard: Blur-Hintergrund aktiv' : '🔴 Standard: ' + initial);

await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', backdrop: false });
});
await page.waitForTimeout(400);
const off = await bg();
console.log(off === 'none' ? '🟢 backdrop: false schaltet den Hintergrund aus' : '🔴 backdrop: false: ' + off);

await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test' });
});
await page.waitForTimeout(400);
const on = await bg();
console.log(on.startsWith('url(') ? '🟢 Wieder einschalten funktioniert' : '🔴 Re-Aktivierung: ' + on);

await browser.close();
