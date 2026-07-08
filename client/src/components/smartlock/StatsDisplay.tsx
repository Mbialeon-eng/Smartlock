import { Card } from '@/components/ui/card';
import { Activity, Zap, AlertCircle, TrendingUp } from 'lucide-react';
import type { SimulationStats } from '../../../../server/smartlock';

interface StatsDisplayProps {
  stats: SimulationStats | null;
}

export function StatsDisplay({ stats }: StatsDisplayProps) {
  if (!stats) {
    return (
      <Card className="p-6 bg-slate-900/50 border-slate-700/50 backdrop-blur">
        <div className="text-slate-400">Chargement des statistiques...</div>
      </Card>
    );
  }

  const strategyColor = stats.currentStrategy === 'spinlock' 
    ? 'text-cyan-400' 
    : 'text-green-400';
  
  const strategyBg = stats.currentStrategy === 'spinlock'
    ? 'bg-cyan-500/10 border-cyan-500/30'
    : 'bg-green-500/10 border-green-500/30';

  const cpuLoadColor = 
    stats.cpuLoad < 33 ? 'text-green-400' :
    stats.cpuLoad < 66 ? 'text-yellow-400' :
    'text-red-400';

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Charge CPU */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur hover:border-slate-600/50 transition-colors">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Charge CPU</p>
            <p className={`text-2xl font-bold mt-2 ${cpuLoadColor}`}>
              {Math.round(stats.cpuLoad)}%
            </p>
          </div>
          <Activity className={`w-5 h-5 ${cpuLoadColor}`} />
        </div>
        <div className="mt-3 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all ${cpuLoadColor.replace('text-', 'bg-')}`}
            style={{ width: `${stats.cpuLoad}%` }}
          />
        </div>
      </Card>

      {/* Threads en attente */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur hover:border-slate-600/50 transition-colors">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Threads en attente</p>
            <p className="text-2xl font-bold mt-2 text-cyan-400">
              {stats.waitingThreads}/{stats.activeThreads}
            </p>
          </div>
          <AlertCircle className="w-5 h-5 text-cyan-400" />
        </div>
        <p className="text-xs text-slate-500 mt-2">
          {stats.activeThreads} threads actifs
        </p>
      </Card>

      {/* Stratégie actuelle */}
      <Card className={`p-4 backdrop-blur border transition-colors ${strategyBg}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Stratégie</p>
            <p className={`text-2xl font-bold mt-2 ${strategyColor}`}>
              {stats.currentStrategy === 'spinlock' ? 'SpinLock' : 'Sleep/Wakeup'}
            </p>
          </div>
          <Zap className={`w-5 h-5 ${strategyColor}`} />
        </div>
      </Card>

      {/* Temps d'attente moyen */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur hover:border-slate-600/50 transition-colors">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Temps moyen</p>
            <p className="text-2xl font-bold mt-2 text-green-400">
              {Math.round(stats.averageWaitTime)}ms
            </p>
          </div>
          <TrendingUp className="w-5 h-5 text-green-400" />
        </div>
      </Card>

      {/* Contentions */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur hover:border-slate-600/50 transition-colors">
        <p className="text-xs text-slate-400 uppercase tracking-wider">Contentions</p>
        <p className="text-2xl font-bold mt-2 text-orange-400">{stats.contentions}</p>
        <p className="text-xs text-slate-500 mt-2">Demandes de verrou</p>
      </Card>

      {/* Changements de stratégie */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur hover:border-slate-600/50 transition-colors">
        <p className="text-xs text-slate-400 uppercase tracking-wider">Changements</p>
        <p className="text-2xl font-bold mt-2 text-purple-400">{stats.strategyChanges}</p>
        <p className="text-xs text-slate-500 mt-2">Basculements de stratégie</p>
      </Card>

      {/* SpinLocks */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur hover:border-slate-600/50 transition-colors">
        <p className="text-xs text-slate-400 uppercase tracking-wider">SpinLocks</p>
        <p className="text-2xl font-bold mt-2 text-cyan-400">{stats.spinLockCount}</p>
        <p className="text-xs text-slate-500 mt-2">Acquisitions actives</p>
      </Card>

      {/* Réveils */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur hover:border-slate-600/50 transition-colors">
        <p className="text-xs text-slate-400 uppercase tracking-wider">Réveils</p>
        <p className="text-2xl font-bold mt-2 text-green-400">{stats.wakeups}</p>
        <p className="text-xs text-slate-500 mt-2">Threads réveillés</p>
      </Card>
    </div>
  );
}
