import type { HassEntity } from './types.ts';

/**
 * Render-relevant data of the selected media player.
 * Deliberately EXCLUDES frequently changing fields (last_changed, last_updated,
 * media_position_updated_at) and – while playing – media_position, because the
 * 1 s ticker updates the seekbar directly without a full re-render.
 */
export interface RenderKeyEntity {
  state: string;
  supportedFeatures: number;
  mediaTitle?: string;
  mediaArtist?: string;
  mediaAlbum?: string;
  source?: string;
  picture?: string;
  volume?: number;
  muted?: boolean;
  shuffle?: boolean;
  repeat?: string;
  duration?: number;
  groupMembers?: string;
  position?: number;
}

export function entityKeyData(entity: HassEntity | undefined): RenderKeyEntity | null {
  if (!entity) return null;
  const a = entity.attributes ?? {};
  return {
    state: entity.state,
    supportedFeatures: (a.supported_features as number) ?? 0,
    mediaTitle: a.media_title,
    mediaArtist: a.media_artist,
    mediaAlbum: a.media_album_name,
    source: a.app_name ?? a.source,
    picture: a.entity_picture_local ?? a.entity_picture,
    volume: a.volume_level,
    muted: a.is_volume_muted,
    shuffle: a.shuffle,
    repeat: a.repeat,
    duration: a.media_duration,
    groupMembers: Array.isArray(a.group_members) ? a.group_members.join(',') : undefined,
    position: entity.state === 'playing' ? undefined : a.media_position,
  };
}

export interface RenderKeyInput {
  title: string;
  selected: string | undefined;
  filter: string | undefined;
  backdrop: boolean;
  /** [entity_id, name, state, platform, groupMembers] */
  players: string[][];
  entity: RenderKeyEntity | null;
  browser: unknown;
  group: unknown;
  extrasOpen: boolean;
  extras: unknown;
}

/** Stable serialization of everything the views consume. */
export function computeRenderKey(input: RenderKeyInput): string {
  return JSON.stringify(input);
}
