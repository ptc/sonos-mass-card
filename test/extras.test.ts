import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discoverExtras } from '../src/extras.ts';

const state = (id: string, s: string, attributes: Record<string, any> = {}) => ({
  entity_id: id, state: s, last_changed: '', last_updated: '',
  attributes: { friendly_name: id, ...attributes },
});

const hass = {
  states: {
    'media_player.beam': state('media_player.beam', 'playing'),
    'switch.beam_night_sound': state('switch.beam_night_sound', 'on'),
    'switch.beam_surround': state('switch.beam_surround', 'off'),
    'number.beam_bass': state('number.beam_bass', '2', { min: -10, max: 10, step: 1, unit_of_measurement: 'dB' }),
    'select.beam_mode': state('select.beam_mode', 'music', { options: ['music', 'movie', 'speech'] }),
    'sensor.beam_battery': state('sensor.beam_battery', '80'),
    'switch.other_device': state('switch.other_device', 'on'),
    'switch.beam_disabled': state('switch.beam_disabled', 'off'),
    'switch.beam_gone': state('switch.beam_gone', 'unavailable'),
  },
  services: {}, language: 'de', locale: {}, connected: true,
  callService: async () => {}, callWS: async () => [],
};

const registry = {
  entities: new Map([
    ['media_player.beam', { entity_id: 'media_player.beam', platform: 'sonos', device_id: 'dev1' }],
    ['switch.beam_night_sound', { entity_id: 'switch.beam_night_sound', platform: 'sonos', device_id: 'dev1', translation_key: 'night_sound', original_name: 'Night sound' }],
    ['switch.beam_surround', { entity_id: 'switch.beam_surround', platform: 'sonos', device_id: 'dev1', translation_key: 'surround_enabled', original_name: 'Surround' }],
    ['number.beam_bass', { entity_id: 'number.beam_bass', platform: 'sonos', device_id: 'dev1', translation_key: 'bass', original_name: 'Bass' }],
    ['select.beam_mode', { entity_id: 'select.beam_mode', platform: 'sonos', device_id: 'dev1', original_name: 'Sound mode' }],
    ['sensor.beam_battery', { entity_id: 'sensor.beam_battery', platform: 'sonos', device_id: 'dev1' }],
    ['switch.other_device', { entity_id: 'switch.other_device', platform: 'sonos', device_id: 'dev2', translation_key: 'night_sound' }],
    ['switch.beam_disabled', { entity_id: 'switch.beam_disabled', platform: 'sonos', device_id: 'dev1', disabled_by: 'user' }],
    ['switch.beam_gone', { entity_id: 'switch.beam_gone', platform: 'sonos', device_id: 'dev1' }],
  ]),
  devices: new Map([['dev1', { id: 'dev1', name: 'Beam' }], ['dev2', { id: 'dev2', name: 'Other' }]]),
};

test('Discovery: nur Switches/Numbers/Selects desselben Geraets', () => {
  const extras = discoverExtras(hass as any, registry as any, 'media_player.beam');
  const ids = extras.map((e) => e.entityId);
  assert.ok(ids.includes('switch.beam_night_sound'));
  assert.ok(ids.includes('switch.beam_surround'));
  assert.ok(ids.includes('number.beam_bass'));
  assert.ok(ids.includes('select.beam_mode'));
  assert.ok(!ids.includes('sensor.beam_battery'), 'Sensoren werden ignoriert');
  assert.ok(!ids.includes('switch.other_device'), 'andere Geraete werden ignoriert');
  assert.ok(!ids.includes('switch.beam_disabled'), 'deaktivierte Entitaeten werden ignoriert');
  assert.ok(!ids.includes('switch.beam_gone'), 'unavailable wird ignoriert');
  assert.ok(!ids.includes('media_player.beam'), 'der Player selbst wird ignoriert');
});

test('Labels, Zustaende und Sortierung (Switches zuerst)', () => {
  const extras = discoverExtras(hass as any, registry as any, 'media_player.beam');
  const night = extras.find((e) => e.entityId === 'switch.beam_night_sound')!;
  assert.equal(night.label, 'Nachtmodus');
  assert.equal(night.on, true);
  assert.equal(night.domain, 'switch');

  const bass = extras.find((e) => e.entityId === 'number.beam_bass')!;
  assert.equal(bass.label, 'Bass');
  assert.equal(bass.value, 2);
  assert.equal(bass.min, -10);
  assert.equal(bass.max, 10);
  assert.equal(bass.unit, 'dB');

  const mode = extras.find((e) => e.entityId === 'select.beam_mode')!;
  assert.equal(mode.label, 'Sound mode');
  assert.deepEqual(mode.options, ['music', 'movie', 'speech']);
  assert.equal(mode.current, 'music');

  const domains = extras.map((e) => e.domain);
  assert.deepEqual(domains, [...domains].sort((a, b) => ({ switch: 0, select: 1, number: 2 })[a] - ({ switch: 0, select: 1, number: 2 })[b]));
});

test('Player ohne Geraet oder ohne Extras liefert leere Liste', () => {
  assert.deepEqual(discoverExtras(hass as any, registry as any, 'media_player.unknown'), []);
  const emptyRegistry = { entities: new Map(), devices: new Map() };
  assert.deepEqual(discoverExtras(hass as any, emptyRegistry as any, 'media_player.beam'), []);
});
