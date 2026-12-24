/**
 * Klick-Repro: Klickt systematisch auf alle interaktiven Elemente der Card
 * und prüft nach jedem Klick, ob die Seite navigiert/neu geladen hat.
 * Aufruf: node test/e2e/repro.mjs
 */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const harnessUrl = 'file://' + path.resolve(here, 'harness.html');

const scenarios = [
  { name: 'Kontrolle: Klick außerhalb der Card', steps: ['#outside'] },
  { name: 'Kontrolle: Klick auf Card-Hintergrund', steps: ['sonos-mass-card ha-card'] },
  { name: 'Player-Chip wechseln', steps: ['.player-chip >> nth=1'] },
  { name: 'Play/Pause', steps: ['[data-action="play-pause"]'] },
  { name: 'Next', steps: ['[data-action="next"]'] },
  { name: 'Previous', steps: ['[data-action="previous"]'] },
  { name: 'Shuffle', steps: ['[data-action="shuffle"]'] },
  { name: 'Repeat', steps: ['[data-action="repeat"]'] },
  { name: 'Mute', steps: ['[data-action="mute"]'] },
  { name: 'Power', steps: ['[data-action="power"]'] },
  { name: 'Seek-Slider', steps: ['#smc-seek'] },
  { name: 'Volume-Slider', steps: ['#smc-vol'] },
  { name: 'Browser öffnen', steps: ['[data-action="browse"]', '[data-action="browse-source"][data-source="sonos"]', '.browse-item >> nth=0'] },
  { name: 'Browser: Item abspielen', steps: ['[data-action="browse"]', '[data-action="browse-source"][data-source="sonos"]', '[data-action="browse-play"] >> nth=0'] },
  { name: 'Browser: zurück + schließen', steps: ['[data-action="browse"]', '[data-action="browse-source"][data-source="sonos"]', '[data-action="browse-back"]', '[data-action="browse-close"]'] },
  { name: 'Gruppen-Panel: Player hinzufügen', steps: ['[data-action="group"]', '[data-action="group-toggle"] >> nth=0', '[data-action="group-join"]'] },
  { name: 'Gruppen-Panel: Unjoin', steps: ['[data-action="group"]', '[data-action="group-unjoin"] >> nth=0'] },
  { name: 'Gruppen-Panel: auflösen', steps: ['[data-action="group"]', '[data-action="group-unjoin-all"]'] },
  { name: 'Extras-Panel: Switch togglen', steps: ['[data-action="extras"]', '[data-action="extra-switch"]'] },
  { name: 'Extras-Panel: Slider', steps: ['[data-action="extras"]', '.extra-slider'] },
  { name: 'Extras schließen', steps: ['[data-action="extras"]', '[data-action="extras-close"]'] },
];

const browser = await chromium.launch();
const results = [];

for (const scenario of scenarios) {
  const page = await browser.newPage();
  const loads = [];
  const errors = [];
  page.on('load', () => loads.push(Date.now()));
  page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });

  await page.goto(harnessUrl);
  await page.waitForSelector('.player-chip', { timeout: 5000 });
  await page.evaluate(() => { window.__marker = 'alive'; });
  const loadsAfterInit = loads.length;

  let failedStep = null;
  for (const selector of scenario.steps) {
    try {
      await page.click(selector, { timeout: 2500 });
      await page.waitForTimeout(250);
    } catch (e) {
      failedStep = `${selector}: ${String(e).split('\n')[0].slice(0, 140)}`;
      break;
    }
  }

  const marker = await page.evaluate(() => window.__marker ?? 'GONE').catch(() => 'GONE');
  const reloaded = loads.length > loadsAfterInit || marker !== 'alive';
  const serviceCalls = await page.evaluate(() => window.__serviceCalls?.length ?? -1).catch(() => -1);

  results.push({
    scenario: scenario.name,
    reloaded,
    serviceCalls,
    failedStep,
    errors: errors.slice(0, 3),
  });
  await page.close();
}

await browser.close();

let bad = 0;
for (const r of results) {
  const status = r.reloaded ? '🔴 RELOAD' : r.failedStep ? '🟡 Klick fehlgeschlagen' : '🟢 ok';
  if (r.reloaded) bad++;
  console.log(`${status}  ${r.scenario}`);
  if (r.failedStep) console.log(`    Schritt: ${r.failedStep}`);
  if (r.errors.length) console.log(`    Fehler: ${r.errors.join(' | ')}`);
  console.log(`    Service-Calls: ${r.serviceCalls}`);
}
console.log(`\n${results.length - bad}/${results.length} Szenarien ohne Reload.`);
process.exit(bad > 0 ? 1 : 0);
