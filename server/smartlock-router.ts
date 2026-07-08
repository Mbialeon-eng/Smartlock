/**
 * tRPC Router pour SmartLock
 * Expose les procédures de contrôle et d'observation de la simulation
 */

import { z } from 'zod';
import { publicProcedure, router } from './_core/trpc';
import { smartLockSimulation } from './smartlock';

export const smartLockRouter = router({
  /**
   * Démarre la simulation
   */
  start: publicProcedure.mutation(() => {
    smartLockSimulation.start();
    return { success: true, message: 'Simulation démarrée' };
  }),

  /**
   * Arrête la simulation
   */
  stop: publicProcedure.mutation(() => {
    smartLockSimulation.stop();
    return { success: true, message: 'Simulation arrêtée' };
  }),

  /**
   * Réinitialise la simulation
   */
  reset: publicProcedure.mutation(() => {
    smartLockSimulation.reset();
    return { success: true, message: 'Simulation réinitialisée' };
  }),

  /**
   * Ajoute des threads à la simulation
   */
  addThreads: publicProcedure
    .input(z.object({ count: z.number().int().min(1).max(100) }))
    .mutation(({ input }) => {
      smartLockSimulation.addThreads(input.count);
      return {
        success: true,
        message: `${input.count} thread(s) ajouté(s)`,
        totalThreads: smartLockSimulation.getStats().totalThreads,
      };
    }),

  /**
   * Termine un thread spécifique
   */
  terminateThread: publicProcedure
    .input(z.object({ threadId: z.number().int().positive() }))
    .mutation(({ input }) => {
      smartLockSimulation.terminateThread(input.threadId);
      return { success: true, message: `Thread ${input.threadId} terminé` };
    }),

  /**
   * Définit le seuil de bascule de stratégie
   */
  setStrategyThreshold: publicProcedure
    .input(z.object({ threshold: z.number().int().min(10).max(100) }))
    .mutation(({ input }) => {
      smartLockSimulation.setStrategyThreshold(input.threshold);
      return {
        success: true,
        message: `Seuil défini à ${input.threshold}%`,
        threshold: smartLockSimulation.getStrategyThreshold(),
      };
    }),

  /**
   * Obtient les statistiques actuelles (polling)
   */
  getStats: publicProcedure.query(() => {
    return smartLockSimulation.getStats();
  }),

  /**
   * Obtient les événements récents
   */
  getEvents: publicProcedure
    .input(z.object({ limit: z.number().int().min(1).max(500).optional() }).optional())
    .query(({ input }) => {
      return smartLockSimulation.getEvents(input?.limit || 100);
    }),

  /**
   * Obtient la liste des threads
   */
  getThreads: publicProcedure.query(() => {
    return smartLockSimulation.getThreads();
  }),

  /**
   * Obtient les informations d'un thread spécifique
   */
  getThread: publicProcedure
    .input(z.object({ threadId: z.number().int().positive() }))
    .query(({ input }) => {
      return smartLockSimulation.getThread(input.threadId);
    }),

  /**
   * Obtient l'état global de la simulation
   */
  getStatus: publicProcedure.query(() => {
    const stats = smartLockSimulation.getStats();
    return {
      isRunning: smartLockSimulation.isSimulationRunning(),
      strategy: smartLockSimulation.getCurrentStrategy(),
      threshold: smartLockSimulation.getStrategyThreshold(),
      stats,
    };
  }),
});
