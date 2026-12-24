import type { HassEntity } from './types.ts';
import { platformBadge, stateColor, type PlayerInfo } from './ha.ts';
import {
  FEATURES, supports, currentPosition, mediaDuration, formatTime, artworkUrl,
} from './media.ts';
import type { BrowseItem, BrowserState } from './browse.ts';
import type { ExtraEntity } from './extras.ts';
import { ICONS } from './icons.ts';

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

function renderHeaderActions(entity: HassEntity | undefined, showGroup: boolean, showExtras: boolean): string {
  const powerSupported = supports(entity, FEATURES.TURN_ON) || supports(entity, FEATURES.TURN_OFF);
  const isOff = entity?.state === 'off';
  return `
        ${showExtras ? `
          <button type="button" class="icon-btn" data-action="extras" title="Geräte-Extras (Nachtmodus, Surround, ...)">${ICONS.tuner}</button>` : ''}
        ${showGroup ? `
          <button type="button" class="icon-btn" data-action="group" title="Lautsprecher-Gruppen">${ICONS.group}</button>` : ''}
        ${supports(entity, FEATURES.BROWSE_MEDIA) ? `
          <button type="button" class="icon-btn" data-action="browse" title="Quellen durchsuchen">${ICONS.playlist}</button>` : ''}
        ${powerSupported ? `
          <button type="button" class="icon-btn" data-action="power" title="${isOff ? 'Einschalten' : 'Ausschalten'}">
            ${ICONS.power}
          </button>` : ''}`;
}

function renderPlayerSelect(players: PlayerInfo[], selectedId?: string, showBadge = false): string {
  const selected = players.find((p) => p.entity_id === selectedId);
  const badge = selected ? platformBadge(selected.platform) : '';
  const badgeClass = selected?.platform === 'music_assistant' ? 'ma' : selected?.platform === 'sonos' ? '' : 'other';
  return `${showBadge && badge ? `<span class="badge ${badgeClass} header-badge">${escapeHtml(badge)}</span>` : ''}<select class="player-select" data-action="player-select" title="Lautsprecher wählen" aria-label="Lautsprecher wählen">
    ${players.map((p) => `
      <option value="${escapeHtml(p.entity_id)}" ${p.entity_id === selectedId ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
  </select>`;
}

/** Klickbare Plattform-Badges (Sonos/MA) zum Filtern der Player-Auswahl. */
export function renderPlatformFilter(platforms: string[], active?: string, current?: string): string {
  const items = platforms.filter((p) => platformBadge(p) !== '');
  if (items.length < 2) return '';
  return `<div class="platform-filter" role="group" aria-label="Plattform-Filter">${items.map((p) => {
    const cls = p === 'music_assistant' ? 'ma' : p === 'sonos' ? 'sonos' : 'other';
    const on = active === p;
    const isCurrent = !on && current === p;
    const label = platformBadge(p);
    return `<button type="button" class="filter-badge ${cls}${on ? ' active' : ''}${isCurrent ? ' current' : ''}" data-action="filter-platform"
      data-platform="${escapeHtml(p)}" data-entity="${escapeHtml(p)}" aria-pressed="${on}"
      title="${on ? 'Filter aufheben – alle Player anzeigen' : `Nur ${escapeHtml(label)}-Player anzeigen`}">${escapeHtml(label)}</button>`;
  }).join('')}</div>`;
}

export function renderHeader(title: string, entity?: HassEntity, showGroup = false, showExtras = false,
  players?: PlayerInfo[], selectedId?: string, platforms: string[] = [], filter?: string): string {
  const current = players?.find((p) => p.entity_id === selectedId)?.platform;
  const filterHtml = renderPlatformFilter(platforms, filter, current);
  return `
    <div class="header">
      ${title ? `<div class="title">${escapeHtml(title)}</div>` : ''}
      <div class="actions">${renderHeaderActions(entity, showGroup, showExtras)}
        ${players && players.length > 0 ? `${filterHtml}${renderPlayerSelect(players, selectedId, filterHtml === '')}` : ''}
      </div>
    </div>`;
}

export function renderPlayers(players: PlayerInfo[], selectedId?: string, platforms: string[] = [], filter?: string): string {
  if (players.length === 0) {
    return `<div class="empty">Keine Media-Player gefunden.<br>
      <span class="muted">Prüfe die Filter in der Karten-Konfiguration.</span></div>`;
  }
  const chips = players.map((p) => {
    const selected = p.entity_id === selectedId;
    const badge = platformBadge(p.platform);
    const badgeClass = p.platform === 'music_assistant' ? 'ma' : p.platform === 'sonos' ? '' : 'other';
    const grouped = p.groupMembers.length > 1;
    return `
      <button type="button" class="player-chip ${selected ? 'selected' : ''}" data-action="select-player"
              data-entity="${escapeHtml(p.entity_id)}" title="${escapeHtml(p.fullName)}&#10;${escapeHtml(p.entity_id)}">
        <span class="dot" style="background: ${stateColor(p.state)}"></span>
        <span>${escapeHtml(p.name)}</span>
        ${grouped ? `<span class="group-icon">${ICONS.group}</span>` : ''}
        ${badge ? `<span class="badge ${badgeClass}">${escapeHtml(badge)}</span>` : ''}
      </button>`;
  }).join('');
  return `<div class="players-wrap">
    ${renderPlatformFilter(platforms, filter, players.find((p) => p.entity_id === selectedId)?.platform)}
    <button type="button" class="players-nav" data-action="players-scroll" data-dir="-1" title="Weitere Player" hidden>${ICONS.chevronLeft}</button>
    <div class="players" data-scroll="players">${chips}</div>
    <button type="button" class="players-nav" data-action="players-scroll" data-dir="1" title="Weitere Player" hidden>${ICONS.chevronRight}</button>
  </div>`;
}

function ctrlBtn(action: string, icon: string, enabled: boolean, opts: { active?: boolean; big?: boolean; title?: string } = {}): string {
  const cls = ['icon-btn', opts.big ? 'play-btn' : '', opts.active ? 'active' : ''].join(' ').trim();
  return `<button type="button" class="${cls}" data-action="${action}" ${enabled ? '' : 'disabled'}
            title="${escapeHtml(opts.title ?? action)}">${icon}</button>`;
}

export function renderNowPlaying(entity: HassEntity | undefined): string {
  if (!entity) return '';
  const attr = entity.attributes ?? {};
  const state = entity.state;

  const title: string = attr.media_title ?? (state === 'off' ? 'Ausgeschaltet' : state === 'idle' ? 'Bereit' : '');
  const artist: string = attr.media_artist ?? '';
  const album: string = attr.media_album_name ?? '';
  const source: string = attr.app_name ?? attr.source ?? '';
  const art = artworkUrl(entity);

  const duration = mediaDuration(entity);
  const pos = Math.min(currentPosition(entity), duration || Infinity);
  const canSeek = supports(entity, FEATURES.SEEK) && duration > 0;
  // Seek-Zeile IMMER rendern (disabled wenn nicht spulbar), damit die Card-Höhe
  // zwischen Tracks/Radio konstant bleibt und die Seite nicht springt.

  const playing = state === 'playing';
  const canPlayPause = playing ? supports(entity, FEATURES.PAUSE) : supports(entity, FEATURES.PLAY);

  const volume: number = typeof attr.volume_level === 'number' ? attr.volume_level : 0;
  const muted: boolean = attr.is_volume_muted === true || volume === 0;
  const canVolume = supports(entity, FEATURES.VOLUME_SET);
  const canMute = supports(entity, FEATURES.VOLUME_MUTE);

  const shuffle: boolean = attr.shuffle === true;
  const repeat: string = typeof attr.repeat === 'string' ? attr.repeat : 'off';

  const artwork = art
    ? `<img class="artwork" src="${escapeHtml(art)}" alt="Album Art" />`
    : `<div class="artwork artwork-placeholder">${ICONS.music}</div>`;

  return `
    <div class="np">
      <div class="np-main">
        ${artwork}
        <div class="np-meta">
          <div class="np-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
          ${artist ? `<div class="np-artist">${escapeHtml(artist)}</div>` : ''}
          ${album ? `<div class="np-album muted">${escapeHtml(album)}</div>` : ''}
          ${source ? `<div class="np-source muted">${escapeHtml(source)}</div>` : ''}
        </div>
      </div>

      <div class="seek-row ${canSeek ? '' : 'seek-disabled'}">
        <span class="time" id="smc-pos">${formatTime(pos)}</span>
        <input type="range" id="smc-seek" data-action="seek" min="0" max="${Math.max(1, Math.round(duration))}"
               value="${Math.round(pos)}" step="1" aria-label="Position" ${canSeek ? '' : 'disabled'} />
        <span class="time">${formatTime(duration)}</span>
      </div>

      <div class="controls">
        ${ctrlBtn('shuffle', ICONS.shuffle, supports(entity, FEATURES.SHUFFLE_SET), { active: shuffle, title: 'Zufall' })}
        ${ctrlBtn('previous', ICONS.previous, supports(entity, FEATURES.PREVIOUS_TRACK), { title: 'Zurück' })}
        ${ctrlBtn('play-pause', playing ? ICONS.pause : ICONS.play, canPlayPause, { big: true, title: playing ? 'Pause' : 'Play' })}
        ${ctrlBtn('next', ICONS.next, supports(entity, FEATURES.NEXT_TRACK), { title: 'Weiter' })}
        ${ctrlBtn('repeat', repeat === 'one' ? ICONS.repeatOne : ICONS.repeat, supports(entity, FEATURES.REPEAT_SET), { active: repeat !== 'off', title: 'Wiederholen: ' + repeat })}
      </div>

      ${canVolume || canMute ? `
      <div class="volume-row">
        ${canMute ? ctrlBtn('mute', muted ? ICONS.mute : ICONS.volume, true, { title: muted ? 'Stummschaltung aufheben' : 'Stummschalten' }) : ''}
        ${canVolume ? `
          <input type="range" id="smc-vol" data-action="volume" min="0" max="100" step="1"
                 value="${Math.round(volume * 100)}" aria-label="Lautstärke" />
          <span class="time" id="smc-vol-label">${Math.round(volume * 100)}%</span>` : ''}
      </div>` : ''}
    </div>`;
}

export interface CompactOptions {
  showGroup: boolean;
  showExtras: boolean;
  players: PlayerInfo[];
  selectedId?: string;
}

/**
 * Kompakt-Layout: Cover randlos links über die volle Kartenhöhe,
 * ALLE Controls (Transport, Volume, Shuffle/Repeat, Actions + Player-Dropdown)
 * in der Spalte rechts vom Cover. Kein Titel, keine Seekbar, keine Chips.
 */
export function renderCompact(entity: HassEntity | undefined, opts: CompactOptions): string {
  if (!entity) return '';
  const attr = entity.attributes ?? {};
  const state = entity.state;

  const title: string = attr.media_title ?? (state === 'off' ? 'Ausgeschaltet' : state === 'idle' ? 'Bereit' : '');
  const artist: string = attr.media_artist ?? '';
  const art = artworkUrl(entity);

  const playing = state === 'playing';
  const canPlayPause = playing ? supports(entity, FEATURES.PAUSE) : supports(entity, FEATURES.PLAY);

  const volume: number = typeof attr.volume_level === 'number' ? attr.volume_level : 0;
  const muted: boolean = attr.is_volume_muted === true || volume === 0;
  const canVolume = supports(entity, FEATURES.VOLUME_SET);
  const canMute = supports(entity, FEATURES.VOLUME_MUTE);

  const shuffle: boolean = attr.shuffle === true;
  const repeat: string = typeof attr.repeat === 'string' ? attr.repeat : 'off';

  return `
    <div class="np-compact">
      ${art
        ? `<img class="compact-cover-img" src="${escapeHtml(art)}" alt="Album Art" />`
        : `<div class="compact-cover-placeholder">${ICONS.music}</div>`}
      <div class="compact-right">
        <div class="compact-row compact-row-top">
          <div class="compact-meta">
            <div class="np-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
            ${artist ? `<div class="np-artist">${escapeHtml(artist)}</div>` : ''}
          </div>
          <div class="compact-transport">
            ${ctrlBtn('previous', ICONS.previous, supports(entity, FEATURES.PREVIOUS_TRACK), { title: 'Zurück' })}
            ${ctrlBtn('play-pause', playing ? ICONS.pause : ICONS.play, canPlayPause, { big: true, title: playing ? 'Pause' : 'Play' })}
            ${ctrlBtn('next', ICONS.next, supports(entity, FEATURES.NEXT_TRACK), { title: 'Weiter' })}
          </div>
        </div>
        <div class="compact-row">
          ${canMute ? ctrlBtn('mute', muted ? ICONS.mute : ICONS.volume, true, { title: muted ? 'Stummschaltung aufheben' : 'Stummschalten' }) : ''}
          ${canVolume ? `<input type="range" id="smc-vol" data-action="volume" min="0" max="100" step="1"
                 value="${Math.round(volume * 100)}" aria-label="Lautstärke" />` : ''}
          <div class="compact-end">
            ${ctrlBtn('shuffle', ICONS.shuffle, supports(entity, FEATURES.SHUFFLE_SET), { active: shuffle, title: 'Zufall' })}
            ${ctrlBtn('repeat', repeat === 'one' ? ICONS.repeatOne : ICONS.repeat, supports(entity, FEATURES.REPEAT_SET), { active: repeat !== 'off', title: 'Wiederholen: ' + repeat })}
          </div>
        </div>
        <div class="compact-row compact-actions">
          ${renderHeaderActions(entity, opts.showGroup, opts.showExtras)}
          ${renderPlayerSelect(opts.players, opts.selectedId)}
        </div>
      </div>
    </div>`;
}

const CLASS_ICONS: Record<string, string> = {
  album: ICONS.album,
  track: ICONS.music,
  song: ICONS.music,
  music: ICONS.music,
  artist: ICONS.microphone,
  playlist: ICONS.playlist,
  directory: ICONS.folder,
  genre: ICONS.tuner,
  radio: ICONS.radio,
  radio_station: ICONS.radio,
  app: ICONS.speaker,
  source: ICONS.tuner,
};

function browseItemIcon(item: BrowseItem): string {
  return CLASS_ICONS[item.media_class ?? ''] ?? ICONS.music;
}

/** Sources browser overlay: Quellen-Umschalter (Sonos / Music Assistant) + browse_media. */
export function renderBrowser(b: BrowserState): string {
  const closeBtn = `<button type="button" class="icon-btn" data-action="browse-close" title="Schließen">${ICONS.close}</button>`;

  /* Quellen-Umschalter: dieselben Badges wie die Player-Chips */
  if (b.source === null) {
    const rows = b.sources.map((s) => {
      const isMa = s === 'music_assistant';
      return `
        <div class="browse-item source-row" data-action="browse-source" data-source="${s}">
          <span class="badge ${isMa ? 'ma' : ''} source-badge">${isMa ? 'MA' : 'Sonos'}</span>
          <div class="browse-item-text">
            <div class="browse-item-title">${isMa ? 'Music Assistant' : 'Sonos'}</div>
            <div class="browse-item-sub">${isMa ? 'Bibliothek: Interpreten, Alben, Playlists, Radio …' : 'Favoriten, Playlists, Line-In, TV …'}</div>
          </div>
          <span class="icon-btn">${ICONS.chevronRight}</span>
        </div>`;
    }).join('');
    return `
      <div class="browser">
        <div class="browser-header">
          <div class="browser-title">Quellen</div>
          ${closeBtn}
        </div>
        <div class="browse-list" data-scroll="browse-list">
          ${rows || '<div class="browse-loading muted">Keine Quellen gefunden.</div>'}
        </div>
      </div>`;
  }

  const crumbs = [
    ...(b.source !== 'direct'
      ? ['<span class="crumb" data-action="browse-sources">Quellen</span><span class="crumb-sep">›</span>']
      : []),
    `<span class="crumb" data-action="browse-crumb" data-depth="-1">${escapeHtml(b.rootTitle)}</span>`,
    ...b.path.map((p, i) =>
      `<span class="crumb-sep">›</span><span class="crumb" data-action="browse-crumb" data-depth="${i}">${escapeHtml(p.title)}</span>`),
  ].join('');

  let list: string;
  if (b.loading) {
    list = `<div class="browse-loading"><span class="spinner"></span> Lade …</div>`;
  } else if (b.error) {
    list = `<div class="browse-loading">Fehler: ${escapeHtml(b.error)}</div>`;
  } else if (b.items.length === 0) {
    list = `<div class="browse-loading muted">Keine Inhalte auf dieser Ebene.</div>`;
  } else {
    list = b.items.map((item, i) => `
      <div class="browse-item" data-action="browse-open" data-idx="${i}">
        ${item.thumbnail
          ? `<img class="browse-thumb" src="${escapeHtml(item.thumbnail)}" alt="" loading="lazy" />`
          : `<div class="browse-thumb">${browseItemIcon(item)}</div>`}
        <div class="browse-item-text">
          <div class="browse-item-title">${escapeHtml(item.title)}</div>
          ${item.media_class ? `<div class="browse-item-sub">${escapeHtml(item.media_class)}</div>` : ''}
        </div>
        ${item.can_play ? `
          <button type="button" class="icon-btn" data-action="browse-play" data-idx="${i}" title="Abspielen">${ICONS.play}</button>`
          : item.can_expand ? `<span class="icon-btn">${ICONS.chevronRight}</span>` : ''}
      </div>`).join('');
  }

  const backDisabled = b.path.length === 0 && b.source === 'direct';
  return `
    <div class="browser">
      <div class="browser-header">
        <button type="button" class="icon-btn" data-action="browse-back" ${backDisabled ? 'disabled' : ''} title="Zurück">
          ${ICONS.chevronLeft}
        </button>
        <div class="browser-title">Quellen</div>
        ${closeBtn}
      </div>
      <div class="crumbs" data-scroll="crumbs">${crumbs}</div>
      <div class="browse-list" data-scroll="browse-list">${list}</div>
    </div>`;
}

/* ---------------------------- Group panel ---------------------------- */

export interface GroupPanelRow {
  entityId: string;
  name: string;
  state: string;
}

export interface GroupPanelModel {
  busy: boolean;
  error?: string;
  currentGroup: GroupPanelRow[];
  candidates: (GroupPanelRow & { checked: boolean })[];
  leaders: GroupPanelRow[];
  leader: string;
  canJoin: boolean;
  canUnjoin: boolean;
}

/** Grouping overlay: show current group, unjoin members, join other players. */
export function renderGroupPanel(m: GroupPanelModel): string {
  const dot = (state: string) => `<span class="dot" style="background: ${stateColor(state)}"></span>`;

  const groupSection = m.currentGroup.length > 0 ? `
    <div class="group-section">
      <div class="group-section-title">Aktuelle Gruppe</div>
      ${m.currentGroup.map((row) => `
        <div class="group-row">
          ${dot(row.state)}
          <span class="group-name">${escapeHtml(row.name)}</span>
          ${m.canUnjoin && !m.busy ? `
            <button type="button" class="icon-btn" data-action="group-unjoin" data-entity="${escapeHtml(row.entityId)}"
                    title="Aus Gruppe lösen">${ICONS.close}</button>` : ''}
        </div>`).join('')}
    </div>` : '';

  const candidateSection = m.canJoin && m.candidates.length > 0 ? `
    <div class="group-section">
      <div class="group-section-title">Player hinzufügen</div>
      <div class="group-leader-row">
        <span>Leader:</span>
        ${m.leaders.length > 1 ? `
          <select data-action="group-leader">
            ${m.leaders.map((l) => `
              <option value="${escapeHtml(l.entityId)}" ${l.entityId === m.leader ? 'selected' : ''}>
                ${escapeHtml(l.name)}
              </option>`).join('')}
          </select>`
        : `<b>${escapeHtml(m.leaders[0]?.name ?? '')}</b>`}
      </div>
      ${m.candidates.map((c) => `
        <div class="group-row" data-action="group-toggle" data-entity="${escapeHtml(c.entityId)}">
          <input type="checkbox" class="group-check" ${c.checked ? 'checked' : ''} tabindex="-1" />
          ${dot(c.state)}
          <span class="group-name">${escapeHtml(c.name)}</span>
        </div>`).join('')}
    </div>` : '';

  const checkedCount = m.candidates.filter((c) => c.checked).length;

  return `
    <div class="browser">
      <div class="browser-header">
        <div class="browser-title">Lautsprecher-Gruppen</div>
        ${m.busy ? '<span class="spinner"></span>' : ''}
        <button type="button" class="icon-btn" data-action="group-close" title="Schließen">${ICONS.close}</button>
      </div>
      ${m.error ? `<div class="group-error">${escapeHtml(m.error)}</div>` : ''}
      <div class="group-body" data-scroll="group-body">
        ${groupSection}
        ${candidateSection}
        ${m.currentGroup.length === 0 && m.candidates.length === 0
          ? '<div class="browse-loading muted">Keine anderen Player gefunden.</div>' : ''}
      </div>
      <div class="group-actions">
        ${m.canJoin && m.candidates.length > 0 ? `
          <button type="button" class="btn" data-action="group-join" ${checkedCount === 0 || m.busy ? 'disabled' : ''}>
            ${checkedCount > 0 ? `Hinzufügen (${checkedCount})` : 'Hinzufügen'}
          </button>` : ''}
        ${m.canUnjoin && m.currentGroup.length > 0 ? `
          <button type="button" class="btn secondary" data-action="group-unjoin-all" ${m.busy ? 'disabled' : ''}>
            Gruppe auflösen
          </button>` : ''}
      </div>
    </div>`;
}

/* ---------------------------- Extras panel ---------------------------- */

/** Context-aware device extras: toggles, sliders and selects of the same device. */
export function renderExtrasPanel(extras: ExtraEntity[]): string {
  const rows = extras.map((x) => {
    const icon = `<span class="extra-icon">${x.icon}</span>`;
    const label = `<span class="extra-label" title="${escapeHtml(x.label)}">${escapeHtml(x.label)}</span>`;
    if (x.domain === 'switch') {
      return `
        <div class="extra-row">
          ${icon}${label}
          <button type="button" class="toggle ${x.on ? 'on' : ''}" data-action="extra-switch"
                  data-entity="${escapeHtml(x.entityId)}" role="switch" aria-checked="${x.on ?? false}"
                  title="${escapeHtml(x.label)}">
            <span class="knob"></span>
          </button>
        </div>`;
    }
    if (x.domain === 'number') {
      return `
        <div class="extra-row">
          ${icon}${label}
          <input type="range" class="extra-slider" data-action="extra-number"
                 data-entity="${escapeHtml(x.entityId)}" data-unit="${escapeHtml(x.unit ?? '')}"
                 min="${x.min}" max="${x.max}" step="${x.step}" value="${x.value}" />
          <span class="extra-value">${x.value}${escapeHtml(x.unit ?? '')}</span>
        </div>`;
    }
    return `
      <div class="extra-row">
        ${icon}${label}
        <select class="extra-select" data-action="extra-select" data-entity="${escapeHtml(x.entityId)}">
          ${(x.options ?? []).map((o) => `
            <option value="${escapeHtml(o)}" ${o === x.current ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
        </select>
      </div>`;
  }).join('');

  return `
    <div class="browser">
      <div class="browser-header">
        <div class="browser-title">Geräte-Extras</div>
        <button type="button" class="icon-btn" data-action="extras-close" title="Schließen">${ICONS.close}</button>
      </div>
      <div class="group-body" data-scroll="extras-body">
        ${rows || '<div class="browse-loading muted">Keine Extras für dieses Gerät verfügbar.</div>'}
      </div>
    </div>`;
}
