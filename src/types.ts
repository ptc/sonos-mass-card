/** Minimal type surface of the Home Assistant `hass` object used by this card. */
export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated: string;
}

export interface Hass {
  states: Record<string, HassEntity>;
  callService(domain: string, service: string, data?: Record<string, any>, target?: Record<string, any>): Promise<void>;
  callWS<T = any>(msg: Record<string, any>): Promise<T>;
  services: Record<string, Record<string, any>>;
  language: string;
  locale: Record<string, any>;
  connected: boolean;
}

export interface SonosMassCardConfig {
  type: string;
  title?: string;
  /** Explicit list of media_player entities. Default: auto-discovery. */
  entities?: string[];
  /** Entities to exclude from auto-discovery. */
  exclude?: string[];
  /** Only include players of these integration platforms, e.g. ["sonos", "music_assistant"]. */
  platforms?: string[];
  /** Hide players that are unavailable. Default: true */
  hide_unavailable?: boolean;
  /** Display name overrides: entity_id -> label. */
  names?: Record<string, string>;
  /** Compact layout with roughly half the height. Default: false */
  compact?: boolean;
  /** Show folder browsing in the source browser for Music Assistant players. Default: false */
  browse_folders?: boolean;
  /** Use a header dropdown for player selection instead of the chips row. Default: false */
  player_dropdown?: boolean;
  /** Show the title in the header. Default: true */
  show_title?: boolean;
  /** Show the blurred backdrop behind the card content. Default: true */
  backdrop?: boolean;
}
