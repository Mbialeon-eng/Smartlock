/**
 * Smart-Lock Simulation Engine
 * Algorithme adaptatif qui bascule entre SpinLock et Sleep/Wakeup
 * selon la charge du système et la contention.
 */

export type LockStrategy = 'spinlock' | 'sleep';
export type ThreadState = 'idle' | 'waiting' | 'critical' | 'terminated';

export interface ThreadInfo {
  id: number;
  state: ThreadState;
  waitTime: number; // en ms
  entryTime?: number;
  exitTime?: number;
}

export interface SimulationStats {
  totalThreads: number;
  activeThreads: number;
  waitingThreads: number;
  cpuLoad: number; // 0-100
  averageWaitTime: number;
  contentions: number;
  strategyChanges: number;
  wakeups: number;
  spinLockCount: number;
  currentStrategy: LockStrategy;
  timestamp: number;
}

export interface SimulationEvent {
  timestamp: number;
  type: 'lock_acquired' | 'lock_released' | 'strategy_changed' | 'thread_created' | 'thread_terminated' | 'wakeup';
  threadId?: number;
  message: string;
  strategy?: LockStrategy;
}

export class SmartLockSimulation {
  private threads: Map<number, ThreadInfo> = new Map();
  private threadCounter = 0;
  private isRunning = false;
  private lockHeld = false;
  private currentStrategy: LockStrategy = 'spinlock';
  private strategyThreshold = 50; // seuil de charge pour basculer
  private events: SimulationEvent[] = [];
  private stats: SimulationStats;
  private simulationStartTime = Date.now();
  private contentionCounter = 0;
  private strategyChangeCounter = 0;
  private wakeupCounter = 0;
  private spinLockCounter = 0;
  private updateInterval: NodeJS.Timeout | null = null;
  private readonly MAX_EVENTS = 1000;

  constructor() {
    this.stats = this.createEmptyStats();
  }

  private createEmptyStats(): SimulationStats {
    return {
      totalThreads: 0,
      activeThreads: 0,
      waitingThreads: 0,
      cpuLoad: 0,
      averageWaitTime: 0,
      contentions: 0,
      strategyChanges: 0,
      wakeups: 0,
      spinLockCount: 0,
      currentStrategy: 'spinlock',
      timestamp: Date.now(),
    };
  }

  /**
   * Démarre la simulation avec mise à jour périodique
   */
  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.simulationStartTime = Date.now();
    this.addEvent('simulation_started', 'Simulation démarrée', 0);

    // Mise à jour toutes les 100ms
    this.updateInterval = setInterval(() => {
      this.update();
    }, 100);
  }

  /**
   * Arrête la simulation
   */
  public stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.addEvent('simulation_stopped', 'Simulation arrêtée', 0);
  }

  /**
   * Crée un nouveau thread
   */
  public createThread(): number {
    const threadId = ++this.threadCounter;
    this.threads.set(threadId, {
      id: threadId,
      state: 'idle',
      waitTime: 0,
    });
    this.stats.totalThreads++;
    this.addEvent('thread_created', `Thread ${threadId} créé`, threadId);
    return threadId;
  }

  /**
   * Termine un thread
   */
  public terminateThread(threadId: number): void {
    const thread = this.threads.get(threadId);
    if (thread) {
      thread.state = 'terminated';
      thread.exitTime = Date.now();
      this.addEvent('thread_terminated', `Thread ${threadId} terminé`, threadId);
    }
  }

  /**
   * Ajoute un nombre de threads à la simulation
   */
  public addThreads(count: number): void {
    for (let i = 0; i < count; i++) {
      this.createThread();
    }
  }

  /**
   * Définit le seuil de bascule de stratégie
   */
  public setStrategyThreshold(threshold: number): void {
    this.strategyThreshold = Math.max(10, Math.min(100, threshold));
  }

  /**
   * Obtient le seuil actuel
   */
  public getStrategyThreshold(): number {
    return this.strategyThreshold;
  }

  /**
   * Réinitialise la simulation
   */
  public reset(): void {
    this.stop();
    this.threads.clear();
    this.threadCounter = 0;
    this.lockHeld = false;
    this.currentStrategy = 'spinlock';
    this.events = [];
    this.contentionCounter = 0;
    this.strategyChangeCounter = 0;
    this.wakeupCounter = 0;
    this.spinLockCounter = 0;
    this.stats = this.createEmptyStats();
    this.simulationStartTime = Date.now();
  }

  /**
   * Mise à jour périodique de la simulation
   */
  private update(): void {
    if (!this.isRunning) return;

    // Simuler les threads qui demandent le verrou
    this.processThreadRequests();

    // Calculer la charge CPU
    this.calculateCpuLoad();

    // Vérifier et basculer la stratégie si nécessaire
    this.checkAndSwitchStrategy();

    // Mettre à jour les statistiques
    this.updateStats();
  }

  /**
   * Traite les demandes de verrou des threads
   */
  private processThreadRequests(): void {
    const activeThreads = Array.from(this.threads.values()).filter(
      (t) => t.state !== 'terminated'
    );

    for (const thread of activeThreads) {
      // Probabilité qu'un thread demande le verrou
      if (Math.random() < 0.3) {
        if (thread.state === 'idle') {
          thread.state = 'waiting';
          thread.entryTime = Date.now();
          this.contentionCounter++;
        }
      }

      // Si le verrou est libre et le thread attend, l'acquérir
      if (!this.lockHeld && thread.state === 'waiting') {
        this.lockHeld = true;
        thread.state = 'critical';
        thread.waitTime = Date.now() - (thread.entryTime || Date.now());

        if (this.currentStrategy === 'spinlock') {
          this.spinLockCounter++;
          this.addEvent(
            'lock_acquired',
            `Thread ${thread.id} a acquis le verrou (SpinLock) après ${Math.round(thread.waitTime)}ms`,
            thread.id
          );
        } else {
          this.wakeupCounter++;
          this.addEvent(
            'wakeup',
            `Thread ${thread.id} réveillé et a acquis le verrou (Sleep/Wakeup)`,
            thread.id
          );
        }

        // Simuler la section critique (tenir le verrou 50-200ms)
        setTimeout(() => {
          if (this.lockHeld && thread.state === 'critical') {
            this.lockHeld = false;
            thread.state = 'idle';
            this.addEvent('lock_released', `Thread ${thread.id} a libéré le verrou`, thread.id);
          }
        }, 50 + Math.random() * 150);
      }
    }
  }

  /**
   * Calcule la charge CPU simulée
   */
  private calculateCpuLoad(): void {
    const activeThreads = Array.from(this.threads.values()).filter(
      (t) => t.state !== 'terminated'
    );
    const waitingThreads = activeThreads.filter((t) => t.state === 'waiting').length;
    const criticalThreads = activeThreads.filter((t) => t.state === 'critical').length;

    // Charge = (threads en attente + threads en section critique) / threads actifs * 100
    if (activeThreads.length > 0) {
      this.stats.cpuLoad = Math.min(
        100,
        ((waitingThreads + criticalThreads) / activeThreads.length) * 100 +
          Math.random() * 10 // Ajouter du bruit réaliste
      );
    } else {
      this.stats.cpuLoad = 0;
    }
  }

  /**
   * Vérifie et bascule la stratégie si nécessaire
   */
  private checkAndSwitchStrategy(): void {
    const newStrategy = this.stats.cpuLoad > this.strategyThreshold ? 'sleep' : 'spinlock';

    if (newStrategy !== this.currentStrategy) {
      this.currentStrategy = newStrategy;
      this.strategyChangeCounter++;
      const strategyName = newStrategy === 'spinlock' ? 'SpinLock' : 'Sleep/Wakeup';
      this.addEvent(
        'strategy_changed',
        `Basculement vers ${strategyName} (charge: ${Math.round(this.stats.cpuLoad)}%)`,
        0
      );
    }
  }

  /**
   * Met à jour les statistiques
   */
  private updateStats(): void {
    const activeThreads = Array.from(this.threads.values()).filter(
      (t) => t.state !== 'terminated'
    );

    this.stats.activeThreads = activeThreads.length;
    this.stats.waitingThreads = activeThreads.filter((t) => t.state === 'waiting').length;
    this.stats.currentStrategy = this.currentStrategy;
    this.stats.contentions = this.contentionCounter;
    this.stats.strategyChanges = this.strategyChangeCounter;
    this.stats.wakeups = this.wakeupCounter;
    this.stats.spinLockCount = this.spinLockCounter;

    // Calculer le temps d'attente moyen
    const waitTimes = activeThreads
      .filter((t) => t.waitTime > 0)
      .map((t) => t.waitTime);
    this.stats.averageWaitTime =
      waitTimes.length > 0
        ? waitTimes.reduce((a, b) => a + b, 0) / waitTimes.length
        : 0;

    this.stats.timestamp = Date.now();
  }

  /**
   * Ajoute un événement au journal
   */
  private addEvent(
    type: 'simulation_started' | 'simulation_stopped' | 'thread_created' | 'thread_terminated' | 'lock_acquired' | 'lock_released' | 'strategy_changed' | 'wakeup',
    message: string,
    threadId: number,
    strategy?: LockStrategy
  ): void {
    const event: SimulationEvent = {
      timestamp: Date.now(),
      type: type as any,
      threadId: threadId || undefined,
      message,
      strategy,
    };

    this.events.push(event);

    // Limiter la taille du journal
    if (this.events.length > this.MAX_EVENTS) {
      this.events = this.events.slice(-this.MAX_EVENTS);
    }
  }

  /**
   * Obtient les statistiques actuelles
   */
  public getStats(): SimulationStats {
    return { ...this.stats };
  }

  /**
   * Obtient les événements récents
   */
  public getEvents(limit: number = 100): SimulationEvent[] {
    return this.events.slice(-limit);
  }

  /**
   * Obtient les informations des threads
   */
  public getThreads(): ThreadInfo[] {
    return Array.from(this.threads.values());
  }

  /**
   * Obtient l'état d'un thread spécifique
   */
  public getThread(threadId: number): ThreadInfo | undefined {
    return this.threads.get(threadId);
  }

  /**
   * Vérifie si la simulation est en cours
   */
  public isSimulationRunning(): boolean {
    return this.isRunning;
  }

  /**
   * Obtient la stratégie actuelle
   */
  public getCurrentStrategy(): LockStrategy {
    return this.currentStrategy;
  }
}

// Instance globale de la simulation
export const smartLockSimulation = new SmartLockSimulation();
