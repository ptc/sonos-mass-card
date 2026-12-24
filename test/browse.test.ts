import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchBrowse, initialBrowserState } from '../src/browse.ts';

function mockHass(response: any) {
  const calls: any[] = [];
  const hass = {
    states: {}, services: {}, language: 'de', locale: {}, connected: true,
    callService: async () => {},
    callWS: async (msg: any) => { calls.push(msg); return response; },
  };
  return { hass, calls };
}

test('fetchBrowse Wurzelebene ohne media_content_id', async () => {
  const { hass, calls } = mockHass({ title: 'Sonos', children: [] });
  const result = await fetchBrowse(hass as any, 'media_player.beam');
  assert.deepEqual(calls[0], { type: 'media_player/browse_media', entity_id: 'media_player.beam' });
  assert.equal(result.title, 'Sonos');
});

test('fetchBrowse Kindebene mit media_content_id/type', async () => {
  const { hass, calls } = mockHass({ title: 'Favoriten', children: [] });
  await fetchBrowse(hass as any, 'media_player.beam', { id: 'FV:2', type: 'favorite' });
  assert.deepEqual(calls[0], {
    type: 'media_player/browse_media',
    entity_id: 'media_player.beam',
    media_content_id: 'FV:2',
    media_content_type: 'favorite',
  });
});

test('initialBrowserState', () => {
  const s = initialBrowserState();
  assert.equal(s.open, false);
  assert.equal(s.loading, false);
  assert.deepEqual(s.path, []);
  assert.deepEqual(s.items, []);
});
