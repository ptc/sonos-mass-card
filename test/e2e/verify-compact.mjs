/** Verifiziert das Kompakt-Layout: Cover randlos über volle Höhe, alle Controls rechts davon. */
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

await page.evaluate(() => {
  const card = document.getElementById('card');
  card.setConfig({ type: 'custom:sonos-mass-card', title: 'Test', compact: true });
});
await page.waitForTimeout(500);

const heightCompact = await page.evaluate(() => document.getElementById('card').offsetHeight);
console.log(`Höhe normal: ${heightNormal}px, kompakt: ${heightCompact}px (${Math.round(heightCompact / heightNormal * 100)}%)`);

const checks = await page.evaluate(() => {
  const card = document.getElementById('card');
  const root = card.shadowRoot;
  const cardRect = card.getBoundingClientRect();
  const img = root.querySelector('.compact-cover-img');
  const imgRect = img?.getBoundingClientRect();
  const play = root.querySelector('[data-action="play-pause"]');
  const playRect = play?.getBoundingClientRect();
  return {
    titleAbsent: !root.querySelector('.header .title'),
    seekAbsent: !root.getElementById('smc-seek'),
    chipsAbsent: !root.querySelector('.player-chip'),
    dropdownPresent: !!root.querySelector('.player-select'),
    dropdownOptions: root.querySelectorAll('.player-select option').length,
    playButtonHeight: playRect ? playRect.height : -1,
    volumePresent: !!root.getElementById('smc-vol'),
    cover: imgRect ? {
      cardLeft: cardRect.left, cardTop: cardRect.top, cardHeight: cardRect.height,
      imgLeft: imgRect.left, imgTop: imgRect.top, imgHeight: imgRect.height, imgWidth: imgRect.width, imgRight: imgRect.right,
      playLeft: playRect ? playRect.left : -1,
    } : null,
  };
});

console.log(checks.titleAbsent ? '🟢 Titel entfernt' : '🔴 Titel noch vorhanden');
console.log(checks.seekAbsent ? '🟢 Fortschrittsanzeige entfernt' : '🔴 Seekbar noch vorhanden');
console.log(checks.chipsAbsent ? '🟢 Chips-Leiste entfernt' : '🔴 Chips noch vorhanden');
console.log(checks.dropdownPresent && checks.dropdownOptions >= 3 ? `🟢 Player-Dropdown vorhanden (${checks.dropdownOptions} Optionen)` : '🔴 Dropdown fehlt');
console.log(checks.playButtonHeight > 0 && checks.playButtonHeight <= 34 ? `🟢 Play-Button klein (${checks.playButtonHeight}px)` : `🔴 Play-Button zu groß: ${checks.playButtonHeight}px`);
console.log(checks.volumePresent ? '🟢 Volume-Slider vorhanden' : '🔴 Volume-Slider fehlt');

const c = checks.cover;
if (c) {
  console.log(Math.abs(c.imgLeft - c.cardLeft) <= 1 && Math.abs(c.imgTop - c.cardTop) <= 1
    ? `🟢 Cover startet direkt am Rand (left Δ${(c.imgLeft - c.cardLeft).toFixed(1)}, top Δ${(c.imgTop - c.cardTop).toFixed(1)})`
    : `🔴 Cover nicht randlos: left Δ${(c.imgLeft - c.cardLeft).toFixed(1)}, top Δ${(c.imgTop - c.cardTop).toFixed(1)}`);
  console.log(Math.abs(c.imgHeight - c.cardHeight) <= 2
    ? `🟢 Cover über die volle Höhe (${c.imgHeight.toFixed(0)}px von ${c.cardHeight.toFixed(0)}px)`
    : `🔴 Cover nicht volle Höhe: ${c.imgHeight.toFixed(0)} von ${c.cardHeight.toFixed(0)}`);
  console.log(c.imgWidth >= 90 ? `🟢 Cover nimmt mehr Platz ein (${c.imgWidth.toFixed(0)}px breit)` : `🔴 Cover zu klein: ${c.imgWidth.toFixed(0)}px`);
  console.log(c.playLeft >= c.imgRight - 1
    ? '🟢 Controls starten rechts vom Cover'
    : `🔴 Controls nicht rechts vom Cover (playLeft=${c.playLeft.toFixed(0)}, imgRight=${c.imgRight.toFixed(0)})`);
} else {
  console.log('🔴 Kein Cover-Bild gefunden');
}

// Dropdown: Player wechseln -> nächste Aktion muss den neuen Player targeten
await page.selectOption('.player-select', 'media_player.roam');
await page.waitForTimeout(400);
await page.click('[data-action="play-pause"]');
await page.waitForTimeout(300);
const lastCall = await page.evaluate(() => window.__serviceCalls[window.__serviceCalls.length - 1]);
console.log(lastCall?.target?.entity_id === 'media_player.roam'
  ? '🟢 Dropdown-Wechsel funktioniert (Aktion targetet media_player.roam)'
  : '🔴 Dropdown-Wechsel FEHLER: ' + JSON.stringify(lastCall));

// Höhe konstant bei Duration-Wechsel
await page.evaluate(() => {
  const states = window.mockHass.states;
  states['media_player.roam'].attributes.media_duration = 0;
  const card = document.getElementById('card');
  card.hass = Object.assign({}, window.mockHass, { states: Object.assign({}, states) });
});
await page.waitForTimeout(400);
const heightAfter = await page.evaluate(() => document.getElementById('card').offsetHeight);
console.log(heightAfter === heightCompact ? `🟢 Höhe konstant (${heightCompact}px)` : `🔴 Höhen-Sprung: ${heightCompact} -> ${heightAfter}`);

await browser.close();
