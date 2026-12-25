import type { SonosMassCardConfig } from './types.ts';

export interface EditorFields {
  title: string;
  showTitle: boolean;
  backdrop: boolean;
  platformMode: 'default' | 'all' | 'custom';
  platformsText: string;
  hideUnavailable: boolean;
  entitiesText: string;
  excludeText: string;
  compact: boolean;
  browseFolders: boolean;
  playerDropdown: boolean;
}

/** Parse a comma-separated list; returns undefined for empty input. */
export function parseList(value: string): string[] | undefined {
  const items = value.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
  return items.length > 0 ? items : undefined;
}

/** Stable JSON representation (sorted keys) for config comparison. */
export function configKey(config: unknown): string {
  if (config === null || typeof config !== 'object') return JSON.stringify(config) ?? 'undefined';
  if (Array.isArray(config)) return `[${config.map((item) => configKey(item)).join(',')}]`;
  const record = config as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${configKey(record[key])}`).join(',')}}`;
}

/**
 * Build the card config from editor fields, omitting empty/default values.
 * When `base` is given, unknown keys (e.g. `names`) are preserved and keys that
 * returned to their default value are removed from the config.
 */
export function buildConfig(fields: EditorFields, base?: SonosMassCardConfig): SonosMassCardConfig {
  const config: SonosMassCardConfig = { ...(base ?? {}), type: 'custom:sonos-mass-card' };
  const title = fields.title.trim();
  if (title) config.title = title; else delete config.title;
  if (!fields.showTitle) config.show_title = false; else delete config.show_title;
  if (!fields.backdrop) config.backdrop = false; else delete config.backdrop;
  if (fields.platformMode === 'all') {
    config.platforms = [];
  } else if (fields.platformMode === 'custom') {
    const list = parseList(fields.platformsText);
    if (list) config.platforms = list; else delete config.platforms;
  } else {
    delete config.platforms;
  }
  if (!fields.hideUnavailable) config.hide_unavailable = false; else delete config.hide_unavailable;
  if (fields.compact) config.compact = true; else delete config.compact;
  if (fields.browseFolders) config.browse_folders = true; else delete config.browse_folders;
  if (fields.playerDropdown) config.player_dropdown = true; else delete config.player_dropdown;
  const entities = parseList(fields.entitiesText);
  if (entities) config.entities = entities; else delete config.entities;
  const exclude = parseList(fields.excludeText);
  if (exclude) config.exclude = exclude; else delete config.exclude;
  return config;
}

/** Derive editor fields from an existing config. */
export function fieldsFromConfig(config: SonosMassCardConfig): EditorFields {
  let platformMode: EditorFields['platformMode'] = 'default';
  if (config.platforms) {
    platformMode = config.platforms.length === 0 ? 'all' : 'custom';
  }
  return {
    title: config.title ?? '',
    showTitle: config.show_title !== false,
    backdrop: config.backdrop !== false,
    platformMode,
    platformsText: (config.platforms ?? []).join(', '),
    hideUnavailable: config.hide_unavailable !== false,
    entitiesText: (config.entities ?? []).join(', '),
    excludeText: (config.exclude ?? []).join(', '),
    compact: config.compact === true,
    browseFolders: config.browse_folders === true,
    playerDropdown: config.player_dropdown === true,
  };
}
