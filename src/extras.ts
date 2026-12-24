import type { Hass } from './types.ts';
import { deviceEntities, type Registry } from './ha.ts';
import { ICONS } from './icons.ts';

export type ExtraDomain = 'switch' | 'number' | 'select';

export interface ExtraEntity {
  entityId: string;
  domain: ExtraDomain;
  label: string;
  icon: string;
  /** switch */
  on?: boolean;
  /** number */
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** select */
  options?: string[];
  current?: string;
}

/** German labels for well-known Sonos translation keys; fallback see below. */
const LABELS: Record<string, string> = {
  night_sound: 'Nachtmodus',
  speech_enhancement: 'Sprachverbesserung',
  surround_enabled: 'Surround',
  subwoofer_enabled: 'Subwoofer',
  loudness: 'Loudness',
  crossfade: 'Crossfade',
  tv_autoplay: 'TV-Autoplay',
  ungroup_on_autoplay: 'Ungruppieren bei Autoplay',
  surround_music_full_volume: 'Surround: volle Lautstärke',
  bass: 'Bass',
  treble: 'Höhen',
  balance: 'Balance',
  audio_delay: 'Audio-Verzögerung',
  sub_gain: 'Subwoofer-Pegel',
  surround_level: 'Surround-Pegel',
  music_surround_level: 'Musik-Surround-Pegel',
};

const ICON_KEYS: Record<string, string> = {
  night_sound: ICONS.moon,
  speech_enhancement: ICONS.microphone,
  surround_enabled: ICONS.speaker,
  subwoofer_enabled: ICONS.speaker,
  loudness: ICONS.volume,
  crossfade: ICONS.shuffle,
  tv_autoplay: ICONS.power,
  ungroup_on_autoplay: ICONS.group,
};

const DOMAIN_ORDER: Record<ExtraDomain, number> = { switch: 0, select: 1, number: 2 };

function prettify(key: string): string {
  if (!key) return '';
  const spaced = key.replace(/_/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function labelFor(registry: Registry, hass: Hass, entityId: string): string {
  const reg = registry.entities.get(entityId);
  const key = reg?.translation_key ?? '';
  const mapped = LABELS[key]
    || reg?.original_name
    || reg?.name
    || (key ? prettify(key) : '');
  return mapped || hass.states[entityId]?.attributes?.friendly_name || entityId;
}

function iconFor(domain: ExtraDomain, key: string): string {
  return ICON_KEYS[key]
    ?? (domain === 'number' ? ICONS.tuner : domain === 'select' ? ICONS.playlist : ICONS.settings);
}

/**
 * Discover context-aware extras (switches/numbers/selects) attached to the
 * same device as the given media player, using the entity registry.
 * This is how Sonos exposes Night Sound, Surround, Speech Enhancement,
 * Loudness, Subwoofer, Bass/Treble etc. – no hardcoded entity ids.
 */
export function discoverExtras(hass: Hass, registry: Registry, mediaPlayerEntityId: string): ExtraEntity[] {
  const extras: ExtraEntity[] = [];
  for (const reg of deviceEntities(registry, mediaPlayerEntityId)) {
    const entityId = reg.entity_id;
    if (entityId === mediaPlayerEntityId) continue;
    const domain = entityId.split('.')[0] as ExtraDomain;
    if (domain !== 'switch' && domain !== 'number' && domain !== 'select') continue;
    const state = hass.states[entityId];
    if (!state || state.state === 'unavailable') continue;

    const key = reg.translation_key ?? '';
    const base = {
      entityId,
      domain,
      label: labelFor(registry, hass, entityId),
      icon: iconFor(domain, key),
    };

    if (domain === 'switch') {
      extras.push({ ...base, on: state.state === 'on' });
    } else if (domain === 'number') {
      const value = Number(state.state);
      extras.push({
        ...base,
        value: Number.isFinite(value) ? value : 0,
        min: typeof state.attributes.min === 'number' ? state.attributes.min : 0,
        max: typeof state.attributes.max === 'number' ? state.attributes.max : 100,
        step: typeof state.attributes.step === 'number' ? state.attributes.step : 1,
        unit: typeof state.attributes.unit_of_measurement === 'string' ? state.attributes.unit_of_measurement : undefined,
      });
    } else {
      const options = Array.isArray(state.attributes.options) ? state.attributes.options as string[] : [];
      if (options.length === 0) continue;
      extras.push({ ...base, options, current: state.state });
    }
  }
  return extras.sort((a, b) =>
    DOMAIN_ORDER[a.domain] - DOMAIN_ORDER[b.domain] || a.label.localeCompare(b.label));
}
