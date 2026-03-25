import { v4 as uuidv4 } from 'uuid';
import { CheckInEvent, CheckInStats } from '../types';
import { ticketHolders, checkInTicketHolder, getRandomUncheckedHolder } from './ticket-holders';
import { TICKET_TYPES } from './party';

// Store recent check-in events (last 100)
const recentCheckIns: CheckInEvent[] = [];
const MAX_RECENT_CHECKINS = 100;

export function generateCheckIn(): CheckInEvent | null {
  const holder = getRandomUncheckedHolder();
  if (!holder) return null;

  const checkedInHolder = checkInTicketHolder(holder.id);
  if (!checkedInHolder) return null;

  const event: CheckInEvent = {
    id: uuidv4(),
    ticketHolderId: checkedInHolder.id,
    ticketHolderName: checkedInHolder.name,
    ticketTypeId: checkedInHolder.ticketTypeId,
    ticketTypeName: checkedInHolder.ticketTypeName,
    ticketTypeColor: checkedInHolder.ticketTypeColor,
    timestamp: checkedInHolder.checkInTime!,
  };

  // Add to recent check-ins
  recentCheckIns.unshift(event);
  if (recentCheckIns.length > MAX_RECENT_CHECKINS) {
    recentCheckIns.pop();
  }

  return event;
}

export function getRecentCheckIns(limit: number = 20): CheckInEvent[] {
  return recentCheckIns.slice(0, limit);
}

export function getCheckInStats(): CheckInStats {
  const stats: CheckInStats = {
    totalTickets: ticketHolders.length,
    checkedIn: ticketHolders.filter((h) => h.checkedIn).length,
    remaining: ticketHolders.filter((h) => !h.checkedIn).length,
    byTicketType: [],
  };

  for (const ticketType of TICKET_TYPES) {
    const typeHolders = ticketHolders.filter((h) => h.ticketTypeId === ticketType.id);
    const checkedIn = typeHolders.filter((h) => h.checkedIn).length;

    stats.byTicketType.push({
      ticketTypeId: ticketType.id,
      ticketTypeName: ticketType.name,
      ticketTypeColor: ticketType.color,
      total: typeHolders.length,
      checkedIn,
      remaining: typeHolders.length - checkedIn,
    });
  }

  return stats;
}

export function searchTicketHolders(query: string, ticketTypeId?: string) {
  let results = ticketHolders;

  if (ticketTypeId) {
    results = results.filter((h) => h.ticketTypeId === ticketTypeId);
  }

  if (query) {
    const lowerQuery = query.toLowerCase();
    results = results.filter(
      (h) =>
        h.name.toLowerCase().includes(lowerQuery) ||
        h.email.toLowerCase().includes(lowerQuery) ||
        h.ticketCode.toLowerCase().includes(lowerQuery)
    );
  }

  return results;
}

export function getAllCheckIns(): CheckInEvent[] {
  return [...recentCheckIns];
}
