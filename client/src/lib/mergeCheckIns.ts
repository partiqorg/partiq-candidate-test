import type { CheckInEvent } from '../types';

export function mergeCheckIns(
  existing: CheckInEvent[],
  incoming: CheckInEvent | CheckInEvent[],
  limit: number = 20
): CheckInEvent[] {
  const incomingArr = Array.isArray(incoming) ? incoming : [incoming];
  const seen = new Set<string>();
  const merged: CheckInEvent[] = [];

  for (const event of [...incomingArr, ...existing]) {
    if (!seen.has(event.id)) {
      seen.add(event.id);
      merged.push(event);
    }
  }

  merged.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return merged.slice(0, limit);
}
