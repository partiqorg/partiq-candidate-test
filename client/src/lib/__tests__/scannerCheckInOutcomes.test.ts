import { describe, expect, it } from 'vitest';
import { scannerReducer, type ScannerState } from '../../hooks/useScannerApp';

describe('check-in outcomes', () => {
  it('removes row on conflict response', () => {
    const state: ScannerState = {
      query: '',
      ticketTypeId: '',
      ticketTypes: [],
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
      loading: false,
      error: null,
      notice: null,
      pendingIds: new Set<string>(['th-1']),
      requestSeq: 0,
    };

    const next = scannerReducer(state, { type: 'CHECKIN_CONFLICT', id: 'th-1' });
    expect(next.guests).toHaveLength(0);
    expect(next.error).toBeNull();
  });
});
