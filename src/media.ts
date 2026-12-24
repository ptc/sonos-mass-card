import type { HassEntity } from './types.ts';

/** Standard media_player supported_features bitmask (Home Assistant constants). */
export const FEATURES = {
  PAUSE: 1,
  SEEK: 2,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  PREVIOUS_TRACK: 16,
  NEXT_TRACK: 32,
  TURN_ON: 128,
  TURN_OFF: 256,
  PLAY_MEDIA: 512,
  VOLUME_STEP: 1024,
  SELECT_SOURCE: 2048,
  STOP: 4096,
  PLAY: 16384,
  SHUFFLE_SET: 32768,
  SELECT_SOUND_MODE: 65536,
  BROWSE_MEDIA: 131072,
  REPEAT_SET: 262144,
  GROUPING: 524288,
} as const;

export function supports(entity: HassEntity | undefined, feature: number): boolean {
  if (!entity) return false;
  return (((entity.attributes?.supported_features as number) ?? 0) & feature) !== 0;
}

/**
 * Current playback position in seconds, interpolated from the standard
 * attributes media_position / media_position_updated_at while playing.
 */
export function currentPosition(entity: HassEntity | undefined, now = Date.now()): number {
  if (!entity) return 0;
  const pos = entity.attributes?.media_position;
  if (typeof pos !== 'number') return 0;
  if (entity.state !== 'playing') return pos;
  const updatedAt = Date.parse(entity.attributes?.media_position_updated_at ?? '');
  if (Number.isNaN(updatedAt)) return pos;
  return pos + Math.max(0, (now - updatedAt) / 1000);
}

export function mediaDuration(entity: HassEntity | undefined): number {
  const duration = entity?.attributes?.media_duration;
  return typeof duration === 'number' ? duration : 0;
}

/** Format seconds as m:ss (or h:mm:ss for >= 1 h). */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return h > 0 ? `${h}:${mm}:${String(s).padStart(2, '0')}` : `${mm}:${String(s).padStart(2, '0')}`;
}

export type RepeatMode = 'off' | 'all' | 'one';

/** Cycle repeat mode: off -> all -> one -> off. */
export function nextRepeatMode(current: string | undefined): RepeatMode {
  switch (current) {
    case 'off': return 'all';
    case 'all': return 'one';
    default: return 'off';
  }
}

/**
 * Resolve the artwork URL. Prefers `entity_picture_local` – HA generates this
 * same-origin proxy URL (with token + cache buster) for remote pictures like
 * the Music Assistant imageproxy. Absolute external URLs (http://192.168.x.x:8095)
 * are blocked by browsers on HTTPS pages (mixed content) or unreachable remotely,
 * which is why MA players showed no cover while Sonos players (whose
 * entity_picture already is a proxy URL) worked.
 */
export function artworkUrl(entity: HassEntity | undefined): string | undefined {
  if (!entity) return undefined;
  const attrs = entity.attributes ?? {};
  const local = attrs.entity_picture_local;
  if (typeof local === 'string' && local.length > 0) return local;
  const picture = attrs.entity_picture;
  return typeof picture === 'string' && picture.length > 0 ? picture : undefined;
}
