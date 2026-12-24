import type { HassEntity } from './types';
import { platformBadge, stateColor, type PlayerInfo } from './ha';
import {
  FEATURES, supports, currentPosition, mediaDuration, formatTime, artworkUrl,
} from './media';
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
