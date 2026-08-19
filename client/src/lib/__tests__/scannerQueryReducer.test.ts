import { describe, expect, it } from 'vitest';
import { scannerReducer, type ScannerState } from '../../hooks/useScannerApp';

const baseState: ScannerState = {
  query: '',
  ticketTypeId: '',
  ticketTypes: [],
  guests: [],
  loading: false,
  error: null,
  notice: null,
  pendingIds: new Set<string>(),
  requestSeq: 0,
};

describe('scannerReducer', () => {
  it('starts row pending on CHECKIN_REQUEST', () => {
    const next = scannerReducer(baseState, { type: 'CHECKIN_REQUEST', id: 'th-1' });
    expect(next.pendingIds.has('th-1')).toBe(true);
  });

  it('removes guest on CHECKIN_SUCCESS', () => {
    const seeded: ScannerState = {
      ...baseState,
      guests: [
        {
          id: 'th-1',
          name: 'A',
          email: 'a@example.com',
          ticketTypeId: 'vip',
          ticketTypeName: 'VIP',
          ticketTypeColor: '#FFD700',
          checkedIn: false,
          checkInTime: null,
          ticketCode: 'CODE',
        },
      ],
      pendingIds: new Set<string>(['th-1']),
    };
    const next = scannerReducer(seeded, { type: 'CHECKIN_SUCCESS', id: 'th-1' });
    expect(next.guests).toHaveLength(0);
  });
});
