import type { Hass, SonosMassCardConfig } from './types';
import { discoverPlayers, loadRegistry, platformBadge, stateColor, type PlayerInfo, type Registry } from './ha';
import { BASE_CSS } from './style';
import { ICONS } from './icons';

const CARD_TAG = 'sonos-mass-card';
const CARD_VERSION = '0.2.0';

class SonosMassCard extends HTMLElement {
  private _hass?: Hass;
  private _config?: SonosMassCardConfig;
  private _root: ShadowRoot;
  private _registry?: Registry;
  private _players: PlayerInfo[] = [];
  private _selectedEntity?: string;
  private _loading = false;

  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
  }

  set hass(hass: Hass) {
    this._hass = hass;
    void this._update();
  }

  setConfig(config: SonosMassCardConfig): void {
    if (!config) throw new Error('Invalid configuration');
    this._config = config;
    this._selectedEntity = undefined;
    void this._update();
  }

  getCardSize(): number {
    return 4;
  }

  private async _update(): Promise<void> {
    if (!this._hass || !this._config || this._loading) return;
    this._loading = true;
    try {
      this._registry = await loadRegistry(this._hass);
      this._players = discoverPlayers(this._hass, this._config, this._registry);
      if (!this._selectedEntity || !this._players.some((p) => p.entity_id === this._selectedEntity)) {
        this._selectedEntity = this._players[0]?.entity_id;
      }
    } finally {
      this._loading = false;
    }
    this._render();
  }

  private get _selected(): PlayerInfo | undefined {
    return this._players.find((p) => p.entity_id === this._selectedEntity);
  }

  private _render(): void {
    if (!this._config || !this._hass) return;
    const title = this._config.title ?? 'Musik';
    const chips = this._players.map((p) => this._renderChip(p)).join('');
    const selected = this._selected;

    this._root.innerHTML = `
      <style>${BASE_CSS}</style>
      <ha-card>
        <div class="header">
          <div class="title">${this._escape(title)}</div>
        </div>
        ${this._players.length > 0
          ? `<div class="players">${chips}</div>`
          : `<div class="empty">Keine Media-Player gefunden.<br><span class="muted">Prüfe die Filter in der Karten-Konfiguration.</span></div>`}
        ${selected ? `
          <div class="muted" style="padding: 4px 2px;">
            Ausgewählt: <b>${this._escape(selected.name)}</b>
            (${this._escape(selected.entity_id)}) · Status: ${this._escape(selected.state)}
            ${selected.model ? ` · ${this._escape(selected.model)}` : ''}
          </div>` : ''}
      </ha-card>
    `;

    this._root.querySelectorAll<HTMLElement>('.player-chip').forEach((el) => {
      el.addEventListener('click', () => {
        this._selectedEntity = el.dataset.entity;
        this._render();
      });
    });
  }

  private _renderChip(p: PlayerInfo): string {
    const selected = p.entity_id === this._selectedEntity;
    const badge = platformBadge(p.platform);
    const badgeClass = p.platform === 'music_assistant' ? 'ma' : p.platform === 'sonos' ? '' : 'other';
    const grouped = p.groupMembers.length > 1;
    return `
      <button class="player-chip ${selected ? 'selected' : ''}" data-entity="${p.entity_id}" title="${this._escape(p.entity_id)}">
        <span class="dot" style="background: ${stateColor(p.state)}"></span>
        <span>${this._escape(p.name)}</span>
        ${grouped ? `<span class="group-icon">${ICONS.group}</span>` : ''}
        ${badge ? `<span class="badge ${badgeClass}">${this._escape(badge)}</span>` : ''}
      </button>`;
  }

  private _escape(value: string): string {
    return value.replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, SonosMassCard);
}

(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: CARD_TAG,
  name: 'Sonos / Music Assistant Card',
  description: 'Lightweight card for Sonos and Music Assistant with source browser, grouping and context-aware speaker options.',
  preview: true,
  documentationURL: 'https://github.com/ptc/hasoncon',
});

console.info(`%c SONOS-MASS-CARD %c v${CARD_VERSION} `, 'color: white; background: #039be5; font-weight: bold;', 'color: #039be5; background: white; font-weight: bold;');
