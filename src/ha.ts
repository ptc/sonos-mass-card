import type { Hass, HassEntity, SonosMassCardConfig } from './types.ts';

export interface EntityRegistryEntry {
  entity_id: string;
  device_id?: string | null;
  platform: string;
  translation_key?: string | null;
  original_name?: string | null;
  name?: string | null;
  disabled_by?: string | null;
  hidden_by?: string | null;
}

export interface DeviceRegistryEntry {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
  model?: string | null;
  model_id?: string | null;
  manufacturer?: string | null;
}

export interface Registry {
  entities: Map<string, EntityRegistryEntry>;
  devices: Map<string, DeviceRegistryEntry>;
}

export interface PlayerInfo {
  entity_id: string;
  name: string;
  /** Originaler friendly_name (für Tooltip). */
  fullName: string;
  state: string;
  platform: string;
  deviceId?: string;
  deviceName?: string;
  model?: string;
  groupMembers: string[];
}

/** Default platforms shown when the user does not configure `platforms`. */
export const DEFAULT_PLATFORMS = ['sonos', 'music_assistant'];

const REGISTRY_TTL_MS = 60_000;
let registryCache: { registry: Registry; fetchedAt: number } | null = null;

/**
 * Load entity + device registry through the standard WebSocket API.
 * Cached for 60 s; falls back to an empty registry on error so the
 * card keeps working (platform filter is then ignored).
 */
export async function loadRegistry(hass: Hass, force = false): Promise<Registry> {
  if (!force && registryCache && Date.now() - registryCache.fetchedAt < REGISTRY_TTL_MS) {
    return registryCache.registry;
  }
  try {
    const [entities, devices] = await Promise.all([
      hass.callWS<EntityRegistryEntry[]>({ type: 'config/entity_registry/list' }),
      hass.callWS<DeviceRegistryEntry[]>({ type: 'config/device_registry/list' }),
    ]);
    const registry: Registry = {
      entities: new Map(entities.map((e) => [e.entity_id, e])),
      devices: new Map(devices.map((d) => [d.id, d])),
    };
    registryCache = { registry, fetchedAt: Date.now() };
    return registry;
  } catch (err) {
    console.warn('sonos-mass-card: registry load failed, using empty registry', err);
    const empty: Registry = { entities: new Map(), devices: new Map() };
    registryCache = { registry: empty, fetchedAt: Date.now() };
    return empty;
  }
}

export function platformOf(registry: Registry, entityId: string): string {
  return registry.entities.get(entityId)?.platform ?? 'unknown';
}

export function deviceOf(registry: Registry, entityId: string): DeviceRegistryEntry | undefined {
  const deviceId = registry.entities.get(entityId)?.device_id;
  return deviceId ? registry.devices.get(deviceId) : undefined;
}

/** All entities attached to the same device as `entityId` (e.g. Sonos option switches). */
export function deviceEntities(registry: Registry, entityId: string): EntityRegistryEntry[] {
  const deviceId = registry.entities.get(entityId)?.device_id;
  if (!deviceId) return [];
  return [...registry.entities.values()].filter((e) => e.device_id === deviceId && !e.disabled_by);
}

function friendlyName(hass: Hass, entityId: string): string {
  return hass.states[entityId]?.attributes?.friendly_name ?? entityId;
}

/**
 * Bereinigt Anzeige-Namen: entfernte doppelte Wörter
 * („Schlafzimmer Sonos Lampe Schlafzimmer“ -> „Schlafzimmer Sonos Lampe“).
 */
export function cleanName(name: string): string {
  const tokens = name.split(/\s+/).filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const token of tokens) {
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(token);
  }
  return out.join(' ') || name;
}

/**
 * Ermittelt den Anzeige-Namen für einen Player:
 * 1. Config-Override (names), 2. sonst der kürzeste bereinigte Kandidat aus
 * Device-Name (name_by_user zuerst) und friendly_name.
 */
export function displayName(
  hass: Hass,
  registry: Registry,
  entityId: string,
  config: SonosMassCardConfig,
): string {
  const override = config.names?.[entityId];
  if (override) return override;

  const device = deviceOf(registry, entityId);
  const candidates: string[] = [];
  if (device?.name_by_user) candidates.push(device.name_by_user);
  if (device?.name) candidates.push(device.name);
  candidates.push(friendlyName(hass, entityId));

  const cleaned = candidates.map(cleanName).filter((c) => c.length > 0);
  // Kürzester Name gewinnt; bei Gleichstand gilt die Reihenfolge der Kandidaten.
  let best = cleaned[0] ?? entityId;
  for (const c of cleaned) {
    if (c.length < best.length) best = c;
  }
  return best;
}

function groupMembersOf(entity: HassEntity | undefined): string[] {
  const members = entity?.attributes?.group_members;
  return Array.isArray(members) ? members : [];
}

/**
 * Discover media players via `hass.states` + entity registry (standard API).
 * Applies the card config filters: entities / exclude / platforms / hide_unavailable.
 */
export function discoverPlayers(hass: Hass, config: SonosMassCardConfig, registry: Registry): PlayerInfo[] {
  const registryAvailable = registry.entities.size > 0;
  const platforms = config.platforms ?? DEFAULT_PLATFORMS;
  const exclude = new Set(config.exclude ?? []);
  const explicit = config.entities;

  let ids: string[];
  if (explicit && explicit.length > 0) {
    ids = explicit.filter((id) => hass.states[id] && id.startsWith('media_player.'));
  } else {
    ids = Object.keys(hass.states).filter((id) => id.startsWith('media_player.'));
  }

  const players: PlayerInfo[] = [];
  for (const entityId of ids) {
    if (exclude.has(entityId)) continue;
    const entity = hass.states[entityId];
    if (!entity) continue;
    if (config.hide_unavailable !== false && entity.state === 'unavailable') continue;

    const platform = platformOf(registry, entityId);
    // Platform filter only applies when the registry could be loaded.
    if (registryAvailable && platforms.length > 0 && !platforms.includes(platform)) continue;

    const device = deviceOf(registry, entityId);
    players.push({
      entity_id: entityId,
      name: displayName(hass, registry, entityId, config),
      fullName: friendlyName(hass, entityId),
      state: entity.state,
      platform,
      deviceId: device?.id,
      deviceName: device?.name_by_user ?? device?.name ?? undefined,
      model: device?.model ?? undefined,
      groupMembers: groupMembersOf(entity),
    });
  }
  return players;
}

/** Check whether a service exists, using the standard `hass.services` structure. */
export function hasService(hass: Hass, domain: string, service: string): boolean {
  return Boolean(hass.services?.[domain]?.[service]);
}

export function stateColor(state: string): string {
  switch (state) {
    case 'playing': return 'var(--smc-playing, #03a9f4)';
    case 'paused': return 'var(--smc-paused, #ffb300)';
    case 'idle': return 'var(--smc-idle, #9e9e9e)';
    case 'off': return 'var(--smc-off, #616161)';
    case 'unavailable': return 'var(--smc-unavailable, #e53935)';
    default: return 'var(--smc-idle, #9e9e9e)';
  }
}

export function platformBadge(platform: string): string {
  switch (platform) {
    case 'sonos': return 'Sonos';
    case 'music_assistant': return 'MA';
    case 'unknown': return '';
    default: return platform;
  }
}
