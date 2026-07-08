import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SmartLockSimulation } from './smartlock';

describe('SmartLockSimulation', () => {
  let simulation: SmartLockSimulation;

  beforeEach(() => {
    simulation = new SmartLockSimulation();
  });

  describe('Initialization', () => {
    it('should initialize with default values', () => {
      const stats = simulation.getStats();
      expect(stats.totalThreads).toBe(0);
      expect(stats.activeThreads).toBe(0);
      expect(stats.cpuLoad).toBe(0);
      expect(stats.currentStrategy).toBe('spinlock');
    });

    it('should have default threshold of 50', () => {
      expect(simulation.getStrategyThreshold()).toBe(50);
    });
  });

  describe('Thread Management', () => {
    it('should create threads', () => {
      const threadId = simulation.createThread();
      expect(threadId).toBe(1);
      expect(simulation.getStats().totalThreads).toBe(1);
    });

    it('should create multiple threads', () => {
      simulation.addThreads(5);
      expect(simulation.getStats().totalThreads).toBe(5);
      expect(simulation.getThreads().length).toBe(5);
    });

    it('should get thread info', () => {
      const threadId = simulation.createThread();
      const thread = simulation.getThread(threadId);
      expect(thread).toBeDefined();
      expect(thread?.id).toBe(threadId);
      expect(thread?.state).toBe('idle');
    });

    it('should terminate a thread', () => {
      const threadId = simulation.createThread();
      simulation.terminateThread(threadId);
      const thread = simulation.getThread(threadId);
      expect(thread?.state).toBe('terminated');
    });
  });

  describe('Strategy Management', () => {
    it('should set strategy threshold', () => {
      simulation.setStrategyThreshold(75);
      expect(simulation.getStrategyThreshold()).toBe(75);
    });

    it('should clamp threshold to valid range', () => {
      simulation.setStrategyThreshold(5);
      expect(simulation.getStrategyThreshold()).toBe(10);

      simulation.setStrategyThreshold(150);
      expect(simulation.getStrategyThreshold()).toBe(100);
    });

    it('should start with spinlock strategy', () => {
      expect(simulation.getCurrentStrategy()).toBe('spinlock');
    });
  });

  describe('Simulation Control', () => {
    it('should start and stop simulation', () => {
      expect(simulation.isSimulationRunning()).toBe(false);
      simulation.start();
      expect(simulation.isSimulationRunning()).toBe(true);
      simulation.stop();
      expect(simulation.isSimulationRunning()).toBe(false);
    });

    it('should reset simulation', () => {
      simulation.addThreads(5);
      simulation.start();
      simulation.reset();

      expect(simulation.isSimulationRunning()).toBe(false);
      expect(simulation.getStats().totalThreads).toBe(0);
      expect(simulation.getThreads().length).toBe(0);
    });

    it('should not start if already running', () => {
      simulation.start();
      const firstStart = simulation.isSimulationRunning();
      simulation.start();
      const secondStart = simulation.isSimulationRunning();

      expect(firstStart).toBe(true);
      expect(secondStart).toBe(true);
    });
  });

  describe('Statistics', () => {
    it('should calculate stats correctly', async () => {
      simulation.addThreads(3);
      simulation.start();

      // Attendre un peu pour que la simulation s'exécute
      await new Promise((resolve) => setTimeout(resolve, 200));

      const stats = simulation.getStats();
      expect(stats.activeThreads).toBe(3);
      expect(stats.totalThreads).toBe(3);
      expect(stats.timestamp).toBeGreaterThan(0);

      simulation.stop();
    });

    it('should track contentions', async () => {
      simulation.addThreads(2);
      simulation.start();

      await new Promise((resolve) => setTimeout(resolve, 300));

      const stats = simulation.getStats();
      expect(stats.contentions).toBeGreaterThanOrEqual(0);

      simulation.stop();
    });
  });

  describe('Events', () => {
    it('should record events', async () => {
      simulation.addThreads(1);
      simulation.start();

      await new Promise((resolve) => setTimeout(resolve, 100));

      const events = simulation.getEvents();
      expect(events.length).toBeGreaterThan(0);

      simulation.stop();
    });

    it('should limit event history', () => {
      // Créer beaucoup d'événements
      for (let i = 0; i < 1100; i++) {
        simulation.createThread();
      }

      const events = simulation.getEvents(1500);
      expect(events.length).toBeLessThanOrEqual(1000);
    });

    it('should retrieve recent events', async () => {
      simulation.addThreads(2);
      simulation.start();

      await new Promise((resolve) => setTimeout(resolve, 150));

      const events = simulation.getEvents(50);
      expect(events.length).toBeLessThanOrEqual(50);

      simulation.stop();
    });
  });

  describe('CPU Load Calculation', () => {
    it('should calculate cpu load based on threads', async () => {
      simulation.addThreads(5);
      simulation.start();

      await new Promise((resolve) => setTimeout(resolve, 200));

      const stats = simulation.getStats();
      expect(stats.cpuLoad).toBeGreaterThanOrEqual(0);
      expect(stats.cpuLoad).toBeLessThanOrEqual(100);

      simulation.stop();
    });

    it('should have zero load with no threads', () => {
      const stats = simulation.getStats();
      expect(stats.cpuLoad).toBe(0);
    });
  });

  describe('Integration', () => {
    it('should run a complete simulation cycle', async () => {
      // Ajouter des threads
      simulation.addThreads(3);
      expect(simulation.getStats().totalThreads).toBe(3);

      // Démarrer la simulation
      simulation.start();
      expect(simulation.isSimulationRunning()).toBe(true);

      // Attendre un peu
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Vérifier les stats
      const stats = simulation.getStats();
      expect(stats.activeThreads).toBe(3);
      expect(stats.timestamp).toBeGreaterThan(0);

      // Arrêter
      simulation.stop();
      expect(simulation.isSimulationRunning()).toBe(false);

      // Réinitialiser
      simulation.reset();
      expect(simulation.getStats().totalThreads).toBe(0);
    });
  });
});
