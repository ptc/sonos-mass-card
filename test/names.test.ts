import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, displayName, discoverPlayers } from '../src/ha.ts';

test('cleanName entfernt doppelte Woerter', () => {
  assert.equal(cleanName('Schlafzimmer Sonos Lampe Schlafzimmer'), 'Schlafzimmer Sonos Lampe');
  assert.equal(cleanName('Sonos Beam Wohnzimmer Beam Wohnzimmer'), 'Sonos Beam Wohnzimmer');
  assert.equal(cleanName('Beam'), 'Beam');
  assert.equal(cleanName('  Wohnzimmer   Lampe  '), 'Wohnzimmer Lampe');
  assert.equal(cleanName('Wohnzimmer wohnzimmer'), 'Wohnzimmer'); // case-insensitiv
});

const hass = {
  states: {
    'media_player.messy': {
      entity_id: 'media_player.messy', state: 'idle', last_changed: '', last_updated: '',
      attributes: { friendly_name: 'Schlafzimmer Sonos Lampe Schlafzimmer' },
    },
  },
  services: {}, language: 'de', locale: {}, connected: true,
  callService: async () => {}, callWS: async () => [],
};

const registry = {
  entities: new Map([
    ['media_player.messy', { entity_id: 'media_player.messy', platform: 'sonos', device_id: 'dev1' }],
  ]),
  devices: new Map([
    ['dev1', { id: 'dev1', name: 'Sonos Lampe', name_by_user: null }],
  ]),
};

test('displayName waehlt den kuerzesten bereinigten Kandidaten', () => {
  // Device-Name "Sonos Lampe" (11) schlaegt friendly "Schlafzimmer Sonos Lampe" (24)
  assert.equal(displayName(hass as any, registry as any, 'media_player.messy', { type: 'custom:x' }), 'Sonos Lampe');
});

test('displayName: Config-Override hat Vorrang', () => {
  const config = { type: 'custom:x', names: { 'media_player.messy': 'Schlafzimmer' } };
  assert.equal(displayName(hass as any, registry as any, 'media_player.messy', config), 'Schlafzimmer');
});

test('displayName: name_by_user hat bei Gleichstand Vorrang', () => {
  const reg = {
    entities: registry.entities,
    devices: new Map([['dev1', { id: 'dev1', name: 'Sonos Lampe', name_by_user: 'Lampe' }]]),
  };
  assert.equal(displayName(hass as any, reg as any, 'media_player.messy', { type: 'custom:x' }), 'Lampe');
});

test('displayName: Fallback auf friendly_name ohne Device', () => {
  const emptyReg = { entities: new Map(), devices: new Map() };
  assert.equal(
    displayName(hass as any, emptyReg as any, 'media_player.messy', { type: 'custom:x' }),
    'Schlafzimmer Sonos Lampe',
  );
});

test('discoverPlayers uebergibt fullName und bereinigten Namen', () => {
  const players = discoverPlayers(hass as any, { type: 'custom:x' } as any, registry as any);
  assert.equal(players.length, 1);
  assert.equal(players[0].name, 'Sonos Lampe');
  assert.equal(players[0].fullName, 'Schlafzimmer Sonos Lampe Schlafzimmer');
});
