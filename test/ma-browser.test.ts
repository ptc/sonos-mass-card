import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curateMaRoot, MA_LIBRARY, type BrowseItem } from '../src/browse.ts';

const item = (id: string, type: string, title: string, extra: Partial<BrowseItem> = {}): BrowseItem => ({
  title, media_content_id: id, media_content_type: type,
  can_play: false, can_expand: true, ...extra,
});

const noisyRoot: BrowseItem[] = [
  item('media-source://media/Musik', 'audio/mpeg', 'Medienordner'),
  item('someserver://folder/123', 'folder', 'Musikdateien'),
  item('artists', 'artist', 'Artists'),
  item('live://bt', 'music', 'Bluetooth', { can_play: true, can_expand: false }),
];

test('curateMaRoot liefert genau die 7 Bibliotheks-Kategorien (Eingabe wird ignoriert)', () => {
  const result = curateMaRoot(noisyRoot, false);
  assert.equal(result.length, 7);
  assert.deepEqual(result.map((i) => i.media_content_id), MA_LIBRARY.map((e) => e.id));
  assert.deepEqual(result.map((i) => i.title), ['Interpreten', 'Alben', 'Titel', 'Playlists', 'Radiosender', 'Podcasts', 'Hörbücher']);
  assert.ok(result.every((i) => i.can_expand && !i.can_play));
  // Kein Ordner-Lärm, keine Live-Quellen, keine Duplikate aus der Eingabe
  const ids = result.map((i) => i.media_content_id);
  assert.ok(!ids.some((id) => id.startsWith('media-source://')));
  assert.ok(!ids.includes('someserver://folder/123'));
  assert.ok(!ids.includes('live://bt'));
});

test('curateMaRoot mit showFolders=true reicht die rohe Wurzel durch', () => {
  const result = curateMaRoot(noisyRoot, true);
  assert.deepEqual(result, noisyRoot);
});

test('MA_LIBRARY IDs routen auf die MA-Library-Listings', () => {
  assert.deepEqual(MA_LIBRARY.map((e) => e.id), ['artists', 'albums', 'tracks', 'playlists', 'radio', 'podcasts', 'audiobooks']);
});
