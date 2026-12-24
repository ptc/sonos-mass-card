import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');

const measure = () => page.evaluate(() => ({
  h: document.getElementById('card').offsetHeight,
  scrollY: window.scrollY,
}));

const push = (mutate) => page.evaluate((mutateStr) => {
  const states = window.mockHass.states;
  // eslint-disable-next-line no-new-func
  new Function('states', mutateStr)(states);
  const card = document.getElementById('card');
  card.hass = Object.assign({}, window.mockHass, { states: Object.assign({}, states) });
}, mutate);

await page.evaluate(() => window.scrollTo(0, 1500));
await page.waitForTimeout(200);

console.log('Ausgangszustand (Song mit Album, Dauer 200):', await measure());

await push("delete states['media_player.beam'].attributes.media_album_name; delete states['media_player.beam'].attributes.media_artist;");
await page.waitForTimeout(300);
console.log('Ohne Album/Artist:                          ', await measure());

await push("states['media_player.beam'].attributes.media_duration = 0;");
await page.waitForTimeout(300);
console.log('Radio (Dauer 0, Seekbar weg):               ', await measure());

await push("states['media_player.beam'].state = 'off'; delete states['media_player.beam'].attributes.media_title; delete states['media_player.beam'].attributes.media_duration;");
await page.waitForTimeout(300);
console.log('Power off (keine Media-Attribute):          ', await measure());

// Re-Render-Erkennung: wird der Button beim State-Update wirklich ersetzt?
await push("states['media_player.beam'].state = 'paused'; states['media_player.beam'].attributes.media_title = 'Song'; states['media_player.beam'].attributes.media_duration = 200;");
await page.waitForTimeout(300);
const identity = await page.evaluate(() => {
  const card = document.getElementById('card');
  window.__btn = card.shadowRoot.querySelector('[data-action="play-pause"]');
  return !!window.__btn;
});
await page.click('[data-action="play-pause"]');
await page.waitForTimeout(400);
const replaced = await page.evaluate(() => {
  const card = document.getElementById('card');
  const now = card.shadowRoot.querySelector('[data-action="play-pause"]');
  return { sameNode: now === window.__btn, focus: card.shadowRoot.activeElement ? card.shadowRoot.activeElement.dataset.action : 'none' };
});
console.log('\nButton nach Klick ersetzt (Re-Render)?', identity, replaced);

await browser.close();
