import type { SonosMassCardConfig } from './types.ts';
import { buildConfig, configKey, fieldsFromConfig, type EditorFields } from './editor-config.ts';

const EDITOR_TAG = 'sonos-mass-card-editor';

const EDITOR_CSS = `
  :host { display: block; }
  .row { display: flex; flex-direction: column; gap: 4px; margin: 12px 0; }
  .row > label { font-size: 13px; font-weight: 500; color: var(--primary-text-color); }
  .hint { font-size: 12px; color: var(--secondary-text-color); }
  input[type="text"] {
    font: inherit; font-size: 14px; padding: 8px 10px;
    color: var(--primary-text-color);
    background: var(--secondary-background-color);
    border: 1px solid var(--divider-color, rgba(127,127,127,0.3));
    border-radius: 8px; outline: none;
  }
  input[type="text"]:focus { border-color: var(--primary-color); }
  .radio-row { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--primary-text-color); margin: 4px 0; }
  .radio-row input { accent-color: var(--primary-color); }
  .check-row { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--primary-text-color); }
  .check-row input { accent-color: var(--primary-color); width: 16px; height: 16px; }
`;

class SonosMassCardEditor extends HTMLElement {
  private _config?: SonosMassCardConfig;
  private _root: ShadowRoot;

  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
  }

  setConfig(config: SonosMassCardConfig): void {
    // HA ruft setConfig nach jedem config-changed erneut auf. Eigene Änderungen
    // dürfen das DOM nicht neu aufbauen – sonst verliert das aktive Feld nach
    // jedem Tastendruck den Fokus.
    const unchanged = this._config !== undefined && configKey(config) === configKey(this._config);
    this._config = config;
    if (!unchanged) this._render();
  }

  private get _fields(): EditorFields {
    return fieldsFromConfig(this._config ?? { type: 'custom:sonos-mass-card' });
  }

  private _render(): void {
    const f = this._fields;
    this._root.innerHTML = `
      <style>${EDITOR_CSS}</style>
      <div class="row">
        <label for="title">Titel</label>
        <input id="title" type="text" data-field="title" value="${this._escape(f.title)}" placeholder="Musik" />
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="showTitle" ${f.showTitle ? 'checked' : ''}/> Titel anzeigen</label>
        <span class="hint">Nur große Ansicht: Titel im Kopfbereich ein- oder ausblenden.</span>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="backdrop" ${f.backdrop ? 'checked' : ''}/> Blur-Hintergrund anzeigen</label>
        <span class="hint">Weicher, unscharfer Hintergrund aus dem aktuellen Cover.</span>
      </div>
      <div class="row">
        <label>Plattformen</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="default" ${f.platformMode === 'default' ? 'checked' : ''}/> Nur Sonos &amp; Music Assistant (Standard)</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="all" ${f.platformMode === 'all' ? 'checked' : ''}/> Alle Medienplayer</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="custom" ${f.platformMode === 'custom' ? 'checked' : ''}/> Eigene Liste:</label>
        <input type="text" data-field="platformsText" value="${this._escape(f.platformsText)}" placeholder="sonos, music_assistant, ..." />
        <span class="hint">Plattform = Integrationsname aus der Entity-Registry, z. B. sonos oder music_assistant.</span>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="hideUnavailable" ${f.hideUnavailable ? 'checked' : ''}/> Nicht verfügbare Player ausblenden</label>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="compact" ${f.compact ? 'checked' : ''}/> Kompakt-Modus (ca. halbe Höhe)</label>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="browseFolders" ${f.browseFolders ? 'checked' : ''}/> Ordner im Quellen-Browser anzeigen (Music Assistant)</label>
        <span class="hint">Standard: Bei Music Assistant wird nur die Bibliothek gezeigt (Interpreten, Alben, Playlists, Radio …), keine Ordner.</span>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="playerDropdown" ${f.playerDropdown ? 'checked' : ''}/> Player-Auswahl als Dropdown (statt Chips-Leiste)</label>
        <span class="hint">Nur große Ansicht: Standard ist die Chips-Leiste unter dem Titel. Das Dropdown spart Platz.</span>
      </div>
      <div class="row">
        <label for="entities">Entities (optional, kommagetrennt)</label>
        <input id="entities" type="text" data-field="entitiesText" value="${this._escape(f.entitiesText)}" placeholder="media_player.beam, media_player.roam" />
        <span class="hint">Leer = automatische Erkennung aller Media-Player.</span>
      </div>
      <div class="row">
        <label for="exclude">Ausschließen (optional, kommagetrennt)</label>
        <input id="exclude" type="text" data-field="excludeText" value="${this._escape(f.excludeText)}" placeholder="media_player.tv" />
      </div>
    `;

    this._root.querySelectorAll<HTMLInputElement>('[data-field]').forEach((el) => {
      el.addEventListener('input', () => this._changed());
      el.addEventListener('change', () => this._changed());
    });
    this._root.querySelectorAll<HTMLInputElement>('input[name="platformMode"]').forEach((el) => {
      el.addEventListener('change', () => this._changed());
    });
  }

  private _changed(): void {
    const value = (field: string): string =>
      (this._root.querySelector<HTMLInputElement>(`[data-field="${field}"]`)?.value ?? '');
    const checked = (field: string): boolean =>
      (this._root.querySelector<HTMLInputElement>(`[data-field="${field}"]`)?.checked ?? false);
    const platformMode = (this._root.querySelector<HTMLInputElement>('input[name="platformMode"]:checked')?.value
      ?? 'default') as EditorFields['platformMode'];

    const config = buildConfig({
      title: value('title'),
      showTitle: checked('showTitle'),
      backdrop: checked('backdrop'),
      platformMode,
      platformsText: value('platformsText'),
      hideUnavailable: checked('hideUnavailable'),
      entitiesText: value('entitiesText'),
      excludeText: value('excludeText'),
      compact: checked('compact'),
      browseFolders: checked('browseFolders'),
      playerDropdown: checked('playerDropdown'),
    }, this._config);
    this._config = config;
    this.dispatchEvent(new CustomEvent('config-changed', {
      detail: { config },
      bubbles: true,
      composed: true,
    }));
  }

  private _escape(value: string): string {
    return value.replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
  }
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, SonosMassCardEditor);
}
