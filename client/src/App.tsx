import { useFetchWithRetry } from './hooks/useFetchWithRetry';
import { useLiveDashboard } from './hooks/useLiveDashboard';
import type { AppRoute, Party } from './types';
import StatsPanel from './components/StatsPanel';
import CheckInFeed from './components/CheckInFeed';
import ConnectionStatus from './components/ConnectionStatus';
import ScannerApp from './components/ScannerApp';

export function getAppRoute(pathname: string): AppRoute {
  return pathname === '/scanner' ? 'scanner' : 'dashboard';
}

export default function App() {
  const route = getAppRoute(window.location.pathname);
  if (route === 'scanner') {
    return <ScannerApp />;
  }

  const { data: party } = useFetchWithRetry<Party>('/api/party');
  const {
    stats,
    statsLoading,
    statsError,
    refetchStats,
    checkIns,
    checkInsError,
    connectionStatus,
  } = useLiveDashboard();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <header className="flex items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold">{party?.name ?? 'partiq Dashboard'}</h1>
          {party && (
            <p className="text-gray-400 mt-1">
              {party.venue.name} &middot; {new Date(party.date).toLocaleDateString()}
            </p>
          )}
        </div>
        <div className="ml-auto">
          <ConnectionStatus status={connectionStatus} />
        </div>
      </header>

      <StatsPanel
        stats={stats}
        loading={statsLoading && !stats}
        error={!stats ? statsError : null}
        onRetry={refetchStats}
      />

      <div className="mt-6">
        <CheckInFeed checkIns={checkIns} error={checkInsError} />
      </div>
    </div>
  );
}
