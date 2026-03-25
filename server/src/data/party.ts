import { Party, TicketType } from '../types';

export const TICKET_TYPES: TicketType[] = [
  {
    id: 'vip',
    name: 'VIP',
    color: '#FFD700',
    count: 50,
  },
  {
    id: 'early-bird',
    name: 'Early Bird',
    color: '#4CAF50',
    count: 150,
  },
  {
    id: 'regular',
    name: 'Regular',
    color: '#2196F3',
    count: 250,
  },
  {
    id: 'student',
    name: 'Student',
    color: '#9C27B0',
    count: 100,
  },
];

export const PARTY: Party = {
  id: 'party-001',
  name: 'Neon Nights: Summer Edition',
  date: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
  venue: {
    name: 'The Warehouse TLV',
    address: '23 HaYarkon St, Tel Aviv',
  },
  ticketTypes: TICKET_TYPES,
  totalCapacity: TICKET_TYPES.reduce((sum, t) => sum + t.count, 0),
};
