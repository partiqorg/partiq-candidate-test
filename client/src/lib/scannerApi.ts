import type { TicketHolder, TicketHoldersResponse, TicketType } from '../types';

export function buildTicketHoldersUrl({
  q,
  ticketTypeId,
  limit,
}: {
  q: string;
  ticketTypeId: string;
  limit: number;
}): string {
  const params = new URLSearchParams({
    checkedIn: 'false',
    limit: String(limit),
  });

  const trimmed = q.trim();
  if (trimmed) params.set('q', trimmed);
  if (ticketTypeId) params.set('ticketType', ticketTypeId);

  return `/api/ticket-holders?${params.toString()}`;
}

export async function fetchTicketTypes(signal?: AbortSignal): Promise<TicketType[]> {
  const response = await fetch('/api/ticket-types', { signal });
  if (!response.ok) {
    throw new Error(`Failed to load ticket types (${response.status})`);
  }

  const data = (await response.json()) as { ticketTypes: TicketType[] };
  return data.ticketTypes;
}

export async function fetchUncheckedTicketHolders(
  params: { q: string; ticketTypeId: string; limit: number },
  signal?: AbortSignal
): Promise<TicketHolder[]> {
  const response = await fetch(buildTicketHoldersUrl(params), { signal });
  if (!response.ok) {
    throw new Error(`Failed to load guests (${response.status})`);
  }

  const data = (await response.json()) as TicketHoldersResponse;
  return data.ticketHolders;
}

export async function checkInTicketHolder(
  ticketHolderId: string
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const response = await fetch(`/api/check-ins/${ticketHolderId}`, { method: 'POST' });
  if (response.ok) return { ok: true };

  let message = `Check-in failed (${response.status})`;
  try {
    const data = (await response.json()) as { error?: string };
    if (data.error) message = data.error;
  } catch {
    // Ignore malformed error responses.
  }
  return { ok: false, status: response.status, message };
}
