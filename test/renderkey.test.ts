import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entityKeyData, computeRenderKey } from '../src/renderkey.ts';

const entity = (state: string, attributes: Record<string, any>, lastChanged = '') => ({
  entity_id: 'media_player.x', state, last_changed: lastChanged, last_updated: lastChanged, attributes,
});

const baseInput = () => ({
  title: 'Musik',
  selected: 'media_player.x',
  filter: undefined,
  backdrop: true,
  players: [['media_player.x', 'X', 'playing', 'sonos', '']],
  entity: null,
  browser: null,
  group: null,
  extrasOpen: false,
  extras: null,
});

test('Playing: media_position Aenderungen erzeugen denselben Key', () => {
  const a = entityKeyData(entity('playing', {
    supported_features: 1, media_position: 10, media_position_updated_at: '2025-01-01T10:00:00Z',
  }));
  const b = entityKeyData(entity('playing', {
    supported_features: 1, media_position: 15, media_position_updated_at: '2025-01-01T10:00:05Z',
  }));
  assert.deepEqual(a, b);
  assert.equal(a!.position, undefined);
});

test('Paused: media_position ist Teil des Keys', () => {
  const a = entityKeyData(entity('paused', { media_position: 10 }));
  const b = entityKeyData(entity('paused', { media_position: 20 }));
  assert.notDeepEqual(a, b);
  assert.equal(a!.position, 10);
});

test('last_changed/last_updated sind nicht Teil des Keys', () => {
  const a = entityKeyData(entity('idle', { media_title: 'Song' }, '2025-01-01T10:00:00Z'));
  const b = entityKeyData(entity('idle', { media_title: 'Song' }, '2025-01-01T10:00:01Z'));
  assert.deepEqual(a, b);
});

test('Relevante Aenderungen aendern den Key', () => {
  const base = { ...baseInput(), entity: entityKeyData(entity('paused', { volume_level: 0.5 })) };
  const louder = { ...base, entity: entityKeyData(entity('paused', { volume_level: 0.8 })) };
  assert.notEqual(computeRenderKey(base), computeRenderKey(louder));

  const otherTrack = {
    ...base,
    entity: entityKeyData(entity('paused', { volume_level: 0.5, media_title: 'Anderer Song' })),
  };
  assert.notEqual(computeRenderKey(base), computeRenderKey(otherTrack));
});

test('Gleiche Eingangsdaten -> identischer Key', () => {
  const input = { ...baseInput(), entity: entityKeyData(entity('playing', { media_title: 'Song' })) };
  assert.equal(computeRenderKey(input), computeRenderKey(structuredClone(input)));
});
