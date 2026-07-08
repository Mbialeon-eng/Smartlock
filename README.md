# Smart-Lock Simulator — Verrouillage Adaptatif selon la Charge

Une application professionnelle de simulation et visualisation d'un verrou adaptatif qui bascule automatiquement entre **SpinLock** (attente active) et **Sleep/Wakeup** (mise en veille) selon la charge du système.

## Fonctionnalités

### Moteur de Simulation
- **Algorithme adaptatif** : Bascule automatique entre SpinLock et Sleep/Wakeup selon la charge CPU
- **Gestion des threads** : Création, gestion d'état et terminaison de threads virtuels
- **Statistiques en temps réel** : Calcul de la charge CPU, temps d'attente, contentions, réveils
- **Journal d'événements** : Enregistrement horodaté de tous les événements de verrouillage

### Interface Utilisateur
- **Dashboard moderne** : Affichage en temps réel des métriques principales
- **Graphiques dynamiques** : Courbes d'évolution de la charge CPU, temps d'attente et contentions
- **Visualisation des threads** : État de chaque thread (inactif, en attente, section critique, terminé)
- **Contrôles interactifs** : Démarrage/arrêt, ajout de threads, réglage du seuil de bascule
- **Thème dark mode cyberpunk** : Fond sombre avec accents néon cyan et vert

## Installation

### Prérequis
- Node.js 18+ et pnpm 10+
- Windows 10+ (pour l'exécutable .exe)

### Développement

```bash
# Cloner ou extraire le projet
cd smartlock

# Installer les dépendances
pnpm install

# Démarrer le serveur de développement
pnpm run dev

# Dans un autre terminal, lancer l'interface web
# L'application sera accessible à http://localhost:3000
```

### Build et Packaging

```bash
# Compiler l'application
pnpm run build

# Packager en .exe Windows
pnpm run pack:electron

# L'exécutable sera généré dans dist/
```

## Utilisation

### Démarrage de la Simulation

1. **Ajouter des threads** : Cliquez sur les boutons `+1`, `+5` ou `+10` pour créer des threads virtuels
2. **Démarrer la simulation** : Cliquez sur le bouton vert `Démarrer`
3. **Observer les métriques** : Consultez le dashboard pour voir la charge CPU, les threads en attente et la stratégie active

### Contrôles Avancés

- **Seuil de bascule** : Réglez le curseur pour définir à quel pourcentage de charge CPU basculer vers Sleep/Wakeup (par défaut 50%)
- **Réinitialiser** : Cliquez sur `Réinitialiser` pour effacer tous les threads et réinitialiser les statistiques
- **Journal d'événements** : Consultez le journal pour voir tous les événements de verrouillage en détail

## 🏗️ Architecture

### Backend (Node.js + TypeScript)

```
server/
├── smartlock.ts          # Moteur de simulation principal
├── smartlock-router.ts   # Procédures tRPC pour contrôler la simulation
├── smartlock.test.ts     # Tests unitaires (21 tests)
└── routers.ts            # Intégration dans le routeur principal
```

**Moteur SmartLock** :
- Gestion des threads virtuels avec états (idle, waiting, critical, terminated)
- Calcul de la charge CPU basée sur le nombre de threads en attente et en section critique
- Algorithme adaptatif qui bascule automatiquement entre SpinLock et Sleep/Wakeup
- Système de statistiques complètes (temps d'attente, contentions, réveils, etc.)

### Frontend (React + TypeScript + Tailwind CSS)

```
client/src/
├── pages/
│   └── Dashboard.tsx                    # Page principale
├── components/smartlock/
│   ├── StatsDisplay.tsx                 # Affichage des métriques
│   ├── ChartsPanel.tsx                  # Graphiques Recharts
│   ├── ThreadsVisualization.tsx         # Visualisation des threads
│   ├── EventLog.tsx                     # Journal d'événements
│   └── ControlPanel.tsx                 # Contrôles de simulation
└── lib/trpc.ts                          # Client tRPC
```

### Packaging (Electron)

```
electron/
├── main.ts               # Processus principal Electron
└── preload.ts            # Script de préchargement sécurisé
```

## Métriques Affichées

| Métrique | Description |
|----------|-------------|
| **Charge CPU** | Pourcentage de charge simulée (0-100%) |
| **Threads en attente** | Nombre de threads attendant le verrou |
| **Stratégie** | Stratégie actuelle (SpinLock ou Sleep/Wakeup) |
| **Temps moyen** | Temps d'attente moyen en ms |
| **Contentions** | Nombre total de demandes de verrou |
| **Changements** | Nombre de basculements entre stratégies |
| **SpinLocks** | Nombre d'acquisitions en mode SpinLock |
| **Réveils** | Nombre de threads réveillés en mode Sleep/Wakeup |

## Tests

```bash
# Exécuter les tests unitaires
pnpm run test

# Résultats : 21 tests passés
# - Tests du moteur SmartLock (20 tests)
# - Tests d'authentification (1 test)
```

## Design

L'application utilise un thème **dark mode cyberpunk** avec :
- **Fond** : Gradient sombre (slate-950 → slate-900)
- **Accents** : Cyan néon (#06b6d4) et vert néon (#10b981)
- **Composants** : Cartes semi-transparentes avec bordures subtiles
- **Typographie** : Monospace pour les valeurs numériques, sans-serif pour le texte

## Fichiers Générés

### Exécutable Windows
- `dist/SmartLock-Simulator-Setup.exe` : Installateur NSIS
- `dist/SmartLock-Simulator-portable.exe` : Exécutable portable

### Sources
- Tous les fichiers source sont inclus dans le projet
- Compilation : `npm run build:electron`

## Développement

### Structure du Projet

```
smartlock/
├── client/              # Frontend React + Vite
├── server/              # Backend Node.js + tRPC
├── electron/            # Configuration Electron
├── drizzle/             # Schéma de base de données
├── package.json         # Dépendances et scripts
└── README.md            # Ce fichier
```

### Scripts Disponibles

```bash
pnpm run dev              # Démarrer le serveur de développement
pnpm run dev:electron     # Démarrer Electron en développement
pnpm run build            # Compiler l'application
pnpm run build:electron   # Compiler pour Electron
pnpm run pack:electron    # Packager en .exe Windows
pnpm run start            # Démarrer en production
pnpm run test             # Exécuter les tests
pnpm run check            # Vérifier les types TypeScript
```


