import assert from 'node:assert/strict';
import { ticketHolders } from '../data/ticket-holders';
import { checkInTicketHolderById, getRecentCheckIns } from '../data/generator';

const unchecked = ticketHolders.find((h) => !h.checkedIn);
assert.ok(unchecked, 'expected at least one unchecked ticket holder');

const event = checkInTicketHolderById(unchecked.id);
assert.ok(event, 'expected a CheckInEvent for an unchecked holder');
assert.equal(event!.ticketHolderId, unchecked.id);
assert.equal(event!.ticketTypeId, unchecked.ticketTypeId);
assert.equal(event!.ticketTypeName, unchecked.ticketTypeName);
assert.equal(event!.ticketTypeColor, unchecked.ticketTypeColor);
assert.ok(unchecked.checkedIn, 'holder should be marked checked in');
assert.ok(unchecked.checkInTime, 'holder should have checkInTime');
assert.equal(event!.timestamp, unchecked.checkInTime);

const recent = getRecentCheckIns(5);
assert.ok(recent.some((e) => e.id === event!.id), 'event should be present in recent check-ins');

const again = checkInTicketHolderById(unchecked.id);
assert.equal(again, null);

console.log('generator.checkInTicketHolderById: ok');
