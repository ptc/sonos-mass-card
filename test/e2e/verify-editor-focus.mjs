/** Verifiziert den Editor: Fokus bleibt beim Tippen erhalten, Config-Basis (names) bleibt erhalten. */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
await page.goto('file://' + path.resolve(here, 'harness.html'));
await page.waitForSelector('.player-chip');

// Editor wie in HA erzeugen; Lovelace-Verhalten simulieren: nach config-changed folgt setConfig
await page.evaluate(async () => {
  const card = document.getElementById('card');
  const editor = await card.constructor.getConfigElement();
  editor.id = 'editor';
  document.body.appendChild(editor);
  window.__lastConfig = null;
  editor.addEventListener('config-changed', (e) => {
    window.__lastConfig = e.detail.config;
    editor.setConfig(e.detail.config); // so verhält sich Lovelace
  });
  editor.setConfig({ type: 'custom:sonos-mass-card', title: 'Musik', names: { 'media_player.beam': 'Küche' } });
});
await page.waitForTimeout(300);

const before = await page.evaluate(() => {
  const root = document.getElementById('editor').shadowRoot;
  window.__titleInput = root.querySelector('input[data-field="title"]');
  return { value: window.__titleInput.value };
});
console.log(before.value === 'Musik' ? '🟢 Editor initial befüllt' : '🔴 Init: ' + JSON.stringify(before));

// Tippen wie ein Nutzer: Feld fokussieren, alles markieren, neuen Titel tippen
await page.click('#editor input[data-field="title"]');
await page.evaluate(() => {
  const input = document.getElementById('editor').shadowRoot.querySelector('input[data-field="title"]');
  input.setSelectionRange(0, input.value.length);
});
await page.keyboard.type('Wohnzimmer', { delay: 20 });
await page.waitForTimeout(300);

const after = await page.evaluate(() => {
  const editor = document.getElementById('editor');
  const root = editor.shadowRoot;
  const input = root.querySelector('input[data-field="title"]');
  return {
    value: input.value,
    focused: root.activeElement === input,
    sameNode: window.__titleInput === input,
    lastConfig: window.__lastConfig,
  };
});
console.log(after.value === 'Wohnzimmer' ? `🟢 Ganzer Titel tippbar ("${after.value}")` : `🔴 Nur teilweise übernommen: "${after.value}"`);
console.log(after.focused ? '🟢 Fokus bleibt im Feld' : '🔴 Fokus verloren');
console.log(after.sameNode ? '🟢 DOM wird beim Tippen nicht neu aufgebaut' : '🔴 Input-Element wurde ersetzt');
console.log(after.lastConfig?.title === 'Wohnzimmer' && after.lastConfig?.names?.['media_player.beam'] === 'Küche'
  ? '🟢 Config enthält neuen Titel und behält names: bei'
  : '🔴 Config falsch: ' + JSON.stringify(after.lastConfig));

// Externe Änderung (z. B. YAML) muss weiterhin übernommen werden
await page.evaluate(() => {
  document.getElementById('editor').setConfig({ type: 'custom:sonos-mass-card', title: 'Extern' });
});
await page.waitForTimeout(200);
const external = await page.evaluate(() => document.getElementById('editor').shadowRoot.querySelector('input[data-field="title"]').value);
console.log(external === 'Extern' ? '🟢 Externe Config-Änderungen werden übernommen' : `🔴 Externe Änderung ignoriert: "${external}"`);

await browser.close();
