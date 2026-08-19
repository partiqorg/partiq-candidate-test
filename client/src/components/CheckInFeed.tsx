import type { CheckInEvent } from '../types';

interface CheckInFeedProps {
  checkIns: CheckInEvent[];
  error: string | null;
}

export default function CheckInFeed({ checkIns, error }: CheckInFeedProps) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-300">Recent Check-ins</h2>

      {error && checkIns.length === 0 && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {checkIns.length === 0 && !error && (
        <p className="text-sm text-gray-500">Waiting for check-ins…</p>
      )}

      <div className="space-y-2">
        {checkIns.map((event) => (
          <div
            key={event.id}
            className="flex items-center gap-3 bg-gray-800 rounded-lg px-4 py-3"
          >
            <span
              className="inline-block w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: event.ticketTypeColor }}
            />
            <div className="flex-1 min-w-0">
              <span className="font-medium truncate block">{event.ticketHolderName}</span>
            </div>
            <span
              className="text-sm font-medium shrink-0"
              style={{ color: event.ticketTypeColor }}
            >
              {event.ticketTypeName}
            </span>
            <span className="text-sm text-gray-500 shrink-0">
              {new Date(event.timestamp).toLocaleTimeString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
