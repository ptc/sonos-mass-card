/** Verifiziert den Plattform-Filter: Klick auf Sonos/MA-Badges filtert die Player-Auswahl. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');
await page.waitForTimeout(300);

const state = () => page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  const badges = [...root.querySelectorAll('.filter-badge')].map((b) => ({
    platform: b.dataset.platform, active: b.classList.contains('active'), text: b.textContent,
  }));
  return {
    badges,
    chips: [...root.querySelectorAll('.player-chip')].map((c) => c.dataset.entity),
    selected: root.querySelector('.player-chip.selected')?.dataset.entity ?? null,
    current: root.querySelector('.filter-badge.current')?.dataset.platform ?? null,
    scrollY: window.scrollY,
  };
});

// 1) Standard: beide Filter-Badges da, nichts aktiv, alle 4 Player
let s = await state();
console.log(s.badges.length === 2 && s.badges.every((b) => !b.active) && s.chips.length === 4 && s.current === 'sonos'
  ? `🟢 Standard: 2 Filter-Badges (${s.badges.map((b) => b.text).join('/')}), alle 4 Player, aktuelle Plattform markiert (Sonos)`
  : '🔴 Initial: ' + JSON.stringify(s));

// 2) Klick auf MA -> nur MA-Player (erst in den View scrollen, dann Klick – wie ein Nutzer)
const maBadge = page.locator('.filter-badge[data-platform="music_assistant"]');
await maBadge.scrollIntoViewIfNeeded();
await page.waitForTimeout(200);
const beforeY = await page.evaluate(() => window.scrollY);
await maBadge.click();
await page.waitForTimeout(400);
s = await state();
console.log(s.chips.length === 1 && s.chips[0] === 'media_player.mass' && s.badges.find((b) => b.platform === 'music_assistant')?.active
  ? '🟢 MA-Filter: nur media_player.mass sichtbar, Badge aktiv'
  : '🔴 MA-Filter: ' + JSON.stringify(s));
console.log(s.scrollY === beforeY ? '🟢 Kein Seiten-Sprung beim Filtern' : `🔴 scrollY gesprungen: ${beforeY} -> ${s.scrollY}`);

// 3) Wechsel direkt auf Sonos -> nur Sonos-Player
await page.click('.filter-badge[data-platform="sonos"]');
await page.waitForTimeout(400);
s = await state();
console.log(s.chips.length === 3 && s.chips.every((c) => c !== 'media_player.mass') && s.badges.find((b) => b.platform === 'sonos')?.active
  ? `🟢 Sonos-Filter: ${s.chips.length} Sonos-Player, MA Badge inaktiv`
  : '🔴 Sonos-Filter: ' + JSON.stringify(s));

// 4) Erneuter Klick auf Sonos -> Filter aus, alle wieder da
await page.click('.filter-badge[data-platform="sonos"]');
await page.waitForTimeout(400);
s = await state();
console.log(s.chips.length === 4 && s.badges.every((b) => !b.active)
  ? '🟢 Filter wieder aufgehoben: alle 4 Player'
  : '🔴 Filter-Aufhebung: ' + JSON.stringify(s));

// 5) Auswahl folgt dem Filter: MA-Player gewählt, dann Sonos-Filter -> wechselt zu Sonos-Player
await page.click('.player-chip[data-entity="media_player.mass"]');
await page.waitForTimeout(300);
await page.click('.filter-badge[data-platform="sonos"]');
await page.waitForTimeout(400);
s = await state();
console.log(s.selected && s.selected !== 'media_player.mass' && s.chips.includes(s.selected)
  ? `🟢 Auswahl folgt dem Filter (jetzt: ${s.selected})`
  : '🔴 Auswahl folgt nicht: ' + JSON.stringify(s));

// 6) Dropdown-Modus: Filter-Badges im Header, Optionen gefiltert
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', player_dropdown: true });
});
await page.waitForTimeout(400);
await page.click('.header .filter-badge[data-platform="music_assistant"]');
await page.waitForTimeout(400);
const dd = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  return {
    headerBadges: root.querySelectorAll('.header .filter-badge').length,
    options: [...root.querySelectorAll('.header .player-select option')].map((o) => o.value),
    chips: root.querySelectorAll('.player-chip').length,
  };
});
console.log(dd.headerBadges === 2 && dd.options.length === 1 && dd.options[0] === 'media_player.mass' && dd.chips === 0
  ? '🟢 Dropdown-Modus: Header-Filter wirkt auf die Optionen (nur MA)'
  : '🔴 Dropdown-Modus: ' + JSON.stringify(dd));

// 7) Nur eine Plattform konfiguriert -> kein Filter nötig, keine Badges
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', platforms: ['sonos'] });
});
await page.waitForTimeout(400);
const single = await page.evaluate(() => {
  const root = document.getElementById('card').shadowRoot;
  return { badges: root.querySelectorAll('.filter-badge').length, chips: root.querySelectorAll('.player-chip').length };
});
console.log(single.badges === 0 && single.chips === 3
  ? '🟢 Nur Sonos konfiguriert: kein Filter-Badge, 3 Player'
  : '🔴 Einzelplattform: ' + JSON.stringify(single));

await browser.close();
