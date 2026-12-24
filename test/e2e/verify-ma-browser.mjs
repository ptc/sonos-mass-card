/** Verifiziert den Quellen-Umschalter (Sonos / Music Assistant) mit Player-Badges. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');

const titles = () => page.evaluate(() => {
  const card = document.getElementById('card');
  return [...card.shadowRoot.querySelectorAll('.browse-item-title')].map((e) => e.textContent);
});

// 1) Browser öffnen -> Umschalter mit zwei Quellen
await page.click('[data-action="browse"]');
await page.waitForSelector('.source-row');
const sources = await page.evaluate(() => {
  const card = document.getElementById('card');
  return [...card.shadowRoot.querySelectorAll('.source-row')].map((r) => ({
    source: r.dataset.source,
    badge: r.querySelector('.source-badge')?.textContent,
    badgeClass: r.querySelector('.source-badge')?.className,
    title: r.querySelector('.browse-item-title')?.textContent,
  }));
});
console.log('Umschalter:', JSON.stringify(sources));
console.log(sources.length === 2 && sources[0].source === 'sonos' && sources[1].source === 'music_assistant'
  ? '🟢 Genau zwei Quellen: Sonos + Music Assistant' : '🔴 Falsche Quellen');
console.log(sources[0].badge === 'Sonos' && sources[1].badge === 'MA' && sources[1].badgeClass.includes('ma')
  ? '🟢 Badges wie bei den Player-Chips (Sonos blau, MA lila)'
  : '🔴 Badges falsch');

// 2) Music Assistant betreten -> Bibliothek statt Ordner
await page.click('[data-action="browse-source"][data-source="music_assistant"]');
await page.waitForTimeout(500);
const maTitles = await titles();
console.log('MA-Wurzel:', JSON.stringify(maTitles));
const expected = ['Interpreten', 'Alben', 'Titel', 'Playlists', 'Radiosender', 'Podcasts', 'Hörbücher'];
console.log(expected.every((t) => maTitles.includes(t)) && maTitles.length === 7
  ? '🟢 MA zeigt genau die 7 Bibliotheks-Kategorien'
  : '🔴 MA-Wurzel falsch');
console.log(!maTitles.includes('Bluetooth') && !maTitles.includes('Media folders') && !maTitles.includes('Music files')
  ? '🟢 Kein Bluetooth, keine Ordner' : '🔴 Lärm noch sichtbar');

// Player wurde auf MA umgeschaltet?
const selected = await page.evaluate(() => {
  const card = document.getElementById('card');
  return card.shadowRoot.querySelector('.player-chip.selected')?.dataset.entity;
});
console.log(selected === 'media_player.mass' ? '🟢 Player auf MA umgeschaltet' : `🟡 Aktiver Player: ${selected}`);

// Album Art: MA-Player nutzt entity_picture_local (same-origin Proxy) statt externer URL
const artSrc = await page.evaluate(() => {
  const card = document.getElementById('card');
  return card.shadowRoot.querySelector('img.artwork')?.getAttribute('src');
});
console.log(artSrc === '/api/media_player_proxy/media_player.mass?token=token123&cache=cache456'
  ? '🟢 Album Art nutzt entity_picture_local (funktioniert auch bei HTTPS)'
  : `🔴 Album Art falsch: ${artSrc}`);

// 3) Interpreten öffnen
await page.click('.browse-item:has-text("Interpreten")');
await page.waitForTimeout(500);
const wsCalls = await page.evaluate(() => window.__wsCalls.filter((m) => m.type === 'media_player/browse_media'));
console.log(wsCalls[wsCalls.length - 1]?.media_content_id === 'artists'
  ? '🟢 Navigation sendet media_content_id "artists"' : '🔴 Falscher Browse-Call');
console.log((await titles()).includes('M83') ? '🟢 Interpreten-Liste wird angezeigt' : '🔴 Liste fehlt');

// 4) Breadcrumb "Quellen" -> zurück zum Umschalter
await page.click('[data-action="browse-sources"]');
await page.waitForTimeout(300);
console.log((await page.locator('.source-row').count()) === 2 ? '🟢 Breadcrumb zurück zum Umschalter' : '🔴 Umschalter nicht erreicht');

// 5) Sonos betreten -> Sonos-Wurzel unverändert
await page.click('[data-action="browse-source"][data-source="sonos"]');
await page.waitForTimeout(500);
const sonosTitles = await titles();
console.log(sonosTitles.includes('Favoriten') && sonosTitles.includes('Song A')
  ? '🟢 Sonos-Wurzel wie bisher (Favoriten, Songs)' : '🔴 Sonos-Wurzel falsch: ' + JSON.stringify(sonosTitles));

// 6) Zurück-Button von der Quellen-Wurzel zum Umschalter
await page.click('[data-action="browse-back"]');
await page.waitForTimeout(300);
console.log((await page.locator('.source-row').count()) === 2 ? '🟢 Zurück-Button führt zum Umschalter' : '🔴 Zurück-Button falsch');

// 7) Opt-out browse_folders=true
await page.click('[data-action="browse-close"]');
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', browse_folders: true });
});
await page.waitForTimeout(400);
await page.click('[data-action="browse"]');
await page.waitForSelector('.source-row');
await page.click('[data-action="browse-source"][data-source="music_assistant"]');
await page.waitForTimeout(500);
const rawTitles = await titles();
console.log(rawTitles.includes('Media folders') && rawTitles.includes('Music files') && rawTitles.includes('Bluetooth')
  ? '🟢 browse_folders=true zeigt die rohe MA-Wurzel'
  : '🔴 Opt-out funktioniert nicht: ' + JSON.stringify(rawTitles));

// 8) Nur ein Ökosystem -> kein Umschalter, direkter Einstieg
await page.click('[data-action="browse-close"]');
await page.evaluate(() => {
  document.getElementById('card').setConfig({ type: 'custom:sonos-mass-card', title: 'Test', platforms: ['sonos'] });
});
await page.waitForTimeout(400);
await page.click('[data-action="browse"]');
await page.waitForTimeout(500);
const singleSources = await page.locator('.source-row').count();
const singleTitles = await titles();
console.log(singleSources === 0 && singleTitles.includes('Favoriten')
  ? '🟢 Nur eine Quelle -> direkter Einstieg ohne Umschalter'
  : `🔴 Einzelquellen-Fall falsch (Rows=${singleSources}, Titel=${JSON.stringify(singleTitles)})`);

await browser.close();
