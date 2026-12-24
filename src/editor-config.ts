import type { SonosMassCardConfig } from './types.ts';

export interface EditorFields {
  title: string;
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

/** Build the card config from editor fields, omitting empty/default values. */
export function buildConfig(fields: EditorFields): SonosMassCardConfig {
  const config: SonosMassCardConfig = { type: 'custom:sonos-mass-card' };
  const title = fields.title.trim();
  if (title) config.title = title;
  if (fields.platformMode === 'all') {
    config.platforms = [];
  } else if (fields.platformMode === 'custom') {
    const list = parseList(fields.platformsText);
    if (list) config.platforms = list;
  }
  if (!fields.hideUnavailable) config.hide_unavailable = false;
  if (fields.compact) config.compact = true;
  if (fields.browseFolders) config.browse_folders = true;
  if (fields.playerDropdown) config.player_dropdown = true;
  const entities = parseList(fields.entitiesText);
  if (entities) config.entities = entities;
  const exclude = parseList(fields.excludeText);
  if (exclude) config.exclude = exclude;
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
