import type { TicketType } from '../types';

interface ScannerSearchControlsProps {
  query: string;
  ticketTypeId: string;
  ticketTypes: TicketType[];
  onQueryChange: (query: string) => void;
  onTicketTypeChange: (ticketTypeId: string) => void;
}

export default function ScannerSearchControls({
  query,
  ticketTypeId,
  ticketTypes,
  onQueryChange,
  onTicketTypeChange,
}: ScannerSearchControlsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px] gap-3">
      <input
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search guest by name..."
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 outline-none focus:border-blue-500"
      />

      <select
        value={ticketTypeId}
        onChange={(event) => onTicketTypeChange(event.target.value)}
        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 outline-none focus:border-blue-500"
      >
        <option value="">All ticket types</option>
        {ticketTypes.map((ticketType) => (
          <option key={ticketType.id} value={ticketType.id}>
            {ticketType.name}
          </option>
        ))}
      </select>
    </div>
  );
}
