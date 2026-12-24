import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discoverPlayers, hasService, platformBadge } from '../src/ha.ts';

const entity = (id, state, name, extra = {}) => ({
  entity_id: id, state, last_changed: '', last_updated: '',
  attributes: { friendly_name: name, ...extra },
});

const hass = {
  states: {
    'media_player.beam': entity('media_player.beam', 'playing', 'Beam', { group_members: ['media_player.beam', 'media_player.roam'] }),
    'media_player.roam': entity('media_player.roam', 'paused', 'Roam'),
    'media_player.mass_wohnzimmer': entity('media_player.mass_wohnzimmer', 'idle', 'MA Wohnzimmer'),
    'media_player.tv': entity('media_player.tv', 'on', 'TV'),
    'media_player.alt': entity('media_player.alt', 'unavailable', 'Alter Player'),
  },
  services: { media_player: { join: {}, unjoin: {}, play_media: {} }, sonos: { join: {}, unjoin: {} } },
  language: 'de', locale: {}, connected: true,
  callService: async () => {}, callWS: async () => [],
};

const registry = {
  entities: new Map([
    ['media_player.beam', { entity_id: 'media_player.beam', platform: 'sonos', device_id: 'dev1' }],
    ['media_player.roam', { entity_id: 'media_player.roam', platform: 'sonos', device_id: 'dev2' }],
    ['media_player.mass_wohnzimmer', { entity_id: 'media_player.mass_wohnzimmer', platform: 'music_assistant', device_id: 'dev3' }],
    ['media_player.tv', { entity_id: 'media_player.tv', platform: 'androidtv', device_id: 'dev4' }],
    ['media_player.alt', { entity_id: 'media_player.alt', platform: 'sonos', device_id: 'dev5' }],
  ]),
  devices: new Map([
    ['dev1', { id: 'dev1', name: 'Beam', model: 'Sonos Beam Gen2', manufacturer: 'Sonos' }],
  ]),
};

const baseConfig = { type: 'custom:sonos-mass-card' };

test('Default: nur sonos/music_assistant, unavailable ausgeblendet', () => {
  const players = discoverPlayers(hass, baseConfig, registry);
  const ids = players.map((p) => p.entity_id).sort();
  assert.deepEqual(ids, ['media_player.beam', 'media_player.mass_wohnzimmer', 'media_player.roam']);
  const beam = players.find((p) => p.entity_id === 'media_player.beam');
  assert.equal(beam.platform, 'sonos');
  assert.equal(beam.model, 'Sonos Beam Gen2');
  assert.deepEqual(beam.groupMembers, ['media_player.beam', 'media_player.roam']);
});

test('platforms: [] zeigt alle Plattformen', () => {
  const players = discoverPlayers(hass, { ...baseConfig, platforms: [] }, registry);
  assert.ok(players.some((p) => p.entity_id === 'media_player.tv'));
});

test('explizite entities + exclude', () => {
  const players = discoverPlayers(hass, { ...baseConfig, entities: ['media_player.beam', 'media_player.tv', 'media_player.gibtsnicht'], exclude: ['media_player.tv'] }, registry);
  assert.deepEqual(players.map((p) => p.entity_id), ['media_player.beam']);
});

test('Plattform-Filter wird ohne Registry ignoriert (Fallback)', () => {
  const emptyRegistry = { entities: new Map(), devices: new Map() };
  const players = discoverPlayers(hass, baseConfig, emptyRegistry);
  assert.ok(players.some((p) => p.entity_id === 'media_player.tv'));
  assert.equal(players.find((p) => p.entity_id === 'media_player.beam').platform, 'unknown');
});

test('hide_unavailable: false zeigt unavailable Player', () => {
  const players = discoverPlayers(hass, { ...baseConfig, hide_unavailable: false }, registry);
  assert.ok(players.some((p) => p.entity_id === 'media_player.alt'));
});

test('hasService / platformBadge', () => {
  assert.equal(hasService(hass, 'media_player', 'join'), true);
  assert.equal(hasService(hass, 'media_player', 'gibtsnicht'), false);
  assert.equal(platformBadge('sonos'), 'Sonos');
  assert.equal(platformBadge('music_assistant'), 'MA');
  assert.equal(platformBadge('unknown'), '');
});
