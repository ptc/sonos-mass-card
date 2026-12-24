import type { Hass, SonosMassCardConfig } from './types';

const CARD_TAG = 'sonos-mass-card';
const CARD_VERSION = '0.1.0';

class SonosMassCard extends HTMLElement {
  private _hass?: Hass;
  private _config?: SonosMassCardConfig;
  private _root: ShadowRoot;

  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
  }

  set hass(hass: Hass) {
    this._hass = hass;
    this._render();
  }

  setConfig(config: SonosMassCardConfig): void {
    if (!config) throw new Error('Invalid configuration');
    this._config = config;
    this._render();
  }

  getCardSize(): number {
    return 4;
  }

  private _render(): void {
    if (!this._config || !this._hass) return;
    this._root.innerHTML = `
      <style>
        :host { display: block; }
        ha-card { padding: 16px; }
      </style>
      <ha-card>
        <div class="title">${this._config.title ?? 'Sonos / Music Assistant'}</div>
        <div>sonos-mass-card v${CARD_VERSION} – setup ok</div>
      </ha-card>
    `;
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
