import type { Hass } from './types.ts';

/** Standard browse_media result item (media_player/browse_media WebSocket API). */
export interface BrowseItem {
  title: string;
  media_class?: string;
  media_content_id: string;
  media_content_type: string;
  can_play: boolean;
  can_expand: boolean;
  thumbnail?: string | null;
  children?: BrowseItem[];
}

export interface BrowsePathEntry {
  id: string;
  type: string;
  title: string;
}

export interface BrowserState {
  open: boolean;
  loading: boolean;
  error?: string;
  rootTitle: string;
  path: BrowsePathEntry[];
  items: BrowseItem[];
}

export function initialBrowserState(): BrowserState {
  return { open: false, loading: false, rootTitle: 'Quellen', path: [], items: [] };
}

/**
 * Browse a media player's media library through the standard WebSocket API.
 * Without `entry` the root level is returned (Sonos: favorites/sources,
 * Music Assistant: library), otherwise the children of the given item.
 */
export async function fetchBrowse(
  hass: Hass,
  entityId: string,
  entry?: { id: string; type: string },
): Promise<BrowseItem> {
  const msg: Record<string, any> = { type: 'media_player/browse_media', entity_id: entityId };
  if (entry) {
    msg.media_content_id = entry.id;
    msg.media_content_type = entry.type;
  }
  return hass.callWS<BrowseItem>(msg);
}
