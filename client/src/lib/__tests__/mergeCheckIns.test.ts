import { describe, it, expect } from 'vitest';
import { mergeCheckIns } from '../mergeCheckIns';
import type { CheckInEvent } from '../../types';

function makeEvent(id: string, timestamp: string): CheckInEvent {
  return {
    id,
    ticketHolderId: `th-${id}`,
    ticketHolderName: `Guest ${id}`,
    ticketTypeId: 'regular',
    ticketTypeName: 'Regular',
    ticketTypeColor: '#2196F3',
    timestamp,
  };
}

describe('mergeCheckIns', () => {
  it('prepends a single new event', () => {
    const existing = [makeEvent('1', '2026-08-19T10:00:00Z')];
    const incoming = makeEvent('2', '2026-08-19T10:01:00Z');
    const result = mergeCheckIns(existing, incoming);
    expect(result.map((e) => e.id)).toEqual(['2', '1']);
  });

  it('deduplicates by id', () => {
    const existing = [makeEvent('1', '2026-08-19T10:00:00Z')];
    const incoming = makeEvent('1', '2026-08-19T10:00:00Z');
    const result = mergeCheckIns(existing, incoming);
    expect(result).toHaveLength(1);
  });

  it('caps at limit', () => {
    const existing = Array.from({ length: 20 }, (_, i) =>
      makeEvent(`e-${i}`, `2026-08-19T10:${String(i).padStart(2, '0')}:00Z`)
    );
    const incoming = makeEvent('new', '2026-08-19T11:00:00Z');
    const result = mergeCheckIns(existing, incoming, 20);
    expect(result).toHaveLength(20);
    expect(result[0].id).toBe('new');
  });

  it('merges an array of incoming events', () => {
    const existing = [makeEvent('1', '2026-08-19T10:00:00Z')];
    const incoming = [
      makeEvent('2', '2026-08-19T10:02:00Z'),
      makeEvent('3', '2026-08-19T10:01:00Z'),
    ];
    const result = mergeCheckIns(existing, incoming);
    expect(result.map((e) => e.id)).toEqual(['2', '3', '1']);
  });

  it('handles empty existing list', () => {
    const result = mergeCheckIns([], makeEvent('1', '2026-08-19T10:00:00Z'));
    expect(result).toHaveLength(1);
  });

  it('handles empty incoming array', () => {
    const existing = [makeEvent('1', '2026-08-19T10:00:00Z')];
    const result = mergeCheckIns(existing, []);
    expect(result).toEqual(existing);
  });

  it('sorts by timestamp descending (newest first)', () => {
    const existing = [makeEvent('old', '2026-08-19T09:00:00Z')];
    const incoming = [
      makeEvent('mid', '2026-08-19T10:00:00Z'),
      makeEvent('new', '2026-08-19T11:00:00Z'),
    ];
    const result = mergeCheckIns(existing, incoming);
    expect(result.map((e) => e.id)).toEqual(['new', 'mid', 'old']);
  });
});
