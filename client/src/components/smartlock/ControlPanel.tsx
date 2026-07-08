import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';

interface ControlPanelProps {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  onAddThreads: (count: number) => void;
  threadCount: number;
  threshold: number;
  onThresholdChange: (threshold: number) => void;
}

export function ControlPanel({
  isRunning,
  onStart,
  onStop,
  onReset,
  onAddThreads,
  threadCount,
  threshold,
  onThresholdChange,
}: ControlPanelProps) {
  return (
    <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur">
      <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-4">
        Contrôles
      </h3>

      {/* Boutons de contrôle */}
      <div className="space-y-2 mb-6">
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={isRunning ? onStop : onStart}
            className={`w-full ${
              isRunning
                ? 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/50'
                : 'bg-green-600/20 hover:bg-green-600/30 text-green-400 border border-green-500/50'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Arrêter
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Démarrer
              </>
            )}
          </Button>
          <Button
            onClick={onReset}
            className="w-full bg-slate-700/20 hover:bg-slate-700/30 text-slate-300 border border-slate-600/50"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Réinitialiser
          </Button>
        </div>
      </div>

      {/* Gestion des threads */}
      <div className="mb-6 p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
        <p className="text-xs text-slate-400 uppercase tracking-wider mb-3">
          Threads ({threadCount})
        </p>
        <div className="grid grid-cols-3 gap-2">
          <Button
            onClick={() => onAddThreads(1)}
            size="sm"
            className="bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 border border-cyan-500/50"
          >
            <Plus className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => onAddThreads(5)}
            size="sm"
            className="bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 border border-cyan-500/50"
          >
            +5
          </Button>
          <Button
            onClick={() => onAddThreads(10)}
            size="sm"
            className="bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 border border-cyan-500/50"
          >
            +10
          </Button>
        </div>
      </div>

      {/* Seuil de bascule */}
      <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-slate-400 uppercase tracking-wider">
            Seuil de bascule
          </p>
          <span className="text-sm font-mono font-bold text-green-400">
            {threshold}%
          </span>
        </div>
        <Slider
          value={[threshold]}
          onValueChange={(value) => onThresholdChange(value[0])}
          min={10}
          max={100}
          step={5}
          className="w-full"
        />
        <p className="text-xs text-slate-500 mt-2">
          Charge CPU pour basculer vers Sleep/Wakeup
        </p>
      </div>

      {/* Légende des stratégies */}
      <div className="mt-6 pt-4 border-t border-slate-700/50 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 mt-1 flex-shrink-0" />
          <div>
            <p className="font-semibold text-cyan-400">SpinLock</p>
            <p className="text-slate-500">Charge faible - attente active</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 mt-1 flex-shrink-0" />
          <div>
            <p className="font-semibold text-green-400">Sleep/Wakeup</p>
            <p className="text-slate-500">Charge élevée - mise en veille</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
