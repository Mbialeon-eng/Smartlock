import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { Activity, AlertCircle, CheckCircle2, Zap } from 'lucide-react';
import type { ThreadInfo } from '../../../../server/smartlock';

export function ThreadsVisualization() {
  const [threads, setThreads] = useState<ThreadInfo[]>([]);
  const threadsQuery = trpc.smartlock.getThreads.useQuery(undefined, {
    refetchInterval: 200,
  });

  useEffect(() => {
    if (threadsQuery.data) {
      setThreads(threadsQuery.data);
    }
  }, [threadsQuery.data]);

  const getStateColor = (state: string) => {
    switch (state) {
      case 'idle':
        return 'bg-slate-700/50 text-slate-300 border-slate-600';
      case 'waiting':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
      case 'critical':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'terminated':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      default:
        return 'bg-slate-700/50 text-slate-300 border-slate-600';
    }
  };

  const getStateIcon = (state: string) => {
    switch (state) {
      case 'idle':
        return <Activity className="w-4 h-4" />;
      case 'waiting':
        return <AlertCircle className="w-4 h-4" />;
      case 'critical':
        return <Zap className="w-4 h-4" />;
      case 'terminated':
        return <CheckCircle2 className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getStateLabel = (state: string) => {
    switch (state) {
      case 'idle':
        return 'Inactif';
      case 'waiting':
        return 'En attente';
      case 'critical':
        return 'Section critique';
      case 'terminated':
        return 'Terminé';
      default:
        return state;
    }
  };

  const activeThreads = threads.filter((t) => t.state !== 'terminated');
  const waitingThreads = threads.filter((t) => t.state === 'waiting');
  const criticalThreads = threads.filter((t) => t.state === 'critical');

  return (
    <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">
          Visualisation des Threads
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          {activeThreads.length} actifs • {waitingThreads.length} en attente • {criticalThreads.length} en section critique
        </p>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {threads.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            Aucun thread créé. Utilisez les contrôles pour en ajouter.
          </div>
        ) : (
          threads.map((thread) => (
            <div
              key={thread.id}
              className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${getStateColor(thread.state)}`}
            >
              <div className="flex items-center gap-3 flex-1">
                <div className="flex-shrink-0">
                  {getStateIcon(thread.state)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-sm font-semibold">
                    Thread {thread.id}
                  </div>
                  <div className="text-xs opacity-75">
                    {getStateLabel(thread.state)}
                  </div>
                </div>
              </div>
              {thread.waitTime > 0 && (
                <div className="text-xs font-mono text-right flex-shrink-0">
                  {Math.round(thread.waitTime)}ms
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Légende */}
      <div className="mt-4 pt-4 border-t border-slate-700/50 grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-slate-400" />
          <span className="text-slate-400">Inactif</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-yellow-400" />
          <span className="text-slate-400">En attente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400" />
          <span className="text-slate-400">Section critique</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-400" />
          <span className="text-slate-400">Terminé</span>
        </div>
      </div>
    </Card>
  );
}
