import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEATURES, supports, currentPosition, formatTime, nextRepeatMode, artworkUrl, mediaDuration } from '../src/media.ts';

const entity = (state: string, attributes: Record<string, any>) => ({
  entity_id: 'media_player.x', state, last_changed: '', last_updated: '', attributes,
});

test('supports liest supported_features Bitmask', () => {
  const e = entity('playing', { supported_features: FEATURES.PAUSE | FEATURES.VOLUME_SET | FEATURES.BROWSE_MEDIA });
  assert.equal(supports(e, FEATURES.PAUSE), true);
  assert.equal(supports(e, FEATURES.VOLUME_SET), true);
  assert.equal(supports(e, FEATURES.BROWSE_MEDIA), true);
  assert.equal(supports(e, FEATURES.SEEK), false);
  assert.equal(supports(undefined, FEATURES.PAUSE), false);
  assert.equal(supports(entity('idle', {}), FEATURES.PAUSE), false);
});

test('currentPosition interpoliert nur im playing-Zustand', () => {
  const now = Date.parse('2025-01-01T12:00:10Z');
  const playing = entity('playing', {
    media_position: 30,
    media_position_updated_at: '2025-01-01T12:00:00Z',
  });
  assert.equal(currentPosition(playing, now), 40);

  const paused = entity('paused', {
    media_position: 30,
    media_position_updated_at: '2025-01-01T12:00:00Z',
  });
  assert.equal(currentPosition(paused, now), 30);

  assert.equal(currentPosition(entity('idle', {}), now), 0);
  assert.equal(currentPosition(undefined, now), 0);
});

test('formatTime', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(65), '1:05');
  assert.equal(formatTime(599), '9:59');
  assert.equal(formatTime(3665), '1:01:05');
  assert.equal(formatTime(NaN), '0:00');
  assert.equal(formatTime(-5), '0:00');
});

test('nextRepeatMode Zyklus off -> all -> one -> off', () => {
  assert.equal(nextRepeatMode('off'), 'all');
  assert.equal(nextRepeatMode('all'), 'one');
  assert.equal(nextRepeatMode('one'), 'off');
  assert.equal(nextRepeatMode(undefined), 'off');
});

test('artworkUrl / mediaDuration', () => {
  assert.equal(artworkUrl(entity('playing', { entity_picture: '/api/image.jpg' })), '/api/image.jpg');
  assert.equal(artworkUrl(entity('playing', {})), undefined);
  assert.equal(mediaDuration(entity('playing', { media_duration: 213 })), 213);
  assert.equal(mediaDuration(entity('playing', {})), 0);
});

test('artworkUrl bevorzugt entity_picture_local (MA-Proxy-URL)', () => {
  const e = entity('playing', {
    entity_picture: 'http://192.168.1.3:8095/imageproxy/abc?size=0&fmt=jpg',
    entity_picture_local: '/api/media_player_proxy/media_player.x?token=abc123&cache=def456',
  });
  assert.equal(artworkUrl(e), '/api/media_player_proxy/media_player.x?token=abc123&cache=def456');
});

test('artworkUrl Fallback auf entity_picture ohne lokale Variante', () => {
  const e = entity('playing', { entity_picture: 'http://192.168.1.3:8095/imageproxy/abc' });
  assert.equal(artworkUrl(e), 'http://192.168.1.3:8095/imageproxy/abc');
  const empty = entity('playing', { entity_picture: '/api/image.jpg', entity_picture_local: '' });
  assert.equal(artworkUrl(empty), '/api/image.jpg');
  assert.equal(artworkUrl(undefined), undefined);
});
