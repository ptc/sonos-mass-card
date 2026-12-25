import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseList, buildConfig, fieldsFromConfig, configKey } from '../src/editor-config.ts';

test('parseList', () => {
  assert.deepEqual(parseList('a, b ,, c '), ['a', 'b', 'c']);
  assert.equal(parseList(''), undefined);
  assert.equal(parseList(' , , '), undefined);
  assert.deepEqual(parseList('media_player.beam'), ['media_player.beam']);
});

test('buildConfig: Standardfelder liefern minimale Config', () => {
  const config = buildConfig({
    title: '', showTitle: true, backdrop: true, platformMode: 'default', platformsText: '',
    hideUnavailable: true, entitiesText: '', excludeText: '', compact: false, browseFolders: false,
    playerDropdown: false,
  });
  assert.deepEqual(config, { type: 'custom:sonos-mass-card' });
});

test('buildConfig: alle Felder', () => {
  const config = buildConfig({
    title: '  Wohnzimmer  ',
    showTitle: false,
    backdrop: false,
    platformMode: 'custom',
    platformsText: 'sonos, music_assistant',
    hideUnavailable: false, compact: true, browseFolders: true, playerDropdown: true,
    entitiesText: 'media_player.beam, media_player.roam',
    excludeText: 'media_player.tv',
  });
  assert.deepEqual(config, {
    type: 'custom:sonos-mass-card',
    title: 'Wohnzimmer',
    show_title: false,
    backdrop: false,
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
    title: '', showTitle: true, backdrop: true, platformMode: 'all', platformsText: '',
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

test('buildConfig: showTitle', () => {
  const fields = fieldsFromConfig({ type: 'custom:sonos-mass-card', show_title: false });
  assert.equal(fields.showTitle, false);
  assert.deepEqual(buildConfig(fields), { type: 'custom:sonos-mass-card', show_title: false });
  assert.equal(fieldsFromConfig({ type: 'custom:sonos-mass-card' }).showTitle, true);
});

test('buildConfig: backdrop', () => {
  const fields = fieldsFromConfig({ type: 'custom:sonos-mass-card', backdrop: false });
  assert.equal(fields.backdrop, false);
  assert.deepEqual(buildConfig(fields), { type: 'custom:sonos-mass-card', backdrop: false });
  assert.equal(fieldsFromConfig({ type: 'custom:sonos-mass-card' }).backdrop, true);
});

test('buildConfig: Basis-Config (z. B. names) bleibt bei Editor-Änderungen erhalten', () => {
  const base = { type: 'custom:sonos-mass-card', title: 'Alt', names: { 'media_player.beam': 'Küche' } };
  const fields = fieldsFromConfig(base);
  fields.title = 'Neu';
  const config = buildConfig(fields, base);
  assert.equal(config.title, 'Neu');
  assert.deepEqual(config.names, { 'media_player.beam': 'Küche' });
});

test('buildConfig: Auf Standard zurückgesetzte Felder werden aus der Basis entfernt', () => {
  const base = { type: 'custom:sonos-mass-card', compact: true, title: 'Alt' };
  const fields = fieldsFromConfig(base);
  fields.compact = false;
  fields.title = '';
  const config = buildConfig(fields, base);
  assert.deepEqual(config, { type: 'custom:sonos-mass-card' });
});

test('configKey: Schlüsselreihenfolge ist egal, Werte nicht', () => {
  assert.equal(configKey({ a: 1, b: { x: 1, y: 2 } }), configKey({ b: { y: 2, x: 1 }, a: 1 }));
  assert.notEqual(configKey({ a: 1 }), configKey({ a: 2 }));
  assert.equal(configKey({ a: [1, { b: 2 }] }), configKey({ a: [1, { b: 2 }] }));
});
