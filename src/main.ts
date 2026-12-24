import type { Hass, HassEntity, SonosMassCardConfig } from './types';
import { discoverPlayers, loadRegistry, type PlayerInfo, type Registry } from './ha';
import { BASE_CSS } from './style';
import { currentPosition, formatTime, nextRepeatMode } from './media';
import { escapeHtml, renderHeader, renderNowPlaying, renderPlayers } from './views';

const CARD_TAG = 'sonos-mass-card';
const CARD_VERSION = '0.3.0';

class SonosMassCard extends HTMLElement {
  private _hass?: Hass;
  private _config?: SonosMassCardConfig;
  private _root: ShadowRoot;
  private _registry?: Registry;
  private _players: PlayerInfo[] = [];
  private _selectedEntity?: string;
  private _loading = false;
  private _interacting = false;
  private _tickTimer?: number;
  private _scrollPositions = new Map<string, number>();

  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
    this._root.addEventListener('click', (e) => void this._onClick(e));
    this._root.addEventListener('input', (e) => this._onSliderInput(e));
    this._root.addEventListener('change', (e) => void this._onSliderChange(e));
  }

  connectedCallback(): void {
    this._tickTimer = window.setInterval(() => this._tick(), 1000);
  }

  disconnectedCallback(): void {
    if (this._tickTimer !== undefined) window.clearInterval(this._tickTimer);
  }

  set hass(hass: Hass) {
    this._hass = hass;
    if (!this._interacting) void this._update();
  }

  setConfig(config: SonosMassCardConfig): void {
    if (!config) throw new Error('Invalid configuration');
    this._config = config;
    this._selectedEntity = undefined;
    void this._update();
  }

  getCardSize(): number {
    return 5;
  }

  private get _selected(): PlayerInfo | undefined {
    return this._players.find((p) => p.entity_id === this._selectedEntity);
  }

  private get _selectedState(): HassEntity | undefined {
    return this._selectedEntity ? this._hass?.states[this._selectedEntity] : undefined;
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

  /** Remember scroll positions of scrollable sections across re-renders. */
  private _saveScroll(): void {
    this._root.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
      this._scrollPositions.set(el.dataset.scroll ?? '', el.scrollLeft);
    });
  }

  private _restoreScroll(): void {
    this._root.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
      const pos = this._scrollPositions.get(el.dataset.scroll ?? '');
      if (pos) el.scrollLeft = pos;
    });
  }

  private _render(): void {
    if (!this._config || !this._hass) return;
    this._saveScroll();
    const title = this._config.title ?? 'Musik';
    const entity = this._selectedState;
    const art = entity?.attributes?.entity_picture as string | undefined;

    this._root.innerHTML = `
      <style>${BASE_CSS}</style>
      <ha-card>
        ${art ? `<div class="backdrop" style="background-image: url('${escapeHtml(art)}')"></div>` : ''}
        <div class="card-content">
          ${renderHeader(title, entity)}
          ${renderPlayers(this._players, this._selectedEntity)}
          ${renderNowPlaying(entity)}
        </div>
      </ha-card>`;
    this._restoreScroll();
  }

  /** Once per second: advance the seekbar/position label without a full re-render. */
  private _tick(): void {
    const entity = this._selectedState;
    if (!entity || entity.state !== 'playing' || this._interacting) return;
    const pos = currentPosition(entity);
    const posLabel = this._root.getElementById('smc-pos');
    if (posLabel) posLabel.textContent = formatTime(pos);
    const seek = this._root.getElementById('smc-seek') as HTMLInputElement | null;
    if (seek && this._root.activeElement !== seek) seek.value = String(Math.round(pos));
  }

  private async _call(domain: string, service: string, data: Record<string, any> = {}): Promise<void> {
    if (!this._hass || !this._selectedEntity) return;
    try {
      await this._hass.callService(domain, service, data, { entity_id: this._selectedEntity });
    } catch (err) {
      console.error(`sonos-mass-card: ${domain}.${service} failed`, err);
    }
  }

  private async _onClick(event: Event): Promise<void> {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action]');
    if (!target || target.hasAttribute('disabled')) return;
    const action = target.dataset.action;
    const entity = this._selectedState;

    if (action === 'select-player') {
      this._selectedEntity = target.dataset.entity;
      this._render();
      return;
    }
    if (!entity) return;

    switch (action) {
      case 'play-pause':
        await this._call('media_player', entity.state === 'playing' ? 'media_pause' : 'media_play');
        break;
      case 'next': await this._call('media_player', 'media_next_track'); break;
      case 'previous': await this._call('media_player', 'media_previous_track'); break;
      case 'stop': await this._call('media_player', 'media_stop'); break;
      case 'mute':
        await this._call('media_player', 'volume_mute', { is_volume_muted: entity.attributes.is_volume_muted !== true });
        break;
      case 'shuffle':
        await this._call('media_player', 'shuffle_set', { shuffle: entity.attributes.shuffle !== true });
        break;
      case 'repeat':
        await this._call('media_player', 'repeat_set', { repeat: nextRepeatMode(entity.attributes.repeat) });
        break;
      case 'power':
        await this._call('media_player', entity.state === 'off' ? 'turn_on' : 'turn_off');
        break;
    }
  }

  private _onSliderInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const action = target.dataset?.action;
    if (action !== 'seek' && action !== 'volume') return;
    this._interacting = true;
    if (action === 'seek') {
      const label = this._root.getElementById('smc-pos');
      if (label) label.textContent = formatTime(Number(target.value));
    } else {
      const label = this._root.getElementById('smc-vol-label');
      if (label) label.textContent = `${target.value}%`;
    }
  }

  private async _onSliderChange(event: Event): Promise<void> {
    const target = event.target as HTMLInputElement;
    const action = target.dataset?.action;
    if (action !== 'seek' && action !== 'volume') return;
    this._interacting = false;
    if (action === 'seek') {
      await this._call('media_player', 'media_seek', { seek_position: Number(target.value) });
    } else {
      await this._call('media_player', 'volume_set', { volume_level: Number(target.value) / 100 });
    }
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
