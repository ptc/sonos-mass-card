import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeGroups, groupOf, groupMemberLists } from '../src/groups.ts';

test('Sonos-Stil: jedes Mitglied listet die ganze Gruppe', () => {
  const lists = new Map([
    ['media_player.a', ['media_player.a', 'media_player.b']],
    ['media_player.b', ['media_player.a', 'media_player.b']],
  ]);
  const groups = computeGroups(lists);
  assert.equal(groups.size, 1);
  assert.deepEqual([...groups.values()][0], ['media_player.a', 'media_player.b']);
});

test('MA-Stil: nur der Leader listet Mitglieder', () => {
  const lists = new Map([
    ['media_player.leader', ['media_player.leader', 'media_player.m1', 'media_player.m2']],
  ]);
  const groups = computeGroups(lists);
  assert.equal(groups.size, 1);
  assert.deepEqual([...groups.values()][0], ['media_player.leader', 'media_player.m1', 'media_player.m2']);
});

test('Zwei getrennte Gruppen', () => {
  const lists = new Map([
    ['media_player.a', ['media_player.a', 'media_player.b']],
    ['media_player.x', ['media_player.x', 'media_player.y']],
  ]);
  const groups = computeGroups(lists);
  assert.equal(groups.size, 2);
  assert.deepEqual(groupOf(groups, 'media_player.b'), ['media_player.a', 'media_player.b']);
  assert.deepEqual(groupOf(groups, 'media_player.y'), ['media_player.x', 'media_player.y']);
});

test('Ueberlappende Listen werden verschmolzen', () => {
  const lists = new Map([
    ['media_player.a', ['media_player.a', 'media_player.b']],
    ['media_player.b', ['media_player.b', 'media_player.c']],
  ]);
  const groups = computeGroups(lists);
  assert.equal(groups.size, 1);
  assert.deepEqual([...groups.values()][0], ['media_player.a', 'media_player.b', 'media_player.c']);
});

test('Einzelplayer ohne Gruppe', () => {
  const lists = new Map([
    ['media_player.a', ['media_player.a']],
    ['media_player.b', []],
  ]);
  const groups = computeGroups(lists);
  assert.equal(groups.size, 0);
  assert.equal(groupOf(groups, 'media_player.a'), undefined);
});

test('groupMemberLists liest nur media_player mit group_members', () => {
  const states = {
    'media_player.a': { entity_id: 'media_player.a', state: 'playing', attributes: { group_members: ['media_player.a', 'media_player.b'] }, last_changed: '', last_updated: '' },
    'media_player.b': { entity_id: 'media_player.b', state: 'idle', attributes: {}, last_changed: '', last_updated: '' },
    'sensor.temp': { entity_id: 'sensor.temp', state: '20', attributes: { group_members: ['x'] }, last_changed: '', last_updated: '' },
  };
  const lists = groupMemberLists(states as any);
  assert.equal(lists.size, 1);
  assert.deepEqual(lists.get('media_player.a'), ['media_player.a', 'media_player.b']);
});
