/** Verifiziert die Option player_dropdown: Header-Dropdown statt Chips-Leiste in der großen Ansicht. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');
await page.waitForTimeout(300);

// 1) Standard: Chips-Leiste, kein Header-Dropdown
const initial = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  return {
    chips: root.querySelectorAll('.player-chip').length,
    headerSelect: !!root.querySelector('.header .player-select'),
    headerBadge: !!root.querySelector('.header-badge'),
    height: document.getElementById('card').offsetHeight,
  };
});
console.log(initial.chips >= 3 && !initial.headerSelect && !initial.headerBadge
  ? `🟢 Standard: Chips-Leiste (${initial.chips} Chips), kein Header-Dropdown`
  : '🔴 Standard falsch: ' + JSON.stringify(initial));

// 2) Option aktivieren
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', player_dropdown: true });
});
await page.waitForTimeout(500);

const withDropdown = await page.evaluate(() => {
  const card = document.getElementById('card');
  const root = card.shadowRoot;
  const badge = root.querySelector('.header .filter-badge.current');
  return {
    chips: root.querySelectorAll('.player-chip').length,
    headerSelect: !!root.querySelector('.header .player-select'),
    options: root.querySelectorAll('.header .player-select option').length,
    badgeText: badge?.textContent ?? '',
    badgePlatform: badge?.dataset.platform ?? '',
    height: card.offsetHeight,
  };
});
console.log(withDropdown.chips === 0 ? '🟢 Chips-Leiste ausgeblendet' : `🔴 Chips noch sichtbar: ${withDropdown.chips}`);
console.log(withDropdown.headerSelect && withDropdown.options >= 3
  ? `🟢 Header-Dropdown vorhanden (${withDropdown.options} Optionen)`
  : '🔴 Header-Dropdown fehlt: ' + JSON.stringify(withDropdown));
console.log(withDropdown.badgeText === 'Sonos' && withDropdown.badgePlatform === 'sonos'
  ? `🟢 Badge zeigt Plattform des ausgewählten Players (${withDropdown.badgeText}, als current markiert)`
  : `🔴 Badge falsch: "${withDropdown.badgeText}" (${withDropdown.badgePlatform})`);
console.log(withDropdown.height < initial.height
  ? `🟢 Höhe reduziert: ${initial.height}px -> ${withDropdown.height}px`
  : `🔴 Höhe nicht reduziert: ${initial.height}px -> ${withDropdown.height}px`);

// 3) Player über Dropdown wechseln -> Badge aktualisiert sich, Aktionen targeten neuen Player
await page.selectOption('.header .player-select', 'media_player.mass');
await page.waitForTimeout(400);
const afterSwitch = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  const badge = root.querySelector('.header .filter-badge.current');
  return { badgeText: badge?.textContent ?? '', badgePlatform: badge?.dataset.platform ?? '' };
});
console.log(afterSwitch.badgeText === 'MA' && afterSwitch.badgePlatform === 'music_assistant'
  ? '🟢 Badge wechselt mit dem Player (MA)'
  : '🔴 Badge nach Wechsel falsch: ' + JSON.stringify(afterSwitch));

await page.click('[data-action="play-pause"]');
await page.waitForTimeout(300);
const lastCall = await page.evaluate(() => window.__serviceCalls[window.__serviceCalls.length - 1]);
console.log(lastCall?.target?.entity_id === 'media_player.mass'
  ? '🟢 Dropdown-Wechsel funktioniert (Aktion targetet media_player.mass)'
  : '🔴 Dropdown-Wechsel FEHLER: ' + JSON.stringify(lastCall));

// 4) Zurück zur Standard-Config -> Chips erscheinen wieder
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test' });
});
await page.waitForTimeout(500);
const backToDefault = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  return {
    chips: root.querySelectorAll('.player-chip').length,
    headerSelect: !!root.querySelector('.header .player-select'),
  };
});
console.log(backToDefault.chips >= 3 && !backToDefault.headerSelect
  ? '🟢 Zurück zur Standard-Config: Chips wieder da, kein Dropdown'
  : '🔴 Rückwechsel fehlgeschlagen: ' + JSON.stringify(backToDefault));

await browser.close();
