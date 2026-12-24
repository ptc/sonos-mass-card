import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseList, buildConfig, fieldsFromConfig } from '../src/editor-config.ts';

test('parseList', () => {
  assert.deepEqual(parseList('a, b ,, c '), ['a', 'b', 'c']);
  assert.equal(parseList(''), undefined);
  assert.equal(parseList(' , , '), undefined);
  assert.deepEqual(parseList('media_player.beam'), ['media_player.beam']);
});

test('buildConfig: Standardfelder liefern minimale Config', () => {
  const config = buildConfig({
    title: '', platformMode: 'default', platformsText: '',
    hideUnavailable: true, entitiesText: '', excludeText: '', compact: false, browseFolders: false,
    playerDropdown: false,
  });
  assert.deepEqual(config, { type: 'custom:sonos-mass-card' });
});

test('buildConfig: alle Felder', () => {
  const config = buildConfig({
    title: '  Wohnzimmer  ',
    platformMode: 'custom',
    platformsText: 'sonos, music_assistant',
    hideUnavailable: false, compact: true, browseFolders: true, playerDropdown: true,
    entitiesText: 'media_player.beam, media_player.roam',
    excludeText: 'media_player.tv',
  });
  assert.deepEqual(config, {
    type: 'custom:sonos-mass-card',
    title: 'Wohnzimmer',
    platforms: ['sonos', 'music_assistant'],
    hide_unavailable: false,
    compact: true,
    browse_folders: true,
    player_dropdown: true,
    entities: ['media_player.beam', 'media_player.roam'],
    exclude: ['media_player.tv'],
  });
});

test('buildConfig: platformMode all -> platforms: []', () => {
  const config = buildConfig({
    title: '', platformMode: 'all', platformsText: '',
    hideUnavailable: true, entitiesText: '', excludeText: '', compact: false, browseFolders: false,
    playerDropdown: false,
  });
  assert.deepEqual(config.platforms, []);
});

test('fieldsFromConfig Rundreise', () => {
  const original = {
    type: 'custom:sonos-mass-card',
    title: 'Musik',
    platforms: ['sonos'],
    hide_unavailable: false,
    entities: ['media_player.beam'],
    exclude: ['media_player.tv'],
  };
  const fields = fieldsFromConfig(original);
  assert.equal(fields.platformMode, 'custom');
  assert.equal(fields.platformsText, 'sonos');
  assert.equal(fields.hideUnavailable, false);
  const rebuilt = buildConfig(fields);
  assert.deepEqual(rebuilt, original);
});

test('fieldsFromConfig: platforms [] bedeutet alle', () => {
  const fields = fieldsFromConfig({ type: 'custom:sonos-mass-card', platforms: [] });
  assert.equal(fields.platformMode, 'all');
});

test('fieldsFromConfig: compact Rundreise', () => {
  const fields = fieldsFromConfig({ type: 'custom:sonos-mass-card', compact: true });
  assert.equal(fields.compact, true);
  assert.deepEqual(buildConfig(fields), { type: 'custom:sonos-mass-card', compact: true });
  assert.equal(fieldsFromConfig({ type: 'custom:sonos-mass-card' }).compact, false);
});

test('buildConfig: browseFolders', () => {
  const fields = fieldsFromConfig({ type: 'custom:sonos-mass-card', browse_folders: true });
  assert.equal(fields.browseFolders, true);
  assert.deepEqual(buildConfig(fields), { type: 'custom:sonos-mass-card', browse_folders: true });
  assert.equal(fieldsFromConfig({ type: 'custom:sonos-mass-card' }).browseFolders, false);
});

test('buildConfig: playerDropdown', () => {
  const fields = fieldsFromConfig({ type: 'custom:sonos-mass-card', player_dropdown: true });
  assert.equal(fields.playerDropdown, true);
  assert.deepEqual(buildConfig(fields), { type: 'custom:sonos-mass-card', player_dropdown: true });
  assert.equal(fieldsFromConfig({ type: 'custom:sonos-mass-card' }).playerDropdown, false);
});
