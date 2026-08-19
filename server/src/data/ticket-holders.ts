import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';
import { TicketHolder } from '../types';
import { TICKET_TYPES } from './party';

function generateTicketCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function generateTicketHolders(): TicketHolder[] {
  const holders: TicketHolder[] = [];

  for (const ticketType of TICKET_TYPES) {
    for (let i = 0; i < ticketType.count; i++) {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();

      holders.push({
        id: uuidv4(),
        name: `${firstName} ${lastName}`,
        email: faker.internet.email({ firstName, lastName }).toLowerCase(),
        ticketTypeId: ticketType.id,
        ticketTypeName: ticketType.name,
        ticketTypeColor: ticketType.color,
        checkedIn: false,
        checkInTime: null,
        ticketCode: generateTicketCode(),
      });
    }
  }

  // Shuffle the array so ticket types are mixed
  return holders.sort(() => Math.random() - 0.5);
}

// Generate once and export
export const ticketHolders: TicketHolder[] = generateTicketHolders();

// Helper to get unchecked ticket holders
export function getUncheckedTicketHolders(): TicketHolder[] {
  return ticketHolders.filter((h) => !h.checkedIn);
}

export function getTicketHolderById(id: string): TicketHolder | null {
  return ticketHolders.find((h) => h.id === id) ?? null;
}

// Helper to check in a ticket holder
export function checkInTicketHolder(id: string): TicketHolder | null {
  const holder = ticketHolders.find((h) => h.id === id);
  if (holder && !holder.checkedIn) {
    holder.checkedIn = true;
    holder.checkInTime = new Date().toISOString();
    return holder;
  }
  return null;
}

// Helper to get a random unchecked ticket holder
export function getRandomUncheckedHolder(): TicketHolder | null {
  const unchecked = getUncheckedTicketHolders();
  if (unchecked.length === 0) return null;
  return unchecked[Math.floor(Math.random() * unchecked.length)];
}
