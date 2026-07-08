import { Card } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { SimulationStats } from '../../../../server/smartlock';

interface ChartsPanelProps {
  historyData: SimulationStats[];
}

export function ChartsPanel({ historyData }: ChartsPanelProps) {
  // Préparer les données pour les graphiques
  const chartData = historyData.map((stat, idx) => ({
    time: idx,
    cpuLoad: Math.round(stat.cpuLoad),
    waitTime: Math.round(stat.averageWaitTime),
    contentions: stat.contentions,
    threads: stat.activeThreads,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Charge CPU et Threads */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur">
        <h3 className="text-sm font-semibold text-cyan-400 mb-4 uppercase tracking-wider">
          Charge CPU & Threads
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
            <XAxis 
              stroke="rgba(148, 163, 184, 0.5)" 
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="rgba(148, 163, 184, 0.5)"
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(34, 211, 238, 0.3)',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Legend 
              wrapperStyle={{ color: '#94a3b8' }}
              iconType="line"
            />
            <Line 
              type="monotone" 
              dataKey="cpuLoad" 
              stroke="#06b6d4" 
              dot={false}
              strokeWidth={2}
              name="Charge CPU (%)"
              isAnimationActive={false}
            />
            <Line 
              type="monotone" 
              dataKey="threads" 
              stroke="#10b981" 
              dot={false}
              strokeWidth={2}
              name="Threads actifs"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Temps d'attente et Contentions */}
      <Card className="p-4 bg-slate-900/50 border-slate-700/50 backdrop-blur">
        <h3 className="text-sm font-semibold text-green-400 mb-4 uppercase tracking-wider">
          Temps d'attente & Contentions
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
            <XAxis 
              stroke="rgba(148, 163, 184, 0.5)"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="rgba(148, 163, 184, 0.5)"
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(34, 211, 238, 0.3)',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Legend 
              wrapperStyle={{ color: '#94a3b8' }}
              iconType="line"
            />
            <Line 
              type="monotone" 
              dataKey="waitTime" 
              stroke="#10b981" 
              dot={false}
              strokeWidth={2}
              name="Temps moyen (ms)"
              isAnimationActive={false}
            />
            <Line 
              type="monotone" 
              dataKey="contentions" 
              stroke="#f59e0b" 
              dot={false}
              strokeWidth={2}
              name="Contentions"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
