import ScannerGuestList from './ScannerGuestList';
import ScannerSearchControls from './ScannerSearchControls';
import { useScannerApp } from '../hooks/useScannerApp';

export default function ScannerApp() {
  const {
    query,
    ticketTypeId,
    ticketTypes,
    guests,
    loading,
    error,
    notice,
    pendingIds,
    setQuery,
    setTicketTypeId,
    retry,
    dismissNotice,
    checkInGuest,
  } = useScannerApp();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold">Scanner App</h1>
      <p className="text-gray-400 mt-2">Tap a guest to mark their check-in.</p>

      <div className="mt-6 space-y-4">
        <ScannerSearchControls
          query={query}
          ticketTypeId={ticketTypeId}
          ticketTypes={ticketTypes}
          onQueryChange={setQuery}
          onTicketTypeChange={setTicketTypeId}
        />

        {notice && (
          <div className="flex items-center justify-between bg-amber-900/40 border border-amber-700 text-amber-200 rounded-lg px-3 py-2 text-sm">
            <span>{notice}</span>
            <button onClick={dismissNotice} className="text-amber-100 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between bg-red-900/40 border border-red-700 text-red-200 rounded-lg px-3 py-2 text-sm">
            <span>{error}</span>
            <button onClick={retry} className="text-red-100 hover:text-white">
              Try again
            </button>
          </div>
        )}

        <ScannerGuestList
          guests={guests}
          loading={loading}
          error={error}
          query={query}
          ticketTypeId={ticketTypeId}
          pendingIds={pendingIds}
          onCheckIn={(ticketHolderId) => {
            void checkInGuest(ticketHolderId);
          }}
        />
      </div>
    </div>
  );
}
