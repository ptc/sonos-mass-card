/** Verifiziert: Scroll-Buttons der Player-Leiste + Namens-Bereinigung + Fokus. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 480, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');
await page.evaluate(() => document.getElementById('card').scrollIntoView({ block: 'center' }));
await page.waitForTimeout(300);

// 1) Namens-Bereinigung
const chips = await page.evaluate(() => {
  const card = document.getElementById('card');
  return [...card.shadowRoot.querySelectorAll('.player-chip')].map((c) => ({
    label: c.querySelector('span:nth-child(2)')?.textContent,
    title: c.getAttribute('title'),
  }));
});
const messy = chips.find((c) => c.title?.includes('Schlafzimmer Sonos Lampe Schlafzimmer'));
console.log(messy && messy.label === 'Sonos Lampe'
  ? '🟢 Namens-Bereinigung ok ("Sonos Lampe", Original im Tooltip)'
  : '🔴 Namens-Bereinigung FEHLER: ' + JSON.stringify(messy));

// 2) Scroll-Buttons sichtbat bei Overflow
const navVisible = await page.evaluate(() => {
  const card = document.getElementById('card');
  return [...card.shadowRoot.querySelectorAll('.players-nav')].map((b) => !b.hidden);
});
console.log(navVisible.every(Boolean) ? '🟢 Scroll-Buttons sichtbar (Overflow vorhanden)' : '🔴 Scroll-Buttons nicht sichtbar: ' + JSON.stringify(navVisible));

// 3) Klick auf „weiter“ scrollt die Leiste
const before = await page.evaluate(() => document.getElementById('card').shadowRoot.querySelector('.players').scrollLeft);
await page.click('[data-action="players-scroll"][data-dir="1"]');
await page.waitForTimeout(600); // smooth scroll
const after = await page.evaluate(() => document.getElementById('card').shadowRoot.querySelector('.players').scrollLeft);
console.log(after > before ? `🟢 Scroll-Button funktioniert (scrollLeft ${before} -> ${after})` : `🔴 Scroll-Button FEHLER (${before} -> ${after})`);

// 4) Fokus bleibt nach Re-Render erhalten
await page.click('[data-action="play-pause"]');
await page.waitForTimeout(400);
const focus = await page.evaluate(() => {
  const card = document.getElementById('card');
  return card.shadowRoot.activeElement?.dataset?.action ?? 'none';
});
console.log(focus === 'play-pause' ? '🟢 Fokus bleibt nach Re-Render erhalten' : '🔴 Fokus verloren: ' + focus);

// 5) Card-Höhe bleibt bei Radio (Dauer 0) konstant
const h1 = await page.evaluate(() => document.getElementById('card').offsetHeight);
await page.evaluate(() => {
  const states = window.mockHass.states;
  states['media_player.beam'].attributes.media_duration = 0;
  const card = document.getElementById('card');
  card.hass = Object.assign({}, window.mockHass, { states: Object.assign({}, states) });
});
await page.waitForTimeout(400);
const h2 = await page.evaluate(() => document.getElementById('card').offsetHeight);
console.log(h1 === h2 ? `🟢 Card-Höhe konstant (${h1}px auch ohne Duration)` : `🔴 Höhen-Sprung: ${h1} -> ${h2}`);

await browser.close();
