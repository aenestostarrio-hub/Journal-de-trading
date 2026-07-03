/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { TrendingUp, Award, Activity, Percent, ThumbsUp, Flame, AlertCircle, LayoutGrid, Target, LineChart as ChartIcon, Sparkles } from 'lucide-react';
import { Trade, CandlePattern, Strategy, Timeframe } from '../types';

interface StatsDashboardProps {
  trades: Trade[];
  strategies: Strategy[];
}

export default function StatsDashboard({ trades, strategies }: StatsDashboardProps) {
  const [viewMode, setViewMode] = useState<'global' | 'strategy' | 'combos'>('global');
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>(strategies[0]?.id || '');

  const closedTrades = trades.filter(t => t.status.startsWith('CLOSED_'));
  const totalClosed = closedTrades.length;

  // --- CALCUL DES SYNERGIES UT & MOTIFS ---
  const allTfCombos = React.useMemo(() => {
    const tfComboMap: Record<string, {
      key: string;
      structureTimeframe: Timeframe;
      triggerTimeframe: Timeframe;
      tradesCount: number;
      wins: number;
      pnlPct: number;
      pnlAmount: number;
    }> = {};

    closedTrades.forEach(t => {
      const sTf = t.structureTimeframe || 'H4';
      const tTf = t.triggerTimeframe || 'M15';
      const key = `${sTf} ➔ ${tTf}`;

      if (!tfComboMap[key]) {
        tfComboMap[key] = {
          key,
          structureTimeframe: sTf,
          triggerTimeframe: tTf,
          tradesCount: 0,
          wins: 0,
          pnlPct: 0,
          pnlAmount: 0
        };
      }

      const entry = tfComboMap[key];
      entry.tradesCount++;
      if ((t.pnlPct || 0) > 0) {
        entry.wins++;
      }
      entry.pnlPct += (t.pnlPct || 0);
      entry.pnlAmount += (t.pnlAmount || 0);
    });

    return Object.values(tfComboMap).map(c => ({
      ...c,
      winRate: c.tradesCount > 0 ? Math.round((c.wins / c.tradesCount) * 100) : 0
    })).sort((a, b) => b.pnlPct - a.pnlPct);
  }, [closedTrades]);

  const allCompleteCombos = React.useMemo(() => {
    const completeComboMap: Record<string, {
      key: string;
      structureTimeframe: Timeframe;
      triggerTimeframe: Timeframe;
      candlePattern: CandlePattern;
      tradesCount: number;
      wins: number;
      pnlPct: number;
      pnlAmount: number;
    }> = {};

    closedTrades.forEach(t => {
      const sTf = t.structureTimeframe || 'H4';
      const tTf = t.triggerTimeframe || 'M15';
      const pattern = t.candlePattern || 'Pinbar/Marteau';
      const key = `${sTf} ➔ ${tTf} [${pattern}]`;

      if (!completeComboMap[key]) {
        completeComboMap[key] = {
          key,
          structureTimeframe: sTf,
          triggerTimeframe: tTf,
          candlePattern: pattern,
          tradesCount: 0,
          wins: 0,
          pnlPct: 0,
          pnlAmount: 0
        };
      }

      const entry = completeComboMap[key];
      entry.tradesCount++;
      if ((t.pnlPct || 0) > 0) {
        entry.wins++;
      }
      entry.pnlPct += (t.pnlPct || 0);
      entry.pnlAmount += (t.pnlAmount || 0);
    });

    return Object.values(completeComboMap).map(c => ({
      ...c,
      winRate: c.tradesCount > 0 ? Math.round((c.wins / c.tradesCount) * 100) : 0
    })).sort((a, b) => b.pnlPct - a.pnlPct);
  }, [closedTrades]);

  const bestTfSynergy = allTfCombos[0];
  const bestCompleteCombo = allCompleteCombos[0];

  // --- STATS GLOBAL ---
  const globalWins = closedTrades.filter(t => (t.pnlPct || 0) > 0);
  const globalWinRate = totalClosed > 0 ? Math.round((globalWins.length / totalClosed) * 100) : 0;

  const globalTotalGains = closedTrades
    .filter(t => (t.pnlAmount || 0) > 0)
    .reduce((sum, t) => sum + (t.pnlAmount || 0), 0);
  
  const globalTotalLosses = Math.abs(
    closedTrades
      .filter(t => (t.pnlAmount || 0) < 0)
      .reduce((sum, t) => sum + (t.pnlAmount || 0), 0)
  );

  const globalProfitFactor = globalTotalLosses > 0 
    ? Number((globalTotalGains / globalTotalLosses).toFixed(2)) 
    : globalTotalGains > 0 ? 99.9 : 0;

  const globalRealizedRRs = closedTrades.map(t => {
    if (t.riskPct === 0) return 0;
    return (t.pnlPct || 0) / t.riskPct;
  });
  const globalAvgRealizedRR = globalRealizedRRs.length > 0 
    ? Number((globalRealizedRRs.reduce((sum, rr) => sum + rr, 0) / globalRealizedRRs.length).toFixed(2))
    : 0;

  const globalDisciplinedTrades = closedTrades.filter(t => t.isChecklistPerfect);
  const globalDisciplineScore = totalClosed > 0 ? Math.round((globalDisciplinedTrades.length / totalClosed) * 100) : 100;

  const globalGainsPct = closedTrades.reduce((sum, t) => sum + (t.pnlPct || 0), 0);
  const globalGainsAmount = closedTrades.reduce((sum, t) => sum + (t.pnlAmount || 0), 0);

  // --- COMPILATION DES PERFORMANCES PAR STRATÉGIE ---
  const strategyComparison = strategies.map(strat => {
    const stratTrades = closedTrades.filter(t => t.strategyId === strat.id);
    const stratWins = stratTrades.filter(t => (t.pnlPct || 0) > 0);
    const totalGains = stratTrades
      .filter(t => (t.pnlAmount || 0) > 0)
      .reduce((sum, t) => sum + (t.pnlAmount || 0), 0);
    const totalLosses = Math.abs(
      stratTrades
        .filter(t => (t.pnlAmount || 0) < 0)
        .reduce((sum, t) => sum + (t.pnlAmount || 0), 0)
    );
    
    const pnlPct = stratTrades.reduce((sum, t) => sum + (t.pnlPct || 0), 0);
    const pnlAmount = stratTrades.reduce((sum, t) => sum + (t.pnlAmount || 0), 0);
    const winRate = stratTrades.length > 0 ? Math.round((stratWins.length / stratTrades.length) * 100) : 0;
    const pf = totalLosses > 0 ? Number((totalGains / totalLosses).toFixed(2)) : totalGains > 0 ? 99.9 : 0;
    const disciplinedCount = stratTrades.filter(t => t.isChecklistPerfect).length;
    const disciplineScore = stratTrades.length > 0 ? Math.round((disciplinedCount / stratTrades.length) * 100) : 100;

    return {
      id: strat.id,
      name: strat.name,
      tradesCount: stratTrades.length,
      pnlPct: Number(pnlPct.toFixed(2)),
      pnlAmount: Number(pnlAmount.toFixed(2)),
      winRate,
      profitFactor: pf,
      disciplineScore
    };
  });

  // --- COURBE D'EQUITY (CROISSANCE DU PORTFOLIO) ---
  const sortedClosedTrades = [...closedTrades].sort((a, b) => {
    const timeA = a.exitTime || a.entryTime;
    const timeB = b.exitTime || b.entryTime;
    return new Date(timeA).getTime() - new Date(timeB).getTime();
  });

  const baseCapital = trades[0]?.capital || 10000;
  let rollingCapital = baseCapital;

  const equityCurveData = [
    {
      name: 'Initial',
      capital: baseCapital,
      formattedDate: 'Démarrage',
      pnlAmount: 0,
      pnlPct: 0
    },
    ...sortedClosedTrades.map((t, index) => {
      rollingCapital += (t.pnlAmount || 0);
      const dateLabel = t.exitTime 
        ? new Date(t.exitTime).toLocaleDateString() 
        : new Date(t.entryTime).toLocaleDateString();

      return {
        name: `Trade #${index + 1}`,
        capital: Number(rollingCapital.toFixed(2)),
        formattedDate: dateLabel,
        pnlAmount: t.pnlAmount || 0,
        pnlPct: t.pnlPct || 0
      };
    })
  ];

  // --- STATS PAR STRATÉGIE ISOLÉE ---
  const activeStrategy = strategies.find(s => s.id === selectedStrategyId) || strategies[0];
  const activeStrategyTrades = closedTrades.filter(t => t.strategyId === (activeStrategy?.id || ''));
  const activeStrategyWins = activeStrategyTrades.filter(t => (t.pnlPct || 0) > 0);
  const activeStrategyTotalClosed = activeStrategyTrades.length;

  const isolatedWinRate = activeStrategyTotalClosed > 0 
    ? Math.round((activeStrategyWins.length / activeStrategyTotalClosed) * 100) 
    : 0;

  const isolatedTotalGains = activeStrategyTrades
    .filter(t => (t.pnlAmount || 0) > 0)
    .reduce((sum, t) => sum + (t.pnlAmount || 0), 0);

  const isolatedTotalLosses = Math.abs(
    activeStrategyTrades
      .filter(t => (t.pnlAmount || 0) < 0)
      .reduce((sum, t) => sum + (t.pnlAmount || 0), 0)
  );

  const isolatedProfitFactor = isolatedTotalLosses > 0 
    ? Number((isolatedTotalGains / isolatedTotalLosses).toFixed(2))
    : isolatedTotalGains > 0 ? 99.9 : 0;

  const isolatedRealizedRRs = activeStrategyTrades.map(t => {
    if (t.riskPct === 0) return 0;
    return (t.pnlPct || 0) / t.riskPct;
  });
  const isolatedAvgRealizedRR = isolatedRealizedRRs.length > 0 
    ? Number((isolatedRealizedRRs.reduce((sum, rr) => sum + rr, 0) / isolatedRealizedRRs.length).toFixed(2))
    : 0;

  const isolatedDisciplinedCount = activeStrategyTrades.filter(t => t.isChecklistPerfect).length;
  const isolatedDisciplineScore = activeStrategyTotalClosed > 0 
    ? Math.round((isolatedDisciplinedCount / activeStrategyTotalClosed) * 100) 
    : 100;

  const isolatedGainsPct = activeStrategyTrades.reduce((sum, t) => sum + (t.pnlPct || 0), 0);
  const isolatedGainsAmount = activeStrategyTrades.reduce((sum, t) => sum + (t.pnlAmount || 0), 0);

  // Performances des patterns par stratégie
  const patterns: CandlePattern[] = ['Pinbar/Marteau', 'Avalement', 'Doji de rejet', 'Étoile du matin/soir'];
  const isolatedPatternStats = patterns.map(pattern => {
    const patternTrades = activeStrategyTrades.filter(t => t.candlePattern === pattern);
    const patternWins = patternTrades.filter(t => (t.pnlPct || 0) > 0);
    const pnlSum = patternTrades.reduce((sum, t) => sum + (t.pnlPct || 0), 0);
    const winRate = patternTrades.length > 0 ? Math.round((patternWins.length / patternTrades.length) * 100) : 0;

    return {
      name: pattern,
      trades: patternTrades.length,
      winRate,
      pnl: Number(pnlSum.toFixed(2))
    };
  });

  return (
    <div className="space-y-6" id="stats-dashboard-container">
      
      {/* Sélecteur de Dashboard - Style TradingView */}
      <div className="flex bg-slate-950 p-1 border border-slate-800 rounded-xl max-w-lg">
        <button
          onClick={() => setViewMode('global')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
            viewMode === 'global' 
              ? 'bg-slate-900 text-emerald-400 shadow border border-slate-800' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Dashboard Global</span>
        </button>
        <button
          onClick={() => setViewMode('strategy')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
            viewMode === 'strategy' 
              ? 'bg-slate-900 text-emerald-400 shadow border border-slate-800' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>Dashboard de Stratégie</span>
        </button>
        <button
          onClick={() => setViewMode('combos')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
            viewMode === 'combos' 
              ? 'bg-slate-900 text-emerald-400 shadow border border-slate-800' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Synergies UT & Signaux</span>
        </button>
      </div>

      {viewMode === 'global' ? (
        // ================= VUE GLOBALE COMBINÉE =================
        <div className="space-y-6 animate-fadeIn">
          {/* 4 Indicateurs Macro */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-emerald-500/10">
                <Percent className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Win Rate Global</span>
              <span className="text-2xl font-bold font-mono text-emerald-400 block mt-2">{globalWinRate}%</span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                {globalWins.length} de {totalClosed} positions gagnées
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-amber-500/10">
                <TrendingUp className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Profit Factor Global</span>
              <span className={`text-2xl font-bold font-mono block mt-2 ${
                globalProfitFactor >= 2 ? 'text-emerald-400' : globalProfitFactor >= 1 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {globalProfitFactor === 99.9 ? '∞' : globalProfitFactor}
              </span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Ratio Gains / Pertes brutes
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-indigo-500/10">
                <Activity className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">R:R Moyen Réel</span>
              <span className="text-2xl font-bold font-mono text-indigo-400 block mt-2">1 : {globalAvgRealizedRR}</span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Multiplicateur de gain moyen
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-rose-500/10">
                <Award className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Discipline Globale</span>
              <span className={`text-2xl font-bold font-mono block mt-2 ${
                globalDisciplineScore >= 90 ? 'text-emerald-400' : globalDisciplineScore >= 70 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {globalDisciplineScore}%
              </span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Trades 100% conformes
              </p>
            </div>
          </div>

          {/* Bilan Portefeuille */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center space-x-2">
                <ChartIcon className="w-4 h-4 text-emerald-400" />
                <span>Bilan Portefeuille Global</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Solde Actuel : {(baseCapital + globalGainsAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
              <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-850">
                <span className="text-xs text-slate-500 block">Performance en Pourcentage</span>
                <span className={`text-2xl font-bold font-mono block mt-1.5 ${
                  globalGainsPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {globalGainsPct >= 0 ? '+' : ''}{globalGainsPct.toFixed(2)} %
                </span>
              </div>
              
              <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-850">
                <span className="text-xs text-slate-500 block">Performance en Montant</span>
                <span className={`text-2xl font-bold font-mono block mt-1.5 ${
                  globalGainsAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {globalGainsAmount >= 0 ? '+' : ''}{globalGainsAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $
                </span>
              </div>

              <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-850 flex items-center justify-center md:justify-start space-x-3">
                {globalGainsPct >= 0 ? (
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <ThumbsUp className="w-6 h-6" />
                  </div>
                ) : (
                  <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg animate-pulse">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                )}
                <div className="text-left">
                  <span className="text-xs font-semibold text-slate-200">
                    {globalGainsPct >= 0 ? 'Croissance du capital' : 'Correction en cours'}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {globalGainsPct >= 0 
                      ? 'Régularité optimale. Continuez de verrouiller vos filtres.' 
                      : 'Attendez des confluences plus fortes pour remonter le capital.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Graphique de Croissance du Capital (Equity Curve) */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
            <div className="mb-6">
              <h3 className="text-sm font-bold text-slate-200 font-sans tracking-tight">Courbe de Croissance du Capital (Equity Curve)</h3>
              <p className="text-xs text-slate-400 mt-0.5">Historique de la croissance financière cumulée en fonction des trades clôturés.</p>
            </div>

            <div className="h-64 w-full">
              {totalClosed === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono border border-dashed border-slate-800 rounded-lg bg-slate-950/20">
                  Enregistrez et clôturez vos premiers trades pour afficher l'évolution de votre portefeuille.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={equityCurveData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorCapital" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis 
                      stroke="#64748b" 
                      fontSize={11} 
                      domain={['auto', 'auto']}
                      tickFormatter={(val) => `${val} $`}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      labelClassName="text-slate-400 font-bold text-xs"
                      formatter={(value: any, name: any, props: any) => {
                        if (name === 'capital') return [`${value.toLocaleString()} $`, 'Capital total'];
                        return [value, name];
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="capital" 
                      stroke="#10b981" 
                      strokeWidth={2.5}
                      fillOpacity={1} 
                      fill="url(#colorCapital)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Tableau Comparatif des Performances par Stratégie */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-200">Palmarès Comparatif des Stratégies</h3>
              <p className="text-xs text-slate-400 mt-0.5">Analysez instantanément quel système est performant et lequel nécessite des ajustements.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                    <th className="py-3 px-4 font-bold">Système (Stratégie)</th>
                    <th className="py-3 px-4 text-center font-bold">Positions</th>
                    <th className="py-3 px-4 text-center font-bold">Win Rate</th>
                    <th className="py-3 px-4 text-center font-bold">Profit Factor</th>
                    <th className="py-3 px-4 text-center font-bold">Discipline</th>
                    <th className="py-3 px-4 text-right font-bold">Rentabilité ($)</th>
                    <th className="py-3 px-4 text-right font-bold">Performance (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/40 text-xs">
                  {strategyComparison.map((strat) => (
                    <tr key={strat.id} className="hover:bg-slate-950/40 transition">
                      <td className="py-3 px-4 font-semibold text-slate-200">{strat.name}</td>
                      <td className="py-3 px-4 text-center font-mono text-slate-400">{strat.tradesCount}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="font-mono text-emerald-400 font-semibold">{strat.winRate}%</span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono">
                        <span className={strat.profitFactor >= 1.5 ? 'text-emerald-400' : strat.profitFactor >= 1.0 ? 'text-amber-400' : 'text-rose-400'}>
                          {strat.profitFactor === 99.9 ? '∞' : strat.profitFactor}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-indigo-400">{strat.disciplineScore}%</td>
                      <td className={`py-3 px-4 text-right font-mono font-bold ${strat.pnlAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {strat.pnlAmount >= 0 ? '+' : ''}{strat.pnlAmount.toLocaleString()} $
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className={`inline-block font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                          strat.pnlPct >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {strat.pnlPct >= 0 ? '+' : ''}{strat.pnlPct} %
                        </span>
                      </td>
                    </tr>
                  ))}
                  {strategyComparison.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-6 text-slate-500">Aucune stratégie disponible.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : viewMode === 'strategy' ? (
        // ================= VUE PAR STRATÉGIE (SYSTÈME ISOLÉ) =================
        <div className="space-y-6 animate-fadeIn">
          
          {/* Menu déroulant de sélection de stratégie */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Système à auditer</h3>
              <p className="text-xs text-slate-300 mt-1">Isoler l'historique et les statistiques d'un plan de trading précis.</p>
            </div>
            <select
              value={selectedStrategyId}
              onChange={(e) => setSelectedStrategyId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-emerald-400 font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {strategies.map((strat) => (
                <option key={strat.id} value={strat.id}>
                  🎯 {strat.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4 Indicateurs Isoles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-emerald-500/10">
                <Percent className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Win Rate Système</span>
              <span className="text-2xl font-bold font-mono text-emerald-400 block mt-2">{isolatedWinRate}%</span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                {activeStrategyWins.length} de {activeStrategyTotalClosed} trades gagnants
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-amber-500/10">
                <TrendingUp className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Profit Factor</span>
              <span className={`text-2xl font-bold font-mono block mt-2 ${
                isolatedProfitFactor >= 2 ? 'text-emerald-400' : isolatedProfitFactor >= 1 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {isolatedProfitFactor === 99.9 ? '∞' : isolatedProfitFactor}
              </span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Rentabilité pure du système
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-indigo-500/10">
                <Activity className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Risk-Reward Moyen</span>
              <span className="text-2xl font-bold font-mono text-indigo-400 block mt-2">1 : {isolatedAvgRealizedRR}</span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Performance moyenne réalisée
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-rose-500/10">
                <Award className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Indice de Discipline</span>
              <span className={`text-2xl font-bold font-mono block mt-2 ${
                isolatedDisciplineScore >= 90 ? 'text-emerald-400' : isolatedDisciplineScore >= 70 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {isolatedDisciplineScore}%
              </span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Respect de la checklist du plan
              </p>
            </div>
          </div>

          {/* Bilan Portefeuille Isolé */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Bilan Isolé : {activeStrategy?.name}</span>
              <span className="text-[10px] text-slate-500">Mise à jour instantanée</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center md:text-left">
              <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-850">
                <span className="text-xs text-slate-500 block">Gain Cumulé (%)</span>
                <span className={`text-2xl font-bold font-mono block mt-1.5 ${
                  isolatedGainsPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {isolatedGainsPct >= 0 ? '+' : ''}{isolatedGainsPct.toFixed(2)} %
                </span>
              </div>
              
              <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-850">
                <span className="text-xs text-slate-500 block">Gain Cumulé ($)</span>
                <span className={`text-2xl font-bold font-mono block mt-1.5 ${
                  isolatedGainsAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {isolatedGainsAmount >= 0 ? '+' : ''}{isolatedGainsAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $
                </span>
              </div>
            </div>
          </div>

          {/* Graphique et Détails par Motif de Bougie */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Performances Graphiques (7 colonnes) */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl lg:col-span-7">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-200 font-sans tracking-tight">Efficacité des Signaux M15 pour ce Système</h3>
                <p className="text-xs text-slate-400 mt-0.5">Somme des pnlPct accumulés spécifiquement avec les bougies de validation de cette stratégie.</p>
              </div>

              <div className="h-64 mt-6">
                {activeStrategyTotalClosed === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">
                    Aucune donnée de trade pour cette stratégie. Prenez et clôturez un trade avec celle-ci.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={isolatedPatternStats}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                    >
                      <XAxis type="number" stroke="#64748b" fontSize={11} />
                      <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={120} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                        labelClassName="text-slate-200 font-bold text-xs"
                        formatter={(value: any) => [`${value} %`, 'PnL Cumulé']}
                      />
                      <Bar dataKey="pnl" radius={[0, 4, 4, 0]}>
                        {isolatedPatternStats.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'}
                            fillOpacity={0.85}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Détails en tableau / liste (5 colonnes) */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl lg:col-span-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-200 mb-4">Statistiques Isolées par Pattern</h3>
                
                <div className="space-y-3.5">
                  {isolatedPatternStats.map((stat) => (
                    <div key={stat.name} className="bg-slate-950 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-300 block">{stat.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                          {stat.trades} position{stat.trades > 1 ? 's' : ''} • Win Rate: <span className="text-slate-300 font-bold">{stat.winRate}%</span>
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`font-mono font-bold text-sm ${
                          stat.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {stat.pnl >= 0 ? '+' : ''}{stat.pnl} %
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-850 bg-slate-950/20 p-3 rounded-lg flex items-start space-x-2.5">
                <Flame className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-400 leading-relaxed">
                  <span className="font-semibold text-slate-200 block mb-0.5">Indice de discipline spécifique :</span>
                  <p>
                    Cette stratégie affiche un score de discipline de <span className="text-emerald-400 font-bold">{isolatedDisciplineScore}%</span>. 
                    {isolatedDisciplineScore >= 90 
                      ? ' Vous appliquez parfaitement le plan ! Votre rigueur minimisera l\'impact des séries de pertes.' 
                      : ' Attention, vous déviez trop souvent des critères optionnels. Rester rigoureux est la clé de la rentabilité.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : viewMode === 'strategy' ? (
        // ================= VUE PAR STRATÉGIE (SYSTÈME ISOLÉ) =================
        <div className="space-y-6 animate-fadeIn">
          
          {/* Menu déroulant de sélection de stratégie */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Système à auditer</h3>
              <p className="text-xs text-slate-300 mt-1">Isoler l'historique et les statistiques d'un plan de trading précis.</p>
            </div>
            <select
              value={selectedStrategyId}
              onChange={(e) => setSelectedStrategyId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-emerald-400 font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {strategies.map((strat) => (
                <option key={strat.id} value={strat.id}>
                  🎯 {strat.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4 Indicateurs Macro */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-emerald-500/10">
                <Percent className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Win Rate Système</span>
              <span className="text-2xl font-bold font-mono text-emerald-400 block mt-2">{isolatedWinRate}%</span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                {activeStrategyWins.length} de {activeStrategyTotalClosed} trades gagnants
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-amber-500/10">
                <TrendingUp className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Profit Factor</span>
              <span className={`text-2xl font-bold font-mono block mt-2 ${
                isolatedProfitFactor >= 2 ? 'text-emerald-400' : isolatedProfitFactor >= 1 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {isolatedProfitFactor === 99.9 ? '∞' : isolatedProfitFactor}
              </span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Rentabilité pure du système
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-indigo-500/10">
                <Activity className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Risk-Reward Moyen</span>
              <span className="text-2xl font-bold font-mono text-indigo-400 block mt-2">1 : {isolatedAvgRealizedRR}</span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Performance moyenne réalisée
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute right-4 top-4 text-rose-500/10">
                <Award className="w-10 h-10" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Indice de Discipline</span>
              <span className={`text-2xl font-bold font-mono block mt-2 ${
                isolatedDisciplineScore >= 90 ? 'text-emerald-400' : isolatedDisciplineScore >= 70 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {isolatedDisciplineScore}%
              </span>
              <p className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Respect de la checklist du plan
              </p>
            </div>
          </div>

          {/* Bilan Portefeuille Isolé */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Bilan Isolé : {activeStrategy?.name}</span>
              <span className="text-[10px] text-slate-500">Mise à jour instantanée</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center md:text-left">
              <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-850">
                <span className="text-xs text-slate-500 block">Gain Cumulé (%)</span>
                <span className={`text-2xl font-bold font-mono block mt-1.5 ${
                  isolatedGainsPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {isolatedGainsPct >= 0 ? '+' : ''}{isolatedGainsPct.toFixed(2)} %
                </span>
              </div>
              
              <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-850">
                <span className="text-xs text-slate-500 block">Gain Cumulé ($)</span>
                <span className={`text-2xl font-bold font-mono block mt-1.5 ${
                  isolatedGainsAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {isolatedGainsAmount >= 0 ? '+' : ''}{isolatedGainsAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $
                </span>
              </div>
            </div>
          </div>

          {/* Graphique et Détails par Motif de Bougie */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Performances Graphiques (7 colonnes) */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl lg:col-span-7">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-200 font-sans tracking-tight">Efficacité des Signaux M15 pour ce Système</h3>
                <p className="text-xs text-slate-400 mt-0.5">Somme des pnlPct accumulés spécifiquement avec les bougies de validation de cette stratégie.</p>
              </div>

              <div className="h-64 mt-6">
                {activeStrategyTotalClosed === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">
                    Aucune donnée de trade pour cette stratégie. Prenez et clôturez un trade avec celle-ci.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={isolatedPatternStats}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                    >
                      <XAxis type="number" stroke="#64748b" fontSize={11} />
                      <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={120} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                        labelClassName="text-slate-200 font-bold text-xs"
                        formatter={(value: any) => [`${value} %`, 'PnL Cumulé']}
                      />
                      <Bar dataKey="pnl" radius={[0, 4, 4, 0]}>
                        {isolatedPatternStats.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'}
                            fillOpacity={0.85}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Détails en tableau / liste (5 colonnes) */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl lg:col-span-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-200 mb-4">Statistiques Isolées par Pattern</h3>
                
                <div className="space-y-3.5">
                  {isolatedPatternStats.map((stat) => (
                    <div key={stat.name} className="bg-slate-950 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-300 block">{stat.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                          {stat.trades} position{stat.trades > 1 ? 's' : ''} • Win Rate: <span className="text-slate-300 font-bold">{stat.winRate}%</span>
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`font-mono font-bold text-sm ${
                          stat.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {stat.pnl >= 0 ? '+' : ''}{stat.pnl} %
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-850 bg-slate-950/20 p-3 rounded-lg flex items-start space-x-2.5">
                <Flame className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-400 leading-relaxed">
                  <span className="font-semibold text-slate-200 block mb-0.5">Indice de discipline spécifique :</span>
                  <p>
                    Cette stratégie affiche un score de discipline de <span className="text-emerald-400 font-bold">{isolatedDisciplineScore}%</span>. 
                    {isolatedDisciplineScore >= 90 
                      ? ' Vous appliquez parfaitement le plan ! Votre rigueur minimisera l\'impact des séries de pertes.' 
                      : ' Attention, vous déviez trop souvent des critères optionnels. Rester rigoureux est la clé de la rentabilité.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // ================= VUE SYNERGIES UT & SIGNAUX =================
        <div className="space-y-6 animate-fadeIn">
          {/* En-tête */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
            <h3 className="text-sm font-bold text-slate-200 uppercase font-mono tracking-wider flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Matrice d'Analyse des Synergies Multi-Timeframe</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Découvrez les combinaisons d'unités de temps (Structure ➔ Déclenchement) et de motifs de bougies les plus rentables de votre historique.
            </p>
          </div>

          {totalClosed === 0 ? (
            <div className="p-12 bg-slate-900 border border-slate-800 rounded-xl text-center">
              <p className="text-sm text-slate-450 font-mono">
                Aucun trade clôturé n'est enregistré. Prenez et fermez des positions pour collecter des données et analyser vos combinaisons optimales.
              </p>
            </div>
          ) : (
            <>
              {/* Cartes de recommandation à fort potentiel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Synergie UT Reine */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-5 rounded-xl shadow-lg relative overflow-hidden">
                  <div className="absolute right-3 top-3 text-emerald-500/10">
                    <TrendingUp className="w-12 h-12" />
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold block mb-1">
                    🏆 Synergie UT Reine
                  </span>
                  {bestTfSynergy ? (
                    <div>
                      <span className="text-xl font-black font-mono text-emerald-400 block mt-2">
                        {bestTfSynergy.structureTimeframe} ➔ {bestTfSynergy.triggerTimeframe}
                      </span>
                      <div className="mt-4 space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Taux de réussite :</span>
                          <span className="font-mono font-bold text-emerald-400">{bestTfSynergy.winRate}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Performance nette :</span>
                          <span className={`font-mono font-bold ${bestTfSynergy.pnlPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {bestTfSynergy.pnlPct >= 0 ? '+' : ''}{bestTfSynergy.pnlPct.toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Échantillon :</span>
                          <span className="font-mono text-slate-300">{bestTfSynergy.tradesCount} trades</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">Données insuffisantes</span>
                  )}
                </div>

                {/* 2. Combinaison Complète Reine */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/20 p-5 rounded-xl shadow-lg relative overflow-hidden">
                  <div className="absolute right-3 top-3 text-emerald-400/5 animate-pulse">
                    <Sparkles className="w-12 h-12" />
                  </div>
                  <span className="text-[10px] text-emerald-400/80 uppercase tracking-widest font-mono font-bold block mb-1 flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping mr-1"></span>
                    <span>🔥 Combo en Or (Golden Match)</span>
                  </span>
                  {bestCompleteCombo ? (
                    <div>
                      <span className="text-lg font-black font-mono text-emerald-400 block mt-2 leading-tight">
                        {bestCompleteCombo.structureTimeframe} ➔ {bestCompleteCombo.triggerTimeframe}
                      </span>
                      <span className="text-xs font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md mt-1.5 inline-block">
                        {bestCompleteCombo.candlePattern}
                      </span>
                      <div className="mt-3 space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Taux de réussite :</span>
                          <span className="font-mono font-bold text-emerald-400">{bestCompleteCombo.winRate}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">PnL cumulé :</span>
                          <span className={`font-mono font-bold ${bestCompleteCombo.pnlPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {bestCompleteCombo.pnlPct >= 0 ? '+' : ''}{bestCompleteCombo.pnlPct.toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Volume :</span>
                          <span className="font-mono text-slate-300">{bestCompleteCombo.tradesCount} trades</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">Données insuffisantes</span>
                  )}
                </div>

                {/* 3. Statistique de Confluence globale */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-5 rounded-xl shadow-lg relative overflow-hidden">
                  <div className="absolute right-3 top-3 text-indigo-500/10">
                    <Activity className="w-12 h-12" />
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold block mb-1">
                    🎯 Diversité Stratégique
                  </span>
                  <div className="mt-2">
                    <span className="text-2xl font-black font-mono text-indigo-400 block">
                      {allCompleteCombos.length}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-1">
                      Combinaisons de confluences uniques testées et documentées dans votre journal.
                    </span>
                    <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
                      Plus vous diversifiez méthodiquement vos tests de timeframes, plus la matrice devient précise pour identifier vos avantages statistiques (edge).
                    </p>
                  </div>
                </div>
              </div>

              {/* Les classements détaillés */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. Tableau des Synergies Temporelles */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">
                      Classement des Synergies d'Unités de Temps
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Combinaisons pures de l'UT de Structure (Analyse) et l'UT de Déclenchement (Entrée).
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 font-mono text-[10px] uppercase pb-2">
                          <th className="py-2.5 px-3">Synergie (Structure ➔ Signal)</th>
                          <th className="py-2.5 px-3 text-center">Trades</th>
                          <th className="py-2.5 px-3 text-center">Win Rate</th>
                          <th className="py-2.5 px-3 text-right">PnL (%)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850">
                        {allTfCombos.map((c, i) => (
                          <tr key={c.key} className="hover:bg-slate-950/40 transition">
                            <td className="py-3 px-3 font-mono font-bold text-slate-200 flex items-center space-x-1.5">
                              {i === 0 && <span className="text-[11px]">🏆</span>}
                              <span>{c.structureTimeframe}</span>
                              <span className="text-slate-600">➔</span>
                              <span className="text-indigo-400">{c.triggerTimeframe}</span>
                            </td>
                            <td className="py-3 px-3 text-center font-mono text-slate-400">{c.tradesCount}</td>
                            <td className="py-3 px-3 text-center font-mono">
                              <span className={`px-1.5 py-0.5 rounded font-bold ${
                                c.winRate >= 60 ? 'bg-emerald-500/10 text-emerald-400' : c.winRate >= 40 ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                              }`}>
                                {c.winRate}%
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-black">
                              <span className={c.pnlPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                {c.pnlPct >= 0 ? '+' : ''}{c.pnlPct.toFixed(2)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. Tableau des Confluences Complètes */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">
                      Top Combinaisons Complètes (Précision)
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Combinaison exacte de la Structure, de l'Unité de temps de signal et de la figure de bougie.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 font-mono text-[10px] uppercase pb-2">
                          <th className="py-2.5 px-3">Combo Complet</th>
                          <th className="py-2.5 px-3 text-center">Trades</th>
                          <th className="py-2.5 px-3 text-center">Win Rate</th>
                          <th className="py-2.5 px-3 text-right">PnL (%)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850">
                        {allCompleteCombos.map((c, i) => (
                          <tr key={c.key} className="hover:bg-slate-950/40 transition">
                            <td className="py-2.5 px-3">
                              <div className="flex flex-col space-y-0.5">
                                <div className="font-mono font-bold text-slate-200 flex items-center space-x-1">
                                  {i === 0 && <span className="text-[11px]">🔥</span>}
                                  <span>{c.structureTimeframe} ➔ {c.triggerTimeframe}</span>
                                </div>
                                <span className="text-[10px] text-indigo-300 font-mono">{c.candlePattern}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono text-slate-400">{c.tradesCount}</td>
                            <td className="py-2.5 px-3 text-center font-mono">
                              <span className={`px-1.5 py-0.5 rounded font-bold ${
                                c.winRate >= 60 ? 'bg-emerald-500/10 text-emerald-400' : c.winRate >= 40 ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                              }`}>
                                {c.winRate}%
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-black">
                              <span className={c.pnlPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                {c.pnlPct >= 0 ? '+' : ''}{c.pnlPct.toFixed(2)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* Coaching & Fractalité */}
              <div className="bg-slate-950 border border-slate-855 rounded-xl p-5 flex items-start space-x-4">
                <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg shrink-0 mt-0.5">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 text-xs">
                  <h4 className="font-bold text-slate-200">💡 Secret de Precision : La Concurrence Fractale</h4>
                  <p className="text-slate-400 leading-relaxed">
                    Le concept de <span className="text-emerald-400 font-semibold">Sniper Look</span> repose sur la fractalité des marchés. Identifier une structure sur une unité de temps supérieure (ex: <span className="font-bold text-slate-300">H4</span> ou <span className="font-bold text-slate-300">D1</span>) permet de connaître la direction institutionnelle du flux. Attendre ensuite un signal de déclenchement sur une unité de temps inférieure (ex: <span className="font-bold text-slate-300">M15</span> ou <span className="font-bold text-slate-300">M5</span>) permet d'optimiser le ratio Risk-Reward avec un Stop Loss ultra-serré et un timing d'entrée de sniper.
                  </p>
                  <p className="text-slate-500 font-mono text-[10px]">
                    Note : Pour maximiser la fiabilité de ces confluences, évitez de prendre des signaux de déclenchement à contre-courant de l'unité de temps de structure majeure.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
