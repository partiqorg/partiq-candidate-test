import type { CheckInStats } from '../types';

interface StatsPanelProps {
  stats: CheckInStats | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export default function StatsPanel({ stats, loading, error, onRetry }: StatsPanelProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-4 mt-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-gray-800 rounded-xl p-6 animate-pulse h-28" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 bg-red-900/40 border border-red-700 rounded-xl p-6 text-center">
        <p className="text-red-300 mb-3">Failed to load stats: {error}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-sm font-medium transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const summaryCards = [
    { label: 'Total Tickets', value: stats.totalTickets, color: 'text-white' },
    { label: 'Checked In', value: stats.checkedIn, color: 'text-emerald-400' },
    { label: 'Remaining', value: stats.remaining, color: 'text-amber-400' },
  ];

  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {summaryCards.map((card) => (
          <div key={card.label} className="bg-gray-800 rounded-xl p-6">
            <p className="text-gray-400 text-sm">{card.label}</p>
            <p className={`text-3xl font-bold mt-1 ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-300">By Ticket Type</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {stats.byTicketType.map((tt) => {
            const pct = tt.total > 0 ? (tt.checkedIn / tt.total) * 100 : 0;
            return (
              <div key={tt.ticketTypeId} className="bg-gray-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full"
                      style={{ backgroundColor: tt.ticketTypeColor }}
                    />
                    {tt.ticketTypeName}
                  </span>
                  <span className="text-sm text-gray-400">
                    {tt.checkedIn} / {tt.total}
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: tt.ticketTypeColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
