/** Verifiziert show_title: Titel im Header abschaltbar, Actions bleiben rechtsbuendig. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');
await page.waitForTimeout(300);

const withTitle = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  const title = root.querySelector('.header .title');
  const actions = root.querySelector('.header .actions');
  return {
    titleText: title?.textContent ?? '',
    actionsRight: actions ? actions.getBoundingClientRect().right : -1,
  };
});
console.log(withTitle.titleText === 'Test' ? `🟢 Standard: Titel sichtbar ("${withTitle.titleText}")` : '🔴 Titel fehlt: ' + JSON.stringify(withTitle));

await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', show_title: false });
});
await page.waitForTimeout(400);

const withoutTitle = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  const actions = root.querySelector('.header .actions');
  return {
    titleAbsent: !root.querySelector('.header .title'),
    actionsPresent: !!actions,
    actionsRight: actions ? actions.getBoundingClientRect().right : -1,
    chips: root.querySelectorAll('.player-chip').length,
  };
});
console.log(withoutTitle.titleAbsent ? '🟢 show_title: false blendet den Titel aus' : '🔴 Titel noch sichtbar');
console.log(withoutTitle.actionsPresent && Math.abs(withoutTitle.actionsRight - withTitle.actionsRight) <= 1
  ? '🟢 Actions bleiben rechtsbuendig (Position unveraendert)'
  : `🔴 Actions verrutscht: ${withTitle.actionsRight} -> ${withoutTitle.actionsRight}`);
console.log(withoutTitle.chips >= 3 ? '🟢 Chips-Leiste weiterhin da' : '🔴 Chips fehlen');

// Kombination mit player_dropdown
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', show_title: false, player_dropdown: true });
});
await page.waitForTimeout(400);
const combo = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  return {
    titleAbsent: !root.querySelector('.header .title'),
    dropdown: !!root.querySelector('.header .player-select'),
    chips: root.querySelectorAll('.player-chip').length,
  };
});
console.log(combo.titleAbsent && combo.dropdown && combo.chips === 0
  ? '🟢 Kombination show_title + player_dropdown funktioniert'
  : '🔴 Kombination falsch: ' + JSON.stringify(combo));

// Titel wieder einschalten + aendern rendert sofort (Render-Key)
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Neu', show_title: true });
});
await page.waitForTimeout(400);
const reenabled = await page.evaluate(() => document.getElementById('card').shadowRoot.querySelector('.header .title')?.textContent ?? '');
console.log(reenabled === 'Neu' ? '🟢 Titel wieder da und Aenderungen rendern sofort' : `🔴 Titel nach Re-Aktivierung: "${reenabled}"`);

await browser.close();
