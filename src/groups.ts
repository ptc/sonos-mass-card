import type { Hass } from './types.ts';
import { hasService } from './ha.ts';
import { FEATURES, supports } from './media.ts';
import type { HassEntity } from './types.ts';

/**
 * Compute speaker groups as connected components from the standard
 * `group_members` attributes. Works for both Sonos (every member lists the
 * whole group) and Music Assistant (leader and synced members list the group).
 *
 * Returns a map of deterministic group key (smallest entity_id) -> member ids.
 * Only groups with more than one member are included.
 */
export function computeGroups(memberLists: ReadonlyMap<string, string[]>): Map<string, string[]> {
  const parent = new Map<string, string>();
  const ids = new Set<string>();

  const find = (x: string): string => {
    let root = x;
    while (parent.has(root)) root = parent.get(root)!;
    let cur = x;
    while (parent.has(cur)) {
      const next = parent.get(cur)!;
      parent.set(cur, root);
      cur = next;
    }
    return root;
  };

  for (const [entityId, members] of memberLists) {
    ids.add(entityId);
    for (const m of members) {
      if (m === entityId) continue;
      ids.add(m);
      const ra = find(entityId);
      const rb = find(m);
      if (ra !== rb) parent.set(ra, rb);
    }
  }

  const byRoot = new Map<string, string[]>();
  for (const id of ids) {
    const root = find(id);
    const arr = byRoot.get(root) ?? [];
    arr.push(id);
    byRoot.set(root, arr);
  }

  const result = new Map<string, string[]>();
  for (const members of byRoot.values()) {
    if (members.length > 1) {
      members.sort();
      result.set(members[0], members);
    }
  }
  return result;
}

/** Find the group (member ids) containing `entityId`, if any. */
export function groupOf(groups: Map<string, string[]>, entityId: string): string[] | undefined {
  for (const members of groups.values()) {
    if (members.includes(entityId)) return members;
  }
  return undefined;
}

/** Build the memberLists input from hass states (standard group_members attribute). */
export function groupMemberLists(states: Record<string, HassEntity>): Map<string, string[]> {
  const lists = new Map<string, string[]>();
  for (const [entityId, entity] of Object.entries(states)) {
    if (!entityId.startsWith('media_player.')) continue;
    const members = entity.attributes?.group_members;
    if (Array.isArray(members) && members.length > 0) {
      lists.set(entityId, members.filter((m): m is string => typeof m === 'string'));
    }
  }
  return lists;
}

export function canJoin(hass: Hass, entity: HassEntity | undefined): boolean {
  return hasService(hass, 'media_player', 'join') && supports(entity, FEATURES.GROUPING);
}

export function canUnjoin(hass: Hass, entity: HassEntity | undefined): boolean {
  return hasService(hass, 'media_player', 'unjoin') && supports(entity, FEATURES.GROUPING);
}

/** Join `members` under `leader` via the standard media_player.join service. */
export async function joinPlayers(hass: Hass, leader: string, members: string[]): Promise<void> {
  await hass.callService('media_player', 'join', { group_members: members }, { entity_id: leader });
}

/** Remove a player from its group via the standard media_player.unjoin service. */
export async function unjoinPlayer(hass: Hass, entityId: string): Promise<void> {
  await hass.callService('media_player', 'unjoin', {}, { entity_id: entityId });
}
