/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Crosshair, 
  TrendingUp, 
  History, 
  BarChart3, 
  Database, 
  TrendingDown, 
  ShieldAlert, 
  Coins,
  Settings,
  Sparkles,
  Award,
  Target
} from 'lucide-react';

import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  writeBatch, 
  deleteDoc, 
  updateDoc 
} from 'firebase/firestore';
import { onAuthStateChanged, User, signOut, signInAnonymously } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from './firebase';

import { Trade, Strategy, ChecklistItem, ChecklistCategory } from './types';
import SniperLockForm from './components/SniperLockForm';
import ActiveTrades from './components/ActiveTrades';
import TradeHistory from './components/TradeHistory';
import StatsDashboard from './components/StatsDashboard';
import SqlSchemaViewer from './components/SqlSchemaViewer';
import StrategyConfig from './components/StrategyConfig';
import LandingPage from './components/LandingPage';
import AuthScreen from './components/AuthScreen';
import InfoModal from './components/InfoModal';

const DEFAULT_STRATEGIES: Strategy[] = [];
const DEFAULT_CHECKLIST_ITEMS: ChecklistItem[] = [];
const SIMULATED_TRADES: Trade[] = [];

type TabType = 'sniper' | 'active' | 'stats' | 'history' | 'strategies' | 'sql';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('sniper');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // States for landing/auth transition
  const [authView, setAuthView] = useState<'landing' | 'login' | 'signup' | 'dashboard'>(() => {
    const savedEntered = localStorage.getItem('startrade_entered_app');
    return savedEntered === 'true' ? 'dashboard' : 'landing';
  });
  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(() => {
    return localStorage.getItem('startrade_entered_app') === 'true';
  });
  const [trades, setTrades] = useState<Trade[]>([]);
  const [capital, setCapital] = useState<number>(10000);
  const [isEditingCapital, setIsEditingCapital] = useState(false);
  const [tempCapital, setTempCapital] = useState<string>('10000');

  // Multi-strategies states
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>('');
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);

  // Auto-select first strategy when loaded
  useEffect(() => {
    if (strategies.length > 0 && !selectedStrategyId) {
      setSelectedStrategyId(strategies[0].id);
    }
  }, [strategies, selectedStrategyId]);

  // 1. Gérer l'état d'authentification
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        
        // Si l'utilisateur est authentifié avec un compte réel, on le redirige directement vers l'application
        if (!currentUser.isAnonymous) {
          setAuthView('dashboard');
          setHasEnteredApp(true);
          localStorage.setItem('startrade_entered_app', 'true');
        }
      } else {
        setUser(null);
        setTrades([]);
        setStrategies([]);
        setChecklistItems([]);
        setIsLoading(true);
        // Fallback automatique sur une authentification anonyme pour le mode démo ou la landing
        signInAnonymously(auth).catch(err => {
          console.error("Anonymous authentication fallback error:", err);
        });
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // 2. Charger les données et écouter les modifications Firestore pour l'utilisateur connecté (sans fuites de listeners)
  useEffect(() => {
    if (!user) return;

    let isSubscribed = true;

    const checkAndSeed = async () => {
      try {
        const settingsDocRef = doc(db, 'settings', user.uid);
        let settingsSnap;
        try {
          settingsSnap = await getDoc(settingsDocRef);
        } catch (e) {
          handleFirestoreError(e, OperationType.GET, `settings/${user.uid}`);
          return;
        }

        if (!isSubscribed) return;

        if (!settingsSnap.exists()) {
          try {
            await setDoc(settingsDocRef, { capital: 10000, userId: user.uid });
          } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, `settings/${user.uid}`);
          }
        } else {
          const data = settingsSnap.data();
          setCapital(data.capital ?? 10000);
          setTempCapital((data.capital ?? 10000).toString());
        }
      } catch (e) {
        console.error("Error checking or seeding settings:", e);
      }
    };

    checkAndSeed();

    // Écouter les modifications des Réglages
    const unsubscribeSettings = onSnapshot(
      doc(db, 'settings', user.uid), 
      (snap) => {
        if (!isSubscribed) return;
        if (snap.exists()) {
          const data = snap.data();
          setCapital(data.capital ?? 10000);
          setTempCapital((data.capital ?? 10000).toString());
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `settings/${user.uid}`);
      }
    );

    // Écouter les Stratégies
    const qStrategies = query(collection(db, 'strategies'), where('userId', '==', user.uid));
    const unsubscribeStrats = onSnapshot(
      qStrategies, 
      (snap) => {
        if (!isSubscribed) return;
        const loaded: Strategy[] = [];
        snap.forEach((docSnap) => {
          loaded.push(docSnap.data() as Strategy);
        });
        setStrategies(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'strategies');
      }
    );

    // Écouter les Éléments de checklist
    const qChecklist = query(collection(db, 'checklistItems'), where('userId', '==', user.uid));
    const unsubscribeChecklist = onSnapshot(
      qChecklist, 
      (snap) => {
        if (!isSubscribed) return;
        const loaded: ChecklistItem[] = [];
        snap.forEach((docSnap) => {
          loaded.push(docSnap.data() as ChecklistItem);
        });
        setChecklistItems(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'checklistItems');
      }
    );

    // Écouter les Trades
    const qTrades = query(collection(db, 'trades'), where('userId', '==', user.uid));
    const unsubscribeTrades = onSnapshot(
      qTrades, 
      (snap) => {
        if (!isSubscribed) return;
        const loaded: Trade[] = [];
        snap.forEach((docSnap) => {
          loaded.push(docSnap.data() as Trade);
        });
        setTrades(loaded);
        setIsLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'trades');
      }
    );

    return () => {
      isSubscribed = false;
      unsubscribeSettings();
      unsubscribeStrats();
      unsubscribeChecklist();
      unsubscribeTrades();
    };
  }, [user?.uid]);

  const handleUpdateCapital = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCap = parseFloat(tempCapital);
    if (!isNaN(cleanCap) && cleanCap > 0 && user) {
      setIsEditingCapital(false);
      try {
        try {
          await setDoc(doc(db, 'settings', user.uid), { capital: cleanCap, userId: user.uid }, { merge: true });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `settings/${user.uid}`);
        }
        
        // Mettre à jour le capital des trades actifs dans Firestore
        const activeTrades = trades.filter(t => t.status === 'ACTIVE' || t.status === 'ACTIVE_BE');
        const batch = writeBatch(db);
        activeTrades.forEach(t => {
          const ref = doc(db, 'trades', t.id);
          batch.update(ref, { capital: cleanCap });
        });
        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'batch-capital-update');
        }
      } catch (err) {
        console.error("Error updating capital:", err);
      }
    }
  };

  const handleAddTrade = async (newTradeData: Omit<Trade, 'id' | 'status'>) => {
    if (!user) return;
    const tradeId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
    const newTrade: Trade = {
      ...newTradeData,
      id: tradeId,
      status: 'ACTIVE',
    };
    try {
      await setDoc(doc(db, 'trades', tradeId), { ...newTrade, userId: user.uid });
      setActiveTab('active');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `trades/${tradeId}`);
    }
  };

  const handleUpdateTradeStatus = async (id: string, updates: Partial<Trade>) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'trades', id), updates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `trades/${id}`);
    }
  };

  const handleClearHistory = async () => {
    if (!user) return;
    try {
      const closed = trades.filter(t => t.status.startsWith('CLOSED_'));
      const batch = writeBatch(db);
      closed.forEach(t => {
        batch.delete(doc(db, 'trades', t.id));
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'trades-clear-history');
    }
  };

  // --- ACTIONS CRUD STRATÉGIES ---
  const handleAddStrategy = async (
    name: string, 
    description: string, 
    maxRiskPct?: number, 
    breakevenRule?: string, 
    partialProfitRule?: string
  ) => {
    if (!user) return;
    const id = 'strat-' + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 10));
    const newStrategy: Strategy = {
      id,
      name,
      description,
      createdAt: new Date().toISOString(),
      maxRiskPct: maxRiskPct ?? 1,
      breakevenRule: breakevenRule ?? '',
      partialProfitRule: partialProfitRule ?? ''
    };
    try {
      await setDoc(doc(db, 'strategies', id), { ...newStrategy, userId: user.uid });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `strategies/${id}`);
    }
  };

  const handleUpdateStrategy = async (
    id: string, 
    name: string, 
    description: string, 
    maxRiskPct?: number, 
    breakevenRule?: string, 
    partialProfitRule?: string
  ) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'strategies', id), { 
        name, 
        description,
        maxRiskPct: maxRiskPct ?? 1,
        breakevenRule: breakevenRule ?? '',
        partialProfitRule: partialProfitRule ?? ''
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `strategies/${id}`);
    }
  };

  const handleDeleteStrategy = async (id: string) => {
    if (!user) return;
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'strategies', id));
      
      const relatedItems = checklistItems.filter(item => item.strategyId === id);
      relatedItems.forEach(item => {
        batch.delete(doc(db, 'checklistItems', item.id));
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `strategies/${id}`);
    }
  };

  // --- ACTIONS CRUD CRITÈRES DE CHECKLIST ---
  const handleAddChecklistItem = async (strategyId: string, label: string, category: ChecklistCategory, isRequired: boolean) => {
    if (!user) return;
    const id = 'item-' + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 10));
    const newItem: ChecklistItem = {
      id,
      strategyId,
      label,
      category,
      isRequired
    };
    try {
      await setDoc(doc(db, 'checklistItems', id), { ...newItem, userId: user.uid });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `checklistItems/${id}`);
    }
  };

  const handleUpdateChecklistItem = async (id: string, label: string, category: ChecklistCategory, isRequired: boolean) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'checklistItems', id), { label, category, isRequired });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `checklistItems/${id}`);
    }
  };

  const handleDeleteChecklistItem = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'checklistItems', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `checklistItems/${id}`);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setHasEnteredApp(false);
      localStorage.removeItem('startrade_entered_app');
      setAuthView('landing');
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  if (authView === 'landing') {
    return (
      <LandingPage 
        onNavigateToAuth={(mode) => setAuthView(mode)} 
        onEnterDemo={() => {
          setHasEnteredApp(true);
          setAuthView('dashboard');
          localStorage.setItem('startrade_entered_app', 'true');
        }} 
      />
    );
  }

  if (authView === 'login' || authView === 'signup') {
    return (
      <AuthScreen 
        initialMode={authView === 'login' ? 'login' : 'signup'}
        onBackToLanding={() => setAuthView('landing')} 
        onEnterDemo={() => {
          setHasEnteredApp(true);
          setAuthView('dashboard');
          localStorage.setItem('startrade_entered_app', 'true');
        }} 
      />
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070b13] text-slate-100 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-sm font-mono text-slate-400">Synchronisation en cours avec Firebase...</div>
      </div>
    );
  }


  const activePositionsCount = trades.filter(t => t.status === 'ACTIVE' || t.status === 'ACTIVE_BE').length;
  
  // Calcul du profit/perte net de la session
  const closedTrades = trades.filter(t => t.status.startsWith('CLOSED_'));
  const sessionPnLAmount = closedTrades.reduce((sum, t) => sum + (t.pnlAmount || 0), 0);
  const sessionPnLPct = closedTrades.reduce((sum, t) => sum + (t.pnlPct || 0), 0);

  return (
    <div className="min-h-screen bg-[#0B0E11] text-slate-100 font-sans selection:bg-[#26a69a]/30 selection:text-[#26a69a]">
      {/* Barre de Status Top / Logo */}
      <header className="border-b border-slate-900 bg-[#0B0E11] sticky top-0 z-50 px-4 md:px-8 py-3.5 shadow-md backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 bg-gradient-to-tr from-[#26a69a] to-[#8b5cf6] rounded-xl flex items-center justify-center text-[#0B0E11] font-black tracking-tighter text-xl shadow-lg shadow-[#26a69a]/10">
              ST
            </div>
            <div>
              <h1 className="text-md font-bold tracking-tight text-slate-100 flex items-center space-x-2 font-display">
                <span>StarTrade</span>
                <span className="text-[10px] bg-[#26a69a]/10 text-[#26a69a] border border-[#26a69a]/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                  PRO
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 font-mono">Moteur de Discipline Intégré & Multi-Systèmes</p>
            </div>
          </div>

          {/* Widgets Portefeuille / Performance */}
          <div className="flex items-center space-x-4 md:space-x-6 flex-wrap justify-center sm:justify-end gap-2">
            {/* Capital de départ */}
            <div className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-1.5 flex items-center space-x-3 text-left">
              <div>
                <span className="text-[9px] text-slate-500 uppercase block font-mono">Solde Compte</span>
                {isEditingCapital ? (
                  <form onSubmit={handleUpdateCapital} className="flex items-center space-x-1.5 mt-0.5">
                    <input
                      type="number"
                      required
                      value={tempCapital}
                      onChange={(e) => setTempCapital(e.target.value)}
                      className="w-20 bg-slate-900 text-xs font-mono font-bold text-slate-100 border border-slate-700 px-1 py-0.5 rounded focus:outline-none focus:ring-1 focus:ring-[#26a69a]"
                    />
                    <button type="submit" className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold font-mono">Save</button>
                  </form>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-200 font-mono">
                      {capital.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $
                    </span>
                    <button
                      onClick={() => setIsEditingCapital(true)}
                      className="text-slate-500 hover:text-slate-300 transition"
                      title="Modifier le capital de trading"
                    >
                      <Settings className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
              <div className="p-1 bg-emerald-500/10 text-[#26a69a] rounded-lg">
                <Coins className="w-4 h-4" />
              </div>
            </div>

            {/* Performance Session */}
            <div className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-1.5 flex items-center space-x-3 text-left">
              <div>
                <span className="text-[9px] text-slate-500 uppercase block font-mono">Net Session</span>
                <span className={`text-xs font-bold font-mono block mt-0.5 ${
                  sessionPnLAmount >= 0 ? 'text-[#26a69a]' : 'text-rose-400'
                }`}>
                  {sessionPnLAmount >= 0 ? '+' : ''}{sessionPnLAmount.toFixed(1)} $ ({sessionPnLPct >= 0 ? '+' : ''}{sessionPnLPct.toFixed(2)}%)
                </span>
              </div>
              <div className={`p-1 rounded-lg ${
                sessionPnLAmount >= 0 ? 'bg-emerald-500/10 text-[#26a69a]' : 'bg-rose-500/10 text-rose-400'
              }`}>
                {sessionPnLAmount >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              </div>
            </div>

            {/* Profil Utilisateur / Déconnexion */}
            <div className="bg-slate-950 border border-slate-900 rounded-xl px-3.5 py-1.5 flex items-center space-x-3 text-left">
              <div className="text-right">
                <span className="text-[9px] text-slate-500 uppercase block font-mono">UTILISATEUR</span>
                <span className="text-xs font-bold font-mono text-slate-200 block truncate max-w-[120px]">
                  {user?.isAnonymous ? 'Mode Démo' : (user?.email || 'Authentifié')}
                </span>
              </div>
              <button 
                onClick={handleSignOut}
                title="Se déconnecter"
                className="p-1 text-slate-500 hover:text-[#26a69a] hover:bg-[#26a69a]/10 rounded-lg transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Barre de navigation simplifiée et responsive */}
      <nav className="bg-[#090e18] border-b border-slate-900/60 sticky top-[69px] z-40 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2.5 py-2">
          <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none py-1">
            <button
              onClick={() => setActiveTab('sniper')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition ${
                activeTab === 'sniper'
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>01 / Sniper Lock</span>
            </button>

            <button
              onClick={() => setActiveTab('active')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition relative ${
                activeTab === 'active'
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>02 / Positions ({activePositionsCount})</span>
              {activePositionsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition ${
                activeTab === 'stats'
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>03 / Statistiques</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition ${
                activeTab === 'history'
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>04 / Historique</span>
            </button>

            <button
              onClick={() => setActiveTab('strategies')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition ${
                activeTab === 'strategies'
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>05 / Mes Systèmes</span>
            </button>

            <button
              onClick={() => setActiveTab('sql')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition ${
                activeTab === 'sql'
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>06 / SQL Schema</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal de l'application */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === 'sniper' && (
              strategies.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-slate-900/30 border border-slate-800/80 rounded-2xl max-w-2xl mx-auto space-y-6">
                  <div className="p-4 bg-emerald-500/10 text-[#26a69a] rounded-full animate-pulse">
                    <Crosshair className="w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-100 font-sans">Prêt à armer le Sniper Lock ?</h3>
                    <p className="text-sm text-slate-400 max-w-md">
                      🚀 Aucun système actif. Créez votre première stratégie pour armer le Sniper Lock.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('strategies')}
                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold text-xs rounded-xl transition shadow-lg shadow-emerald-500/10 cursor-pointer font-mono uppercase tracking-wider"
                  >
                    <span>+ Créer un nouveau système</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Barre de sélection de la stratégie & boutons d'aide */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
                      <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0">
                        Système de Trading :
                      </label>
                      <div className="relative shrink-0">
                        <select
                          value={selectedStrategyId}
                          onChange={(e) => setSelectedStrategyId(e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-8 py-2 text-xs text-[#26a69a] font-bold focus:outline-none focus:ring-1 focus:ring-[#26a69a] appearance-none cursor-pointer min-w-[200px]"
                        >
                          {strategies.map((strat) => (
                            <option key={strat.id} value={strat.id}>
                              🎯 {strat.name}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-3 top-3 pointer-events-none text-slate-500">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                      {strategies.find(s => s.id === selectedStrategyId) && (
                        <p className="text-xs text-slate-400 truncate max-w-full italic font-sans">
                          {strategies.find(s => s.id === selectedStrategyId)?.description}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => setIsInfoModalOpen(true)}
                      className="flex items-center justify-center space-x-1.5 px-4 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-xs font-bold text-[#26a69a] hover:text-emerald-300 rounded-lg transition shrink-0 cursor-pointer shadow-sm"
                    >
                      <span>ℹ️</span>
                      <span>Consignes du Sniper</span>
                    </button>
                  </div>

                  {/* Formulaire Sniper Lock centré */}
                  <div className="max-w-4xl mx-auto">
                    <SniperLockForm 
                      onAddTrade={handleAddTrade} 
                      capital={capital} 
                      strategies={strategies}
                      checklistItems={checklistItems}
                      selectedStrategyId={selectedStrategyId}
                    />
                  </div>
                </div>
              )
            )}

            {activeTab === 'active' && (
              <ActiveTrades 
                trades={trades} 
                strategies={strategies}
                onUpdateTradeStatus={handleUpdateTradeStatus} 
              />
            )}

            {activeTab === 'stats' && (
              <StatsDashboard 
                trades={trades} 
                strategies={strategies}
              />
            )}

            {activeTab === 'history' && (
              <TradeHistory 
                trades={trades} 
                strategies={strategies}
                onClearHistory={handleClearHistory} 
              />
            )}

            {activeTab === 'strategies' && (
              <StrategyConfig
                strategies={strategies}
                checklistItems={checklistItems}
                onAddStrategy={handleAddStrategy}
                onUpdateStrategy={handleUpdateStrategy}
                onDeleteStrategy={handleDeleteStrategy}
                onAddChecklistItem={handleAddChecklistItem}
                onUpdateChecklistItem={handleUpdateChecklistItem}
                onDeleteChecklistItem={handleDeleteChecklistItem}
              />
            )}

            {activeTab === 'sql' && (
              <SqlSchemaViewer />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer minimaliste */}
      <footer className="border-t border-slate-900 bg-[#060911] text-center py-6 mt-16 text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <span>Journal de Trading & Discipline Stricte • {new Date().getFullYear()}</span>
          <span className="text-slate-600 flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>Interface Client Ultra-Performante</span>
          </span>
        </div>
      </footer>

      <InfoModal isOpen={isInfoModalOpen} onClose={() => setIsInfoModalOpen(false)} />
    </div>
  );
}
