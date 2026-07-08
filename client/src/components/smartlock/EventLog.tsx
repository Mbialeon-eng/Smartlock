import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { Lock, Unlock, Zap, AlertCircle } from 'lucide-react';
import type { SimulationEvent } from '../../../../server/smartlock';

export function EventLog() {
  const [events, setEvents] = useState<SimulationEvent[]>([]);
  const eventsQuery = trpc.smartlock.getEvents.useQuery(
    { limit: 100 },
    { refetchInterval: 200 }
  );

  useEffect(() => {
    if (eventsQuery.data) {
      setEvents(eventsQuery.data);
    }
  }, [eventsQuery.data]);

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'lock_acquired':
        return <Lock className="w-4 h-4 text-cyan-400" />;
      case 'lock_released':
        return <Unlock className="w-4 h-4 text-green-400" />;
      case 'strategy_changed':
        return <Zap className="w-4 h-4 text-purple-400" />;
      case 'wakeup':
        return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      default:
        return <AlertCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'lock_acquired':
        return 'border-l-cyan-400';
      case 'lock_released':
        return 'border-l-green-400';
      case 'strategy_changed':
        return 'border-l-purple-400';
      case 'wakeup':
        return 'border-l-yellow-400';
      default:
        return 'border-l-slate-600';
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    });
  };

  return (
    <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur flex flex-col">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-green-400 uppercase tracking-wider">
          Journal d'Événements
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          {events.length} événement(s)
        </p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 font-mono text-xs">
        {events.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            Aucun événement. Démarrez la simulation.
          </div>
        ) : (
          [...events].reverse().map((event, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2 p-2 rounded border-l-2 bg-slate-800/30 ${getEventColor(event.type)}`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {getEventIcon(event.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-slate-300 truncate">
                    {event.message}
                  </span>
                  <span className="text-slate-500 flex-shrink-0">
                    {formatTime(event.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Scroll indicator */}
      {events.length > 0 && (
        <div className="mt-2 pt-2 border-t border-slate-700/50 text-center text-xs text-slate-500">
          ↓ Événements les plus récents en bas ↓
        </div>
      )}
    </Card>
  );
}
