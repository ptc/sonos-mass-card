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
  /** null = Quellen-Umschalter, 'direct' =.selected Player direkt browsen */
  source: 'sonos' | 'music_assistant' | 'direct' | null;
  /** Verfügbare Ökosystem-Quellen (für den Umschalter) */
  sources: ('sonos' | 'music_assistant')[];
}

export function initialBrowserState(): BrowserState {
  return { open: false, loading: false, rootTitle: 'Quellen', path: [], items: [], source: null, sources: [] };
}

/**
 * Music Assistant library categories. The MA integration dispatches browsing
 * by media_content_id, so these IDs route to the proper library listings
 * (artists/albums/tracks/playlists/radio/podcasts/audiobooks) on any HA version.
 */
export const MA_LIBRARY: { id: string; type: string; title: string; mediaClass: string }[] = [
  { id: 'artists', type: 'artist', title: 'Interpreten', mediaClass: 'artist' },
  { id: 'albums', type: 'album', title: 'Alben', mediaClass: 'album' },
  { id: 'tracks', type: 'track', title: 'Titel', mediaClass: 'track' },
  { id: 'playlists', type: 'playlist', title: 'Playlists', mediaClass: 'playlist' },
  { id: 'radio', type: 'radio', title: 'Radiosender', mediaClass: 'music' },
  { id: 'podcasts', type: 'podcast', title: 'Podcasts', mediaClass: 'podcast' },
  { id: 'audiobooks', type: 'audiobook', title: 'Hörbücher', mediaClass: 'directory' },
];

/**
 * Kuratierte Wurzel für Music Assistant: genau die Bibliotheks-Kategorien
 * (deutsch betitelt, funktioniert auf jeder HA-Version) – keine Ordner,
 * keine Live-Quellen. Mit `showFolders: true` wird die rohe Wurzel returned.
 */
export function curateMaRoot(items: BrowseItem[], showFolders: boolean): BrowseItem[] {
  if (showFolders) return items;
  return MA_LIBRARY.map((e) => ({
    title: e.title,
    media_class: e.mediaClass,
    media_content_id: e.id,
    media_content_type: e.type,
    can_play: false,
    can_expand: true,
    thumbnail: null,
  }));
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
