import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Activity, Zap, Lock, AlertCircle } from 'lucide-react';
import { StatsDisplay } from '@/components/smartlock/StatsDisplay';
import { ChartsPanel } from '@/components/smartlock/ChartsPanel';
import { ThreadsVisualization } from '@/components/smartlock/ThreadsVisualization';
import { EventLog } from '@/components/smartlock/EventLog';
import { ControlPanel } from '@/components/smartlock/ControlPanel';
import type { SimulationStats } from '../../../server/smartlock';

export default function Dashboard() {
  const [threadCount, setThreadCount] = useState(5);
  const [stats, setStats] = useState<SimulationStats | null>(null);
  const [historyData, setHistoryData] = useState<SimulationStats[]>([]);

  // Procédures tRPC
  const startMutation = trpc.smartlock.start.useMutation();
  const stopMutation = trpc.smartlock.stop.useMutation();
  const resetMutation = trpc.smartlock.reset.useMutation();
  const addThreadsMutation = trpc.smartlock.addThreads.useMutation();
  const setThresholdMutation = trpc.smartlock.setStrategyThreshold.useMutation();
  const statusQuery = trpc.smartlock.getStatus.useQuery();
  const statsQuery = trpc.smartlock.getStats.useQuery(undefined, {
    refetchInterval: statusQuery.data?.isRunning ? 200 : 5000,
  });

  // Mettre à jour les stats
  useEffect(() => {
    if (statsQuery.data) {
      setStats(statsQuery.data);
      setHistoryData((prev) => [...prev.slice(-99), statsQuery.data]);
    }
  }, [statsQuery.data]);

  // Synchroniser le nombre de threads avec le backend
  useEffect(() => {
    if (stats) {
      setThreadCount(stats.totalThreads);
    }
  }, [stats?.totalThreads]);

  const handleStart = async () => {
    try {
      await startMutation.mutateAsync();
      await statusQuery.refetch();
    } catch (error) {
      console.error('Erreur au démarrage:', error);
    }
  };

  const handleStop = async () => {
    try {
      await stopMutation.mutateAsync();
      await statusQuery.refetch();
    } catch (error) {
      console.error('Erreur à l\'arrêt:', error);
    }
  };

  const handleReset = async () => {
    try {
      await resetMutation.mutateAsync();
      setHistoryData([]);
      await statusQuery.refetch();
      await statsQuery.refetch();
    } catch (error) {
      console.error('Erreur à la réinitialisation:', error);
    }
  };

  const handleAddThreads = async (count: number) => {
    await addThreadsMutation.mutateAsync({ count });
    setThreadCount((prev) => prev + count);
  };

  const handleThresholdChange = async (newThreshold: number) => {
    try {
      await setThresholdMutation.mutateAsync({ threshold: newThreshold });
    } catch (error) {
      console.error('Erreur lors du changement de seuil:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 p-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 rounded-lg border border-cyan-500/50">
              <Lock className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">
                Smart-Lock Simulator
              </h1>
              <p className="text-sm text-slate-400">Verrouillage adaptatif selon la charge</p>
            </div>
          </div>
          <Badge
            variant={statusQuery.data?.isRunning ? 'default' : 'secondary'}
            className={`px-3 py-1 ${
              statusQuery.data?.isRunning
                ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                : 'bg-slate-700/50 text-slate-300 border border-slate-600'
            }`}
          >
            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${statusQuery.data?.isRunning ? 'bg-green-400 animate-pulse' : 'bg-slate-500'}`} />
            {statusQuery.data?.isRunning ? 'En cours' : 'Arrêtée'}
          </Badge>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Contrôles */}
        <div className="lg:col-span-1">
          <ControlPanel
            isRunning={statusQuery.data?.isRunning || false}
            onStart={handleStart}
            onStop={handleStop}
            onReset={handleReset}
            onAddThreads={handleAddThreads}
            threadCount={threadCount}
            threshold={statusQuery.data?.threshold || 50}
            onThresholdChange={handleThresholdChange}
          />
        </div>

        {/* Statistiques principales */}
        <div className="lg:col-span-2">
          <StatsDisplay stats={stats} />
        </div>
      </div>

      {/* Graphiques */}
      <div className="mb-6">
        <ChartsPanel historyData={historyData} />
      </div>

      {/* Visualisation des threads et Journal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ThreadsVisualization />
        <EventLog />
      </div>
    </div>
  );
}
