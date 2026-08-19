type ConnectionStatusType = 'connected' | 'reconnecting' | 'offline';

const CONFIG: Record<ConnectionStatusType, { label: string; dotClass: string; textClass: string }> = {
  connected: { label: 'Live', dotClass: 'bg-emerald-400', textClass: 'text-emerald-400' },
  reconnecting: { label: 'Reconnecting…', dotClass: 'bg-amber-400', textClass: 'text-amber-400' },
  offline: { label: 'Offline', dotClass: 'bg-red-400', textClass: 'text-red-400' },
};

export default function ConnectionStatus({ status }: { status: ConnectionStatusType }) {
  const { label, dotClass, textClass } = CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${textClass}`}>
      <span className={`inline-block w-2 h-2 rounded-full ${dotClass} ${status === 'connected' ? 'animate-pulse' : ''}`} />
      {label}
    </span>
  );
}
