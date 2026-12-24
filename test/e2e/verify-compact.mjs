/** Misst die Card-Höhe im Normal- vs. Kompakt-Modus und prüft die Funktion im Kompakt-Modus. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');
await page.waitForTimeout(300);

const heightNormal = await page.evaluate(() => document.getElementById('card').offsetHeight);

// Auf Kompakt umschalten
await page.evaluate(() => {
  const card = document.getElementById('card');
  card.setConfig({ type: 'custom:sonos-mass-card', title: 'Test', compact: true });
});
await page.waitForTimeout(400);
const heightCompact = await page.evaluate(() => document.getElementById('card').offsetHeight);

const ratio = heightCompact / heightNormal;
console.log(`Höhe normal: ${heightNormal}px, kompakt: ${heightCompact}px (${Math.round(ratio * 100)}%)`);
console.log(ratio <= 0.6 ? '🟢 Kompakt-Modus erreicht Zielhöhe (<= 60%)' : '🟡 Noch zu hoch – CSS nachjustieren');

// Funktion im Kompakt-Modus: Play/Pause und Volume müssen weiterhin gehen
await page.click('[data-action="play-pause"]');
await page.waitForTimeout(300);
const calls = await page.evaluate(() => window.__serviceCalls.map((c) => c.service));
console.log(calls.includes('media_pause') || calls.includes('media_play')
  ? '🟢 Play/Pause funktioniert im Kompakt-Modus'
  : '🔴 Play/Pause im Kompakt-Modus FEHLER: ' + JSON.stringify(calls));

const hasVolume = await page.evaluate(() => !!document.getElementById('card').shadowRoot.getElementById('smc-vol'));
const hasSeek = await page.evaluate(() => !!document.getElementById('card').shadowRoot.getElementById('smc-seek'));
console.log(hasVolume && hasSeek ? '🟢 Volume- und Seek-Slider vorhanden' : `🔴 Slider fehlen (vol=${hasVolume}, seek=${hasSeek})`);

// Höhe muss auch im Kompakt-Modus bei Radio konstant bleiben
await page.evaluate(() => {
  const states = window.mockHass.states;
  states['media_player.beam'].attributes.media_duration = 0;
  const card = document.getElementById('card');
  card.hass = Object.assign({}, window.mockHass, { states: Object.assign({}, states) });
});
await page.waitForTimeout(400);
const heightCompactRadio = await page.evaluate(() => document.getElementById('card').offsetHeight);
console.log(heightCompactRadio === heightCompact
  ? `🟢 Höhe im Kompakt-Modus konstant (${heightCompact}px)`
  : `🔴 Höhen-Sprung im Kompakt-Modus: ${heightCompact} -> ${heightCompactRadio}`);

await browser.close();
