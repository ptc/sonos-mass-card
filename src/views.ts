import type { HassEntity } from './types';
import { platformBadge, stateColor, type PlayerInfo } from './ha';
import {
  FEATURES, supports, currentPosition, mediaDuration, formatTime, artworkUrl,
} from './media';
import type { BrowseItem, BrowserState } from './browse';
import { ICONS } from './icons';

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

export function renderHeader(title: string, entity?: HassEntity): string {
  const powerSupported = supports(entity, FEATURES.TURN_ON) || supports(entity, FEATURES.TURN_OFF);
  const isOff = entity?.state === 'off';
  return `
    <div class="header">
      <div class="title">${escapeHtml(title)}</div>
      <div class="actions">
        ${supports(entity, FEATURES.BROWSE_MEDIA) ? `
          <button class="icon-btn" data-action="browse" title="Quellen durchsuchen">${ICONS.playlist}</button>` : ''}
        ${powerSupported ? `
          <button class="icon-btn" data-action="power" title="${isOff ? 'Einschalten' : 'Ausschalten'}">
            ${ICONS.power}
          </button>` : ''}
      </div>
    </div>`;
}

export function renderPlayers(players: PlayerInfo[], selectedId?: string): string {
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
      <button class="player-chip ${selected ? 'selected' : ''}" data-action="select-player"
              data-entity="${escapeHtml(p.entity_id)}" title="${escapeHtml(p.entity_id)}">
        <span class="dot" style="background: ${stateColor(p.state)}"></span>
        <span>${escapeHtml(p.name)}</span>
        ${grouped ? `<span class="group-icon">${ICONS.group}</span>` : ''}
        ${badge ? `<span class="badge ${badgeClass}">${escapeHtml(badge)}</span>` : ''}
      </button>`;
  }).join('');
  return `<div class="players" data-scroll="players">${chips}</div>`;
}

function ctrlBtn(action: string, icon: string, enabled: boolean, opts: { active?: boolean; big?: boolean; title?: string } = {}): string {
  const cls = ['icon-btn', opts.big ? 'play-btn' : '', opts.active ? 'active' : ''].join(' ').trim();
  return `<button class="${cls}" data-action="${action}" ${enabled ? '' : 'disabled'}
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

  const playing = state === 'playing';
  const canPlayPause = playing ? supports(entity, FEATURES.PAUSE) : supports(entity, FEATURES.PLAY);

  const volume: number = typeof attr.volume_level === 'number' ? attr.volume_level : 0;
  const muted: boolean = attr.is_volume_muted === true || volume === 0;
  const canVolume = supports(entity, FEATURES.VOLUME_SET);
  const canMute = supports(entity, FEATURES.VOLUME_MUTE);

  const shuffle: boolean = attr.shuffle === true;
  const repeat: string = typeof attr.repeat === 'string' ? attr.repeat : 'off';

  return `
    <div class="np">
      <div class="np-main">
        ${art
          ? `<img class="artwork" src="${escapeHtml(art)}" alt="Album Art" />`
          : `<div class="artwork artwork-placeholder">${ICONS.music}</div>`}
        <div class="np-meta">
          <div class="np-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
          ${artist ? `<div class="np-artist">${escapeHtml(artist)}</div>` : ''}
          ${album ? `<div class="np-album muted">${escapeHtml(album)}</div>` : ''}
          ${source ? `<div class="np-source muted">${escapeHtml(source)}</div>` : ''}
        </div>
      </div>

      ${canSeek ? `
      <div class="seek-row">
        <span class="time" id="smc-pos">${formatTime(pos)}</span>
        <input type="range" id="smc-seek" data-action="seek" min="0" max="${Math.round(duration)}"
               value="${Math.round(pos)}" step="1" aria-label="Position" />
        <span class="time">${formatTime(duration)}</span>
      </div>` : ''}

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

/** Sources browser overlay (media_player/browse_media). */
export function renderBrowser(b: BrowserState): string {
  const crumbs = [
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
          <button class="icon-btn" data-action="browse-play" data-idx="${i}" title="Abspielen">${ICONS.play}</button>`
          : item.can_expand ? `<span class="icon-btn">${ICONS.chevronRight}</span>` : ''}
      </div>`).join('');
  }

  return `
    <div class="browser">
      <div class="browser-header">
        <button class="icon-btn" data-action="browse-back" ${b.path.length === 0 ? 'disabled' : ''} title="Zurück">
          ${ICONS.chevronLeft}
        </button>
        <div class="browser-title">Quellen</div>
        <button class="icon-btn" data-action="browse-close" title="Schließen">${ICONS.close}</button>
      </div>
      <div class="crumbs" data-scroll="crumbs">${crumbs}</div>
      <div class="browse-list" data-scroll="browse-list">${list}</div>
    </div>`;
}
