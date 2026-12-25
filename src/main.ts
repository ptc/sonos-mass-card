import type { Hass, HassEntity, SonosMassCardConfig } from './types.ts';
import { discoverPlayers, loadRegistry, cleanName, type PlayerInfo, type Registry } from './ha.ts';
import { BASE_CSS } from './style.ts';
import { currentPosition, formatTime, nextRepeatMode, artworkUrl } from './media.ts';
import {
  renderBrowser, renderCompact, renderExtrasPanel, renderGroupPanel, renderHeader, renderNowPlaying, renderPlayers,
  type GroupPanelModel,
} from './views.ts';
import { discoverExtras } from './extras.ts';
import { fetchBrowse, initialBrowserState, curateMaRoot, type BrowseItem, type BrowsePathEntry, type BrowserState } from './browse.ts';
import {
  canJoin, canUnjoin, computeGroups, groupMemberLists, groupOf, joinPlayers, unjoinPlayer,
} from './groups.ts';
import { computeRenderKey, entityKeyData } from './renderkey.ts';
import type { ExtraEntity } from './extras.ts';

const CARD_TAG = 'sonos-mass-card';
const CARD_VERSION = '1.8.0';

class SonosMassCard extends HTMLElement {
  private _hass?: Hass;
  private _config?: SonosMassCardConfig;
  private _root: ShadowRoot;
  private _registry?: Registry;
  private _players: PlayerInfo[] = [];
  private _selectedEntity?: string;
  private _platformFilter: string | undefined;
  private _loading = false;
  private _interacting = false;
  private _tickTimer?: number;
  private _scrollPositions = new Map<string, { left: number; top: number }>();
  private _browser: BrowserState = initialBrowserState();
  private _groups: Map<string, string[]> = new Map();
  private _group = {
    open: false,
    busy: false,
    error: undefined as string | undefined,
    checked: new Set<string>(),
    leader: undefined as string | undefined,
  };
  private _extrasOpen = false;
  private _lastKey = '';
  private _renderScheduled = false;
  private _currentExtras: ExtraEntity[] = [];
  private _sectionHtml: Record<string, string> = {};

  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
    this._root.addEventListener('click', (e) => void this._onClick(e));
    this._root.addEventListener('input', (e) => this._onSliderInput(e));
    this._root.addEventListener('change', (e) => void this._onChange(e));
    this._root.addEventListener('wheel', (e) => this._onWheel(e as WheelEvent), { passive: false });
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
    this._platformFilter = undefined;
    this._lastKey = '';
    this.classList.toggle('compact', config.compact === true);
    void this._update();
  }

  getCardSize(): number {
    return 5;
  }

  static async getConfigElement(): Promise<HTMLElement> {
    await import('./editor.ts');
    return document.createElement('sonos-mass-card-editor');
  }

  static getStubConfig(): SonosMassCardConfig {
    return { type: 'custom:sonos-mass-card', title: 'Musik' };
  }

  private get _selected(): PlayerInfo | undefined {
    return this._players.find((p) => p.entity_id === this._selectedEntity);
  }

  /** Player der aktiven Plattform-Filterung (ohne Filter = alle). */
  private get _visiblePlayers(): PlayerInfo[] {
    return this._platformFilter
      ? this._players.filter((p) => p.platform === this._platformFilter)
      : this._players;
  }

  /** Vorhandene Plattformen, Sonos/MA zuerst. */
  private get _platforms(): string[] {
    const preferred = ['sonos', 'music_assistant'];
    return [...new Set(this._players.map((p) => p.platform))].sort((a, b) => {
      const ia = preferred.indexOf(a);
      const ib = preferred.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
    });
  }

  private get _selectedState(): HassEntity | undefined {
    return this._selectedEntity ? this._hass?.states[this._selectedEntity] : undefined;
  }

  /** Bei aktivem Plattform-Filter wechselt die Auswahl auf einen sichtbaren Player. */
  private _ensureVisibleSelection(): void {
    if (!this._platformFilter) return;
    const visible = this._visiblePlayers;
    if (visible.length > 0 && !visible.some((p) => p.entity_id === this._selectedEntity)) {
      this._selectedEntity = visible[0].entity_id;
      this._browser = initialBrowserState();
      this._group.open = false;
      this._extrasOpen = false;
    }
  }

  private async _update(): Promise<void> {
    if (!this._hass || !this._config || this._loading) return;
    this._loading = true;
    try {
      this._registry = await loadRegistry(this._hass);
      this._players = discoverPlayers(this._hass, this._config, this._registry);
      this._groups = computeGroups(groupMemberLists(this._hass.states));
      if (!this._selectedEntity || !this._players.some((p) => p.entity_id === this._selectedEntity)) {
        this._selectedEntity = this._players[0]?.entity_id;
      }
      if (this._platformFilter && !this._players.some((p) => p.platform === this._platformFilter)) {
        this._platformFilter = undefined;
      }
      this._ensureVisibleSelection();
    } finally {
      this._loading = false;
    }
    this._refresh();
  }

  /** Remember scroll positions of scrollable sections across re-renders. */
  private _saveScroll(): void {
    this._root.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
      this._scrollPositions.set(el.dataset.scroll ?? '', { left: el.scrollLeft, top: el.scrollTop });
    });
  }

  private _restoreScroll(): void {
    this._root.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
      const pos = this._scrollPositions.get(el.dataset.scroll ?? '');
      if (pos) { el.scrollLeft = pos.left; el.scrollTop = pos.top; }
    });
  }

  /**
   * Render only when render-relevant data actually changed (render key).
   * HA pushes a new `hass` object on every state change of any entity – without
   * this check the card would fully re-render constantly and become unusable.
   * Renders are coalesced through requestAnimationFrame.
   */
  private _refresh(force = false): void {
    if (!this._hass || !this._config) return;
    const entity = this._selectedState;
    this._currentExtras = this._selectedEntity && this._registry
      ? discoverExtras(this._hass, this._registry, this._selectedEntity)
      : [];
    const groupModel = this._group.open && this._selectedEntity ? this._groupModel() : null;

    const key = computeRenderKey({
      title: this._config.show_title === false ? '' : (this._config.title ?? 'Musik'),
      selected: this._selectedEntity,
      filter: this._platformFilter,
      backdrop: this._config.backdrop !== false,
      players: this._players.map((p) => [p.entity_id, p.name, p.state, p.platform, p.groupMembers.join(',')]),
      entity: entityKeyData(entity),
      browser: this._browser.open ? {
        loading: this._browser.loading,
        error: this._browser.error,
        rootTitle: this._browser.rootTitle,
        source: this._browser.source,
        sources: this._browser.sources,
        path: this._browser.path.map((p) => p.id),
        items: this._browser.items.map((i) =>
          [i.media_content_id, i.title, i.thumbnail, i.can_play, i.can_expand, i.media_class]),
      } : null,
      group: groupModel ? {
        busy: groupModel.busy,
        error: groupModel.error,
        currentGroup: groupModel.currentGroup.map((r) => [r.entityId, r.name, r.state]),
        candidates: groupModel.candidates.map((c) => [c.entityId, c.name, c.state, c.checked]),
        leaders: groupModel.leaders.map((l) => [l.entityId, l.name]),
        leader: groupModel.leader,
        canJoin: groupModel.canJoin,
        canUnjoin: groupModel.canUnjoin,
      } : null,
      extrasOpen: this._extrasOpen,
      extras: this._extrasOpen
        ? this._currentExtras.map((x) => [x.entityId, x.domain, x.label, x.on, x.value, x.current])
        : null,
    });

    if (!force && key === this._lastKey) return;
    this._lastKey = key;
    if (this._renderScheduled) return;
    this._renderScheduled = true;
    const schedule: (cb: () => void) => void = typeof requestAnimationFrame === 'function'
      ? (cb) => requestAnimationFrame(cb)
      : (cb) => setTimeout(cb, 16);
    schedule(() => {
      this._renderScheduled = false;
      this._renderNow();
    });
  }

  private _renderNow(): void {
    if (!this._config || !this._hass) return;
    this._ensureSkeleton();
    this._saveScroll();
    const focus = this._captureFocus();
    // Sicherheitsnetz: eigene synchrone DOM-Änderungen dürfen die Page-Scrollposition nicht verändern
    const pageScrollY = window.scrollY;
    const title = this._config.show_title === false ? '' : (this._config.title ?? 'Musik');
    const entity = this._selectedState;
    const art = artworkUrl(entity);
    const showGroup = this._players.length > 1 && (canJoin(this._hass, entity) || canUnjoin(this._hass, entity));
    const extras = this._currentExtras;
    const compact = this._config.compact === true;
    const useDropdown = this._config.player_dropdown === true;
    const platforms = this._platforms;
    const visiblePlayers = this._visiblePlayers;

    const backdrop = this._root.getElementById('smc-backdrop');
    if (backdrop) {
      const bg = this._config.backdrop !== false && art ? `url("${art.replace(/["\\]/g, '\\$&')}")` : 'none';
      if (backdrop.style.backgroundImage !== bg) backdrop.style.backgroundImage = bg;
    }

    this._setSection('smc-header', compact ? '' : renderHeader(title, entity, showGroup, extras.length > 0,
      useDropdown ? visiblePlayers : undefined, this._selectedEntity, platforms, this._platformFilter));
    this._setSection('smc-players', (compact || (useDropdown && visiblePlayers.length > 0)) ? ''
      : renderPlayers(visiblePlayers, this._selectedEntity, platforms, this._platformFilter));
    this._setSection('smc-np', compact
      ? renderCompact(entity, {
          showGroup,
          showExtras: extras.length > 0,
          players: this._players,
          selectedId: this._selectedEntity,
        })
      : renderNowPlaying(entity));
    this._setSection('smc-panel',
      this._browser.open ? renderBrowser(this._browser)
      : this._group.open ? renderGroupPanel(this._groupModel())
      : this._extrasOpen ? renderExtrasPanel(extras)
      : '');

    this._restoreScroll();
    this._restoreFocus(focus);
    this._updatePlayersNav();
    if (window.scrollY !== pageScrollY) window.scrollTo(0, pageScrollY);
  }

  /**
   * Stabiles Grundgerüst: ha-card & Container werden nur EINMAL erzeugt.
   * So überleben sie Re-Renders (kein ResizeObserver-/Layout-Churn in HA,
   * kein Fokus-Verlust auf Containerebene).
   */
  private _ensureSkeleton(): void {
    if (this._root.getElementById('smc-header')) return;
    this._root.innerHTML = `
      <style>${BASE_CSS}</style>
      <ha-card>
        <div class="backdrop" id="smc-backdrop"></div>
        <div class="card-content">
          <div id="smc-header"></div>
          <div id="smc-players"></div>
          <div id="smc-np"></div>
        </div>
        <div id="smc-panel"></div>
      </ha-card>`;
    this._sectionHtml = {};
  }

  /** Ersetzt den Inhalt einer Sektion nur, wenn sich ihr HTML tatsächlich geändert hat. */
  private _setSection(id: string, html: string): void {
    if (this._sectionHtml[id] === html) return;
    this._sectionHtml[id] = html;
    const el = this._root.getElementById(id);
    if (el) el.innerHTML = html;
  }

  /** Zeigt die ‹ › Scroll-Buttons nur, wenn die Player-Leiste überläuft. */
  private _updatePlayersNav(): void {
    const el = this._root.querySelector<HTMLElement>('.players');
    if (!el) return;
    const overflow = el.scrollWidth - el.clientWidth > 4;
    this._root.querySelectorAll<HTMLElement>('.players-nav').forEach((b) => { b.hidden = !overflow; });
  }

  /** Merk dir das fokussierte Element, damit es nach einem Re-Render den Fokus behält. */
  private _captureFocus(): { action: string; entity?: string; idx?: string } | null {
    const el = this._root.activeElement as HTMLElement | null;
    if (!el || !el.dataset || !el.dataset.action) return null;
    return { action: el.dataset.action, entity: el.dataset.entity, idx: el.dataset.idx };
  }

  private _restoreFocus(f: { action: string; entity?: string; idx?: string } | null): void {
    if (!f) return;
    let sel = `[data-action="${f.action}"]`;
    if (f.entity) sel += `[data-entity="${CSS.escape(f.entity)}"]`;
    if (f.idx !== undefined) sel += `[data-idx="${CSS.escape(f.idx)}"]`;
    const el = this._root.querySelector<HTMLElement>(sel);
    if (el && typeof el.focus === 'function') el.focus({ preventScroll: true });
  }

  /** Mausrad über der Player-Leiste scrollt horizontal (statt die Seite zu scrollen). */
  private _onWheel(event: WheelEvent): void {
    const target = event.target as HTMLElement;
    const el = target.closest?.('[data-scroll="players"], [data-scroll="crumbs"]') as HTMLElement | null;
    if (!el) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return; // schon horizontale Bewegung
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return; // nichts zu scrollen
    const next = el.scrollLeft + event.deltaY;
    // An den Enden die Seite normal weiterscrollen lassen
    if ((next <= 0 && event.deltaY < 0) || (next >= max && event.deltaY > 0)) return;
    event.preventDefault();
    el.scrollLeft = next;
  }

  private _groupModel(): GroupPanelModel {
    const hass = this._hass!;
    const selected = this._selectedEntity!;
    const entity = this._selectedState;
    const nameOf = (id: string): string => {
      const player = this._players.find((p) => p.entity_id === id);
      return player ? player.name : cleanName(hass.states[id]?.attributes?.friendly_name ?? id);
    };
    const stateOf = (id: string): string => hass.states[id]?.state ?? 'unknown';

    const group = groupOf(this._groups, selected) ?? [];
    const inGroup = new Set(group);
    const currentGroup = group.map((id) => ({ entityId: id, name: nameOf(id), state: stateOf(id) }));
    const candidates = this._players
      .filter((p) => p.entity_id !== selected && !inGroup.has(p.entity_id))
      .map((p) => ({
        entityId: p.entity_id, name: p.name, state: p.state,
        checked: this._group.checked.has(p.entity_id),
      }));
    const leaders = group.length > 1
      ? currentGroup
      : [{ entityId: selected, name: nameOf(selected), state: stateOf(selected) }];
    const leader = this._group.leader && leaders.some((l) => l.entityId === this._group.leader)
      ? this._group.leader
      : selected;

    return {
      busy: this._group.busy,
      error: this._group.error,
      currentGroup,
      candidates,
      leaders,
      leader,
      canJoin: canJoin(hass, entity),
      canUnjoin: canUnjoin(hass, entity),
    };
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

  private async _call(domain: string, service: string, data: Record<string, any> = {}, targetEntity?: string): Promise<void> {
    const entityId = targetEntity ?? this._selectedEntity;
    if (!this._hass || !entityId) return;
    try {
      await this._hass.callService(domain, service, data, { entity_id: entityId });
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
      this._browser = initialBrowserState();
      this._group.open = false;
      this._extrasOpen = false;
      this._refresh(true);
      return;
    }
    if (action === 'players-scroll') {
      const el = this._root.querySelector<HTMLElement>('.players');
      if (el) {
        el.scrollBy({
          left: Number(target.dataset.dir) * Math.max(150, el.clientWidth * 0.7),
          behavior: 'smooth',
        });
      }
      return;
    }
    if (action === 'filter-platform') {
      const platform = target.dataset.platform;
      this._platformFilter = this._platformFilter === platform ? undefined : platform;
      this._ensureVisibleSelection();
      this._refresh(true);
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
      case 'browse': {
        this._group.open = false;
        this._extrasOpen = false;
        const sources = this._availableSources();
        this._browser = { ...initialBrowserState(), open: true, sources };
        if (sources.length === 0) {
          // Keine Sonos/MA-Player: selected Player direkt browsen (Alter Fallback)
          this._browser.source = 'direct';
          this._browser.loading = true;
          this._refresh(true);
          await this._browseFetch();
        } else if (sources.length === 1) {
          await this._enterSource(sources[0]);
        } else {
          this._refresh(true); // Quellen-Umschalter
        }
        break;
      }
      case 'browse-source':
        await this._enterSource(target.dataset.source as 'sonos' | 'music_assistant');
        break;
      case 'browse-sources':
        this._showSources();
        break;
      case 'browse-close':
        this._browser = initialBrowserState();
        this._refresh(true);
        break;
      case 'browse-back':
        if (this._browser.source === null) break; // Umschalter: kein Zurück
        if (this._browser.path.length === 0) {
          if (this._browser.source !== 'direct') this._showSources();
          break;
        }
        await this._browseGoTo(this._browser.path.length - 2);
        break;
      case 'browse-crumb':
        await this._browseGoTo(Number(target.dataset.depth));
        break;
      case 'browse-open': {
        const item = this._browser.items[Number(target.dataset.idx)];
        if (!item) break;
        if (item.can_expand) await this._browseExpand(item);
        else if (item.can_play) await this._browsePlay(item);
        break;
      }
      case 'browse-play': {
        const item = this._browser.items[Number(target.dataset.idx)];
        if (item) await this._browsePlay(item);
        break;
      }
      case 'group':
        this._browser = initialBrowserState();
        this._extrasOpen = false;
        this._group = { open: true, busy: false, error: undefined, checked: new Set(), leader: undefined };
        this._refresh(true);
        break;
      case 'group-close':
        this._group.open = false;
        this._refresh(true);
        break;
      case 'group-toggle': {
        const id = target.dataset.entity!;
        if (this._group.checked.has(id)) this._group.checked.delete(id);
        else this._group.checked.add(id);
        this._refresh(true);
        break;
      }
      case 'group-join':
        await this._groupJoin();
        break;
      case 'group-unjoin':
        await this._groupUnjoin(target.dataset.entity!);
        break;
      case 'group-unjoin-all':
        await this._groupUnjoinAll();
        break;
      case 'extras':
        this._browser = initialBrowserState();
        this._group.open = false;
        this._extrasOpen = true;
        this._refresh(true);
        break;
      case 'extras-close':
        this._extrasOpen = false;
        this._refresh(true);
        break;
      case 'extra-switch': {
        const entityId = target.dataset.entity!;
        const isOn = this._hass?.states[entityId]?.state === 'on';
        await this._call('switch', isOn ? 'turn_off' : 'turn_on', {}, entityId);
        break;
      }
    }
  }

  private async _groupJoin(): Promise<void> {
    if (!this._hass) return;
    const model = this._groupModel();
    const members = [...this._group.checked];
    if (members.length === 0) return;
    this._group.busy = true;
    this._group.error = undefined;
    this._refresh(true);
    try {
      await joinPlayers(this._hass, model.leader, members);
      this._group.checked.clear();
    } catch (err) {
      this._group.error = err instanceof Error ? err.message : String(err);
    }
    this._group.busy = false;
    this._refresh(true);
  }

  private async _groupUnjoin(entityId: string): Promise<void> {
    if (!this._hass) return;
    this._group.busy = true;
    this._group.error = undefined;
    this._refresh(true);
    try {
      await unjoinPlayer(this._hass, entityId);
      this._group.checked.delete(entityId);
    } catch (err) {
      this._group.error = err instanceof Error ? err.message : String(err);
    }
    this._group.busy = false;
    this._refresh(true);
  }

  private async _groupUnjoinAll(): Promise<void> {
    if (!this._hass) return;
    const members = this._groupModel().currentGroup.map((r) => r.entityId);
    this._group.busy = true;
    this._group.error = undefined;
    this._refresh(true);
    // Parallel calls: the Sonos integration coalesces them into one optimized unjoin.
    const results = await Promise.allSettled(members.map((id) => unjoinPlayer(this._hass!, id)));
    const failed = results.find((r) => r.status === 'rejected');
    if (failed) {
      this._group.error = failed.status === 'rejected' ? String(failed.reason) : 'Unjoin fehlgeschlagen';
    }
    this._group.busy = false;
    this._refresh(true);
  }

  /** Verfügbare Ökosystem-Quellen aus den entdeckten Playern. */
  private _availableSources(): ('sonos' | 'music_assistant')[] {
    const platforms = new Set(this._players.map((p) => p.platform));
    const sources: ('sonos' | 'music_assistant')[] = [];
    if (platforms.has('sonos')) sources.push('sonos');
    if (platforms.has('music_assistant')) sources.push('music_assistant');
    return sources;
  }

  /** Zurück zum Quellen-Umschalter. */
  private _showSources(): void {
    this._browser.source = null;
    this._browser.path = [];
    this._browser.items = [];
    this._browser.error = undefined;
    this._browser.loading = false;
    this._browser.rootTitle = 'Quellen';
    this._refresh(true);
  }

  /** Quellen-Ebene betreten; wechselt bei Bedarf den aktiven Player zum Ökosystem. */
  private async _enterSource(source: 'sonos' | 'music_assistant'): Promise<void> {
    const current = this._selected;
    if (!current || current.platform !== source) {
      const targetPlayer = this._players.find((p) => p.platform === source);
      if (targetPlayer) this._selectedEntity = targetPlayer.entity_id;
    }
    this._browser.source = source;
    this._browser.path = [];
    this._browser.items = [];
    this._browser.error = undefined;
    this._browser.loading = true;
    this._browser.rootTitle = source === 'sonos' ? 'Sonos' : 'Music Assistant';
    this._scrollPositions.delete('browse-list');
    this._refresh(true);
    await this._browseFetch();
  }

  /** Fetch the current browser level (root when `entry` is undefined). */
  private async _browseFetch(entry?: BrowsePathEntry): Promise<void> {
    if (!this._hass || !this._selectedEntity) return;
    this._browser.loading = true;
    this._browser.error = undefined;
    this._refresh(true);
    try {
      const result = await fetchBrowse(this._hass, this._selectedEntity, entry);
      if (!entry) {
        if (this._browser.source === 'sonos') this._browser.rootTitle = 'Sonos';
        else if (this._browser.source === 'music_assistant') this._browser.rootTitle = 'Music Assistant';
        else this._browser.rootTitle = result.title || 'Quellen';
        // Music Assistant: kuratierter Bibliotheks-Browser statt Ordner-Chaos
        const isMa = this._browser.source === 'music_assistant'
          || (this._browser.source === 'direct' && this._selected?.platform === 'music_assistant');
        this._browser.items = isMa
          ? curateMaRoot(result.children ?? [], this._config?.browse_folders === true)
          : (result.children ?? []);
      } else {
        this._browser.items = result.children ?? [];
      }
    } catch (err) {
      this._browser.error = err instanceof Error ? err.message : String(err);
      this._browser.items = [];
    }
    this._browser.loading = false;
    this._refresh(true);
  }

  /** Navigate to a breadcrumb depth: -1 = root, 0..n-1 = path entry. */
  private async _browseGoTo(depth: number): Promise<void> {
    if (depth < -1 || depth >= this._browser.path.length) return;
    const entry = depth >= 0 ? this._browser.path[depth] : undefined;
    this._browser.path = depth >= 0 ? this._browser.path.slice(0, depth + 1) : [];
    this._scrollPositions.delete('browse-list');
    await this._browseFetch(entry);
  }

  private async _browseExpand(item: BrowseItem): Promise<void> {
    const entry: BrowsePathEntry = {
      id: item.media_content_id,
      type: item.media_content_type,
      title: item.title,
    };
    this._browser.path.push(entry);
    this._scrollPositions.delete('browse-list');
    await this._browseFetch(entry);
  }

  private async _browsePlay(item: BrowseItem): Promise<void> {
    await this._call('media_player', 'play_media', {
      media_content_id: item.media_content_id,
      media_content_type: item.media_content_type,
    });
    this._browser = initialBrowserState();
    this._refresh(true);
  }

  private _onSliderInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const action = target.dataset?.action;
    if (action !== 'seek' && action !== 'volume' && action !== 'extra-number') return;
    this._interacting = true;
    if (action === 'seek') {
      const label = this._root.getElementById('smc-pos');
      if (label) label.textContent = formatTime(Number(target.value));
    } else if (action === 'volume') {
      const label = this._root.getElementById('smc-vol-label');
      if (label) label.textContent = `${target.value}%`;
    } else {
      const row = target.closest('.extra-row');
      const label = row?.querySelector('.extra-value');
      if (label) label.textContent = `${target.value}${target.dataset.unit ?? ''}`;
    }
  }

  private async _onChange(event: Event): Promise<void> {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    const action = target.dataset?.action;
    if (action === 'group-leader') {
      this._group.leader = target.value;
      this._refresh(true);
      return;
    }
    if (action === 'player-select') {
      // Kompakt-Modus: Player-Wechsel über das Dropdown im Header
      this._selectedEntity = target.value;
      this._browser = initialBrowserState();
      this._group.open = false;
      this._extrasOpen = false;
      this._refresh(true);
      return;
    }
    if (action === 'extra-select') {
      await this._call('select', 'select_option', { option: target.value }, target.dataset.entity);
      return;
    }
    if (action !== 'seek' && action !== 'volume' && action !== 'extra-number') return;
    this._interacting = false;
    if (action === 'seek') {
      await this._call('media_player', 'media_seek', { seek_position: Number(target.value) });
    } else if (action === 'volume') {
      await this._call('media_player', 'volume_set', { volume_level: Number(target.value) / 100 });
    } else {
      await this._call('number', 'set_value', { value: Number(target.value) }, target.dataset.entity);
    }
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, SonosMassCard);
}

(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: CARD_TAG,
  name: 'Sonos Mass Card',
  description: 'Lightweight card for Sonos and Music Assistant with source browser, grouping and context-aware speaker options.',
  preview: true,
  documentationURL: 'https://github.com/ptc/sonos-mass-card',
});

console.info(`%c SONOS-MASS-CARD %c v${CARD_VERSION} `, 'color: white; background: #039be5; font-weight: bold;', 'color: #039be5; background: white; font-weight: bold;');
