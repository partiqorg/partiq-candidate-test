import assert from 'node:assert/strict';
import { ticketHolders, getTicketHolderById } from '../data/ticket-holders';

const holder = ticketHolders[0];
assert.ok(holder, 'expected at least one generated ticket holder');

const found = getTicketHolderById(holder.id);
assert.equal(found?.id, holder.id);

const missing = getTicketHolderById('does-not-exist');
assert.equal(missing, null);

console.log('ticket-holders.getTicketHolderById: ok');
