/** Verifiziert das Kompakt-Layout: kein Titel, keine Seekbar, Dropdown, kleine Buttons, Höhe. */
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
await page.waitForTimeout(400);

const heightCompact = await page.evaluate(() => document.getElementById('card').offsetHeight);
console.log(`Höhe normal: ${heightNormal}px, kompakt: ${heightCompact}px (${Math.round(heightCompact / heightNormal * 100)}%)`);

const checks = await page.evaluate(() => {
  const card = document.getElementById('card');
  const root = card.shadowRoot;
  const play = root.querySelector('[data-action="play-pause"]');
  return {
    titleAbsent: !root.querySelector('.header .title'),
    seekAbsent: !root.getElementById('smc-seek'),
    chipsAbsent: !root.querySelector('.player-chip'),
    dropdownPresent: !!root.querySelector('.player-select'),
    dropdownOptions: root.querySelectorAll('.player-select option').length,
    playButtonHeight: play ? play.getBoundingClientRect().height : -1,
    volumePresent: !!root.getElementById('smc-vol'),
  };
});
console.log(checks.titleAbsent ? '🟢 Titel im Kompakt-Modus entfernt' : '🔴 Titel noch vorhanden');
console.log(checks.seekAbsent ? '🟢 Fortschrittsanzeige entfernt' : '🔴 Seekbar noch vorhanden');
console.log(checks.chipsAbsent ? '🟢 Chips-Leiste entfernt' : '🔴 Chips noch vorhanden');
console.log(checks.dropdownPresent && checks.dropdownOptions >= 3
  ? `🟢 Player-Dropdown vorhanden (${checks.dropdownOptions} Optionen)`
  : '🔴 Dropdown fehlt');
console.log(checks.playButtonHeight > 0 && checks.playButtonHeight <= 34
  ? `🟢 Play-Button klein (${checks.playButtonHeight}px)`
  : `🔴 Play-Button zu groß: ${checks.playButtonHeight}px`);
console.log(checks.volumePresent ? '🟢 Volume-Slider vorhanden' : '🔴 Volume-Slider fehlt');

// Dropdown: Player wechseln -> nächste Aktion muss den neuen Player targeten
await page.selectOption('.player-select', 'media_player.roam');
await page.waitForTimeout(400);
await page.click('[data-action="play-pause"]');
await page.waitForTimeout(300);
const lastCall = await page.evaluate(() => window.__serviceCalls[window.__serviceCalls.length - 1]);
console.log(lastCall?.target?.entity_id === 'media_player.roam'
  ? '🟢 Dropdown-Wechsel funktioniert (Aktion targetet media_player.roam)'
  : '🔴 Dropdown-Wechsel FEHLER: ' + JSON.stringify(lastCall));

// Höhe konstant bei Duration-Wechsel (keine Seekbar mehr)
await page.evaluate(() => {
  const states = window.mockHass.states;
  states['media_player.roam'].attributes.media_duration = 0;
  const card = document.getElementById('card');
  card.hass = Object.assign({}, window.mockHass, { states: Object.assign({}, states) });
});
await page.waitForTimeout(400);
const heightAfter = await page.evaluate(() => document.getElementById('card').offsetHeight);
console.log(heightAfter === heightCompact
  ? `🟢 Höhe konstant (${heightCompact}px)`
  : `🔴 Höhen-Sprung: ${heightCompact} -> ${heightAfter}`);

await browser.close();
