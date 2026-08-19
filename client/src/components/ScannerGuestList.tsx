import type { TicketHolder } from '../types';

interface ScannerGuestListProps {
  guests: TicketHolder[];
  loading: boolean;
  error: string | null;
  query: string;
  ticketTypeId: string;
  pendingIds: Set<string>;
  onCheckIn: (ticketHolderId: string) => void;
}

export default function ScannerGuestList({
  guests,
  loading,
  error,
  query,
  ticketTypeId,
  pendingIds,
  onCheckIn,
}: ScannerGuestListProps) {
  if (loading) return <p className="text-gray-400">Loading guests...</p>;
  if (error) return <p className="text-red-400">{error}</p>;
  if (guests.length === 0 && !query && !ticketTypeId) {
    return <p className="text-emerald-400">All guests checked in</p>;
  }
  if (guests.length === 0) return <p className="text-gray-400">No matching guests</p>;

  return (
    <div className="space-y-2">
      {guests.map((guest) => {
        const pending = pendingIds.has(guest.id);
        return (
          <div
            key={guest.id}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 flex items-center gap-3"
          >
            <span
              className="inline-block w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: guest.ticketTypeColor }}
            />
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate">{guest.name}</p>
              <p className="text-sm text-gray-400 truncate">{guest.ticketTypeName}</p>
            </div>
            <button
              disabled={pending}
              onClick={() => onCheckIn(guest.id)}
              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {pending ? 'Checking in...' : 'Check in'}
            </button>
          </div>
        );
      })}
    </div>
  );
}
