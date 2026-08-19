import { describe, expect, it } from 'vitest';
import { buildTicketHoldersUrl } from '../scannerApi';

describe('buildTicketHoldersUrl', () => {
  it('always includes checkedIn=false and limit', () => {
    expect(buildTicketHoldersUrl({ q: '', ticketTypeId: '', limit: 50 })).toBe(
      '/api/ticket-holders?checkedIn=false&limit=50'
    );
  });

  it('includes q and ticketType when provided', () => {
    expect(buildTicketHoldersUrl({ q: 'ann', ticketTypeId: 'vip', limit: 50 })).toBe(
      '/api/ticket-holders?checkedIn=false&limit=50&q=ann&ticketType=vip'
    );
  });
});
