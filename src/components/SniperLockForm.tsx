/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, ShieldAlert, Crosshair, HelpCircle, Check, ArrowDown, ArrowUp, Sparkles, BookOpen } from 'lucide-react';
import { Trade, CandlePattern, Strategy, ChecklistItem, ChecklistCategory, Timeframe } from '../types';

interface SniperLockFormProps {
  onAddTrade: (trade: Omit<Trade, 'id' | 'status'>) => void;
  capital: number;
  strategies: Strategy[];
  checklistItems: ChecklistItem[];
  selectedStrategyId: string;
}

const COMMON_PAIRS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD', 'GBP/JPY', 'XAU/USD (Gold)', 'BTC/USD', 'ETH/USD'];

export default function SniperLockForm({ onAddTrade, capital, strategies, checklistItems, selectedStrategyId }: SniperLockFormProps) {
  const [pair, setPair] = useState('EUR/USD');
  const [customPair, setCustomPair] = useState('');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [entryTime, setEntryTime] = useState('');
  const [riskPct, setRiskPct] = useState(0.5); // par défaut 0.5%
  const [entryPrice, setEntryPrice] = useState<number | ''>('');
  const [stopLoss, setStopLoss] = useState<number | ''>('');
  const [takeProfit, setTakeProfit] = useState<number | ''>('');
  const [candlePattern, setCandlePattern] = useState<CandlePattern>('Pinbar/Marteau');
  const [structureTimeframe, setStructureTimeframe] = useState<Timeframe>('H4');
  const [triggerTimeframe, setTriggerTimeframe] = useState<Timeframe>('M15');

  // Checked items IDs
  const [checkedItemIds, setCheckedItemIds] = useState<string[]>([]);

  // States for calculated real-time sizing
  const [positionSize, setPositionSize] = useState<number | null>(null);
  const [slDistancePct, setSlDistancePct] = useState<number | null>(null);

  // Reset checked items when strategy changes
  useEffect(() => {
    setCheckedItemIds([]);
  }, [selectedStrategyId]);

  const riskAmount = (capital * riskPct) / 100;

  // Real-time calculator effect
  useEffect(() => {
    if (entryPrice && stopLoss) {
      const ep = Number(entryPrice);
      const sl = Number(stopLoss);
      const diff = Math.abs(ep - sl);
      if (diff > 0 && ep > 0) {
        const distPct = (diff / ep) * 100;
        setSlDistancePct(distPct);
        const size = riskAmount / diff;
        setPositionSize(size);
      } else {
        setSlDistancePct(null);
        setPositionSize(null);
      }
    } else {
      setSlDistancePct(null);
      setPositionSize(null);
    }
  }, [entryPrice, stopLoss, riskPct, capital]);

  // Set default current time on mount
  useEffect(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now.getTime() - offset).toISOString().slice(0, 16);
    setEntryTime(localISOTime);
  }, []);

  // Filter checklist items for the selected strategy
  const activeStrategy = strategies.find(s => s.id === selectedStrategyId) || strategies[0];
  const itemsForActiveStrategy = checklistItems.filter(item => item.strategyId === (activeStrategy?.id || ''));

  // Split criteria by required vs optional
  const requiredItems = itemsForActiveStrategy.filter(item => item.isRequired);
  const optionalItems = itemsForActiveStrategy.filter(item => !item.isRequired);

  // Validation: are all mandatory items checked?
  const isStrategyRespected = requiredItems.every(reqItem => checkedItemIds.includes(reqItem.id));

  // Perfection: are ALL items (mandatory AND optional) checked?
  const isChecklistPerfect = itemsForActiveStrategy.length > 0 && itemsForActiveStrategy.every(item => checkedItemIds.includes(item.id));

  // Real-time Risk-to-Reward calculation
  const [initialRR, setInitialRR] = useState<number>(0);
  const [rrError, setRrError] = useState<string | null>(null);

  useEffect(() => {
    if (entryPrice && stopLoss && takeProfit) {
      const ep = Number(entryPrice);
      const sl = Number(stopLoss);
      const tp = Number(takeProfit);

      if (ep === sl) {
        setRrError("Le SL ne peut pas être égal au prix d'entrée.");
        setInitialRR(0);
        return;
      }

      let risk = 0;
      let reward = 0;

      if (direction === 'BUY') {
        risk = ep - sl;
        reward = tp - ep;
        if (risk <= 0) {
          setRrError("Pour un BUY, le Stop Loss doit être inférieur à l'entrée.");
          setInitialRR(0);
          return;
        }
        if (reward <= 0) {
          setRrError("Pour un BUY, le Take Profit doit être supérieur à l'entrée.");
          setInitialRR(0);
          return;
        }
      } else {
        risk = sl - ep;
        reward = ep - tp;
        if (risk <= 0) {
          setRrError("Pour un SELL, le Stop Loss doit être supérieur à l'entrée.");
          setInitialRR(0);
          return;
        }
        if (reward <= 0) {
          setRrError("Pour un SELL, le Take Profit doit être inférieur à l'entrée.");
          setInitialRR(0);
          return;
        }
      }

      setRrError(null);
      const rr = reward / risk;
      setInitialRR(Number(rr.toFixed(2)));
    } else {
      setInitialRR(0);
      setRrError(null);
    }
  }, [entryPrice, stopLoss, takeProfit, direction]);

  const handleToggleItem = (itemId: string) => {
    setCheckedItemIds(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isStrategyRespected) return;

    const finalPair = pair === 'custom' ? customPair.toUpperCase() : pair;
    if (!finalPair) return;

    if (!entryPrice || !stopLoss || !takeProfit) {
      alert("Veuillez saisir tous les niveaux de prix (Entrée, SL, TP).");
      return;
    }

    if (rrError) {
      alert(rrError);
      return;
    }

    onAddTrade({
      strategyId: selectedStrategyId,
      pair: finalPair,
      direction,
      entryTime,
      riskPct: Math.min(riskPct, 1.0), // Force strict 1% max
      capital,
      entryPrice: Number(entryPrice),
      stopLoss: Number(stopLoss),
      takeProfit: Number(takeProfit),
      initialRR,
      candlePattern,
      structureTimeframe,
      triggerTimeframe,
      checkedItemIds,
      isChecklistPerfect,
    });

    // Reset values (except Capital and defaults)
    setEntryPrice('');
    setStopLoss('');
    setTakeProfit('');
    setCheckedItemIds([]);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 shadow-2xl" id="sniper-lock-form-container">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Crosshair className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 font-sans tracking-tight">Le Sniper Lock</h2>
            <p className="text-xs text-slate-400">Verrouillage strict par checklist de stratégie active</p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-[10px] font-mono text-emerald-400 uppercase tracking-widest">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
          <span>Dynamic Checklist Engine</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. Informations de base */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 font-mono flex items-center space-x-2">
            <span>01 / Informations de base</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Paire de devises */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">Paire de devises</label>
              <div className="space-y-2">
                <select
                  value={pair}
                  onChange={(e) => setPair(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                >
                  {COMMON_PAIRS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                  <option value="custom">Autre / Personnalisé</option>
                </select>

                {pair === 'custom' && (
                  <input
                    type="text"
                    placeholder="ex: USD/CHF, SOL/USDT"
                    value={customPair}
                    onChange={(e) => setCustomPair(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase font-mono"
                  />
                )}
              </div>
            </div>

            {/* Structure (Unité de Temps) */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">Structure (Unité de Temps)</label>
              <div className="grid grid-cols-6 gap-0.5 bg-slate-950 p-1 rounded-lg border border-slate-800 font-mono text-[10px]">
                {['M5', 'M15', 'M30', 'H1', 'H4', 'D1'].map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setStructureTimeframe(tf as Timeframe)}
                    className={`py-2 rounded transition-all font-bold ${
                      structureTimeframe === tf
                        ? 'bg-emerald-500 text-slate-950 shadow-md'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Heure d'entrée */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">Date & Heure d'entrée</label>
              <input
                type="datetime-local"
                value={entryTime}
                onChange={(e) => setEntryTime(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>

            {/* Risque engagé (Bloqué à max 1%) */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs text-slate-400 font-medium">Risque Engagé (%)</label>
                <span className="text-[10px] text-rose-400 font-mono">Max 1% Strict</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="1.00"
                  value={riskPct}
                  onChange={(e) => setRiskPct(Math.min(Number(e.target.value), 1.0))}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-8 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-mono">%</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 font-mono">
                Soit <span className="text-rose-400 font-semibold">{riskAmount.toFixed(2)} $</span> à risque (sur {capital.toLocaleString()} $)
              </p>
            </div>
          </div>
        </div>

        {/* 2. Direction & Niveaux de prix */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 font-mono">
            <span>02 / Direction & Niveaux de prix</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Direction */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">Direction</label>
              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setDirection('BUY')}
                  className={`flex items-center justify-center space-x-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                    direction === 'BUY'
                      ? 'bg-emerald-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>ACHAT</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('SELL')}
                  className={`flex items-center justify-center space-x-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                    direction === 'SELL'
                      ? 'bg-rose-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>VENTE</span>
                </button>
              </div>
            </div>

            {/* Prix Entrée */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">Prix d'entrée</label>
              <input
                type="number"
                step="any"
                placeholder="0.0000"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value !== '' ? Number(e.target.value) : '')}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>

            {/* Stop Loss */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium text-rose-400">Stop Loss (SL)</label>
              <input
                type="number"
                step="any"
                placeholder="0.0000"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value !== '' ? Number(e.target.value) : '')}
                required
                className="w-full bg-slate-950 border border-rose-500/30 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-rose-500 font-mono"
              />
            </div>

            {/* Take Profit */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium text-emerald-400">Take Profit (TP)</label>
              <input
                type="number"
                step="any"
                placeholder="0.0000"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value !== '' ? Number(e.target.value) : '')}
                required
                className="w-full bg-slate-950 border border-emerald-500/30 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>
          </div>

          {/* Calculateur de Risque en Temps Réel & Volume de Position */}
          <div className="mt-4 bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-3.5">
            <h4 className="text-[10px] font-bold font-mono uppercase tracking-widest text-[#26a69a] flex items-center space-x-1.5">
              <span>📊 Cockpit de Risque & Dimensionnement</span>
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900/60 rounded-lg p-2.5 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-1">Perte Potentielle</span>
                {entryPrice && stopLoss ? (
                  <span className="text-sm font-black font-mono text-rose-400">
                    -{riskAmount.toFixed(2)} $
                  </span>
                ) : (
                  <span className="text-xs text-slate-600 font-mono">-</span>
                )}
                <span className="text-[9px] text-slate-500 block mt-0.5 font-mono">({riskPct}% du solde)</span>
              </div>

              <div className="bg-slate-900/60 rounded-lg p-2.5 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-1">Distance du Stop Loss</span>
                {slDistancePct !== null ? (
                  <span className="text-sm font-black font-mono text-slate-300">
                    {slDistancePct.toFixed(2)}%
                  </span>
                ) : (
                  <span className="text-xs text-slate-600 font-mono">-</span>
                )}
                <span className="text-[9px] text-slate-500 block mt-0.5 font-mono">de l'entrée</span>
              </div>

              <div className="bg-slate-900/60 rounded-lg p-2.5 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-1">Volume Conseillé</span>
                {positionSize !== null ? (
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-black font-mono text-emerald-400">
                      {positionSize.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[8px] text-[#26a69a] font-mono mt-0.5 font-bold">
                      {(positionSize / 100000).toFixed(3)} Lots standard
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-600 font-mono">-</span>
                )}
              </div>
            </div>

            {/* R:R & Gain Potentiel */}
            <div className="pt-2.5 border-t border-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-xs text-slate-400">Ratio Risk-Reward initial :</span>
              {rrError ? (
                <span className="text-[11px] text-rose-400 font-mono">{rrError}</span>
              ) : initialRR > 0 ? (
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                    initialRR >= 2 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                  }`}>
                    1 : {initialRR}
                  </span>
                  <span className="text-xs font-bold font-mono text-emerald-400">
                    Gain estimé : +{(riskAmount * initialRR).toFixed(2)} $
                  </span>
                </div>
              ) : (
                <span className="text-[11px] text-slate-600 font-mono">Saisissez vos niveaux pour calculer</span>
              )}
            </div>
          </div>
        </div>

        {/* 3. Checklist Dynamique */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 font-mono flex items-center justify-between">
            <span>03 / Checklist Interactive</span>
            <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-mono">
              {requiredItems.length} critères obligatoires requis
            </span>
          </h3>

          {itemsForActiveStrategy.length === 0 ? (
            <div className="p-6 bg-slate-950 rounded-xl border border-slate-850 text-center text-xs text-slate-500">
              Aucun critère n'est configuré pour cette stratégie. Rendez-vous dans l'onglet "Configuration" pour lui ajouter des règles.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Affichage structuré par colonnes de catégories (Structure, Timing, Signal, Gestion) */}
              {(['Structure', 'Timing', 'Signal', 'Gestion'] as ChecklistCategory[]).map(cat => {
                const itemsInCat = itemsForActiveStrategy.filter(item => item.category === cat);
                if (itemsInCat.length === 0) return null;

                return (
                  <div key={cat} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-1.5 border-b border-slate-900 gap-2 mb-1">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide font-mono">
                        {cat}
                      </h4>
                      {cat === 'Structure' && (
                        <div className="flex items-center space-x-1 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 shrink-0">
                          <span className="text-[9px] text-slate-500 font-mono uppercase font-bold">UT :</span>
                          <div className="flex gap-0.5 font-mono text-[9px]">
                            {['M5', 'M15', 'M30', 'H1', 'H4', 'D1'].map((tf) => (
                              <button
                                key={tf}
                                type="button"
                                onClick={() => setStructureTimeframe(tf as Timeframe)}
                                className={`px-1 py-0.5 rounded transition-all font-bold ${
                                  structureTimeframe === tf
                                    ? 'bg-emerald-500 text-slate-950 font-black'
                                    : 'text-slate-500 hover:text-slate-300'
                                }`}
                              >
                                {tf}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3.5">
                      {itemsInCat.map(item => {
                        const isChecked = checkedItemIds.includes(item.id);
                        
                        return (
                          <label key={item.id} className="flex items-start space-x-3 cursor-pointer group">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleItem(item.id)}
                              className="sr-only"
                            />
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all shrink-0 mt-0.5 ${
                              isChecked 
                                ? 'bg-emerald-500 border-emerald-500 text-slate-950' 
                                : item.isRequired
                                ? 'border-rose-500/30 bg-slate-900 group-hover:border-rose-500/60'
                                : 'border-slate-850 bg-slate-900 group-hover:border-slate-700'
                            }`}>
                              {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                            <div className="text-xs">
                              <span className="block text-slate-200 font-medium leading-relaxed">
                                {item.label}
                              </span>
                              {item.isRequired ? (
                                <span className="text-[9px] text-rose-400 font-mono font-bold uppercase tracking-wider block mt-0.5">
                                  ⚠️ Obligatoire
                                </span>
                              ) : (
                                <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block mt-0.5">
                                  Optionnel (Confluence)
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Signal de Déclenchement */}
        <div className="bg-slate-950 p-5 border border-slate-850 rounded-xl space-y-4">
          <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider font-mono">
            Signal de Déclenchement
          </label>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Unité de temps du déclenchement */}
            <div>
              <label className="block text-[11px] text-slate-400 mb-1.5 font-medium">Unité de Temps</label>
              <div className="grid grid-cols-6 gap-0.5 bg-slate-900 p-1 rounded-lg border border-slate-800 font-mono text-[10px]">
                {['M5', 'M15', 'M30', 'H1', 'H4', 'D1'].map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTriggerTimeframe(tf as Timeframe)}
                    className={`py-1.5 rounded transition-all font-bold ${
                      triggerTimeframe === tf
                        ? 'bg-emerald-500 text-slate-950 shadow-md'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Figure / Motif à choisir */}
            <div className="md:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1.5 font-medium font-mono uppercase tracking-wider">Figure de déclenchement</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                {([
                  'Pinbar/Marteau',
                  'Changement de structure',
                  'Avalement',
                  'Étoile du matin/soir',
                  'Épaule tête épaule',
                  'Double top',
                  'Triple top',
                  'Doji de rejet'
                ] as CandlePattern[]).map((pattern) => (
                  <button
                    key={pattern}
                    type="button"
                    onClick={() => setCandlePattern(pattern)}
                    className={`px-3 py-1.5 rounded-lg text-left text-[11px] font-medium transition-all duration-150 border flex items-center justify-between ${
                      candlePattern === pattern
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold shadow-sm shadow-emerald-500/5'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                    }`}
                  >
                    <span>{pattern}</span>
                    {candlePattern === pattern && (
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shrink-0 ml-1"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <p className="text-[10px] text-slate-500 mt-1">Le motif doit être validé par la clôture complète de la bougie sur l'unité de temps sélectionnée.</p>
        </div>

        {/* Section Statut Stratégie & Alerte */}
        <AnimatePresence mode="wait">
          {!isStrategyRespected ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-start space-x-3.5"
            >
              <div className="p-2 bg-rose-500/20 text-rose-400 rounded-lg shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-rose-400 uppercase tracking-wide font-mono">⚠️ Stratégie non respectée</h4>
                <p className="text-slate-300 mt-1 font-sans leading-relaxed">
                  Ce trade ne respecte pas votre charte de trading rigoureuse. L'exécution de ce trade est interdite par votre plan de discipline. Pour débloquer la validation, tous les critères obligatoires configurés pour la stratégie doivent être cochés.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start space-x-3.5"
            >
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div className="text-xs flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-emerald-400 uppercase tracking-wide font-mono">✓ Sniper Lock Validé</h4>
                  {isChecklistPerfect && (
                    <span className="flex items-center space-x-1 text-[9px] bg-emerald-500 text-slate-950 px-1.5 py-0.2 rounded font-black font-mono">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>PERFECT TRADE</span>
                    </span>
                  )}
                </div>
                <p className="text-slate-300 mt-1 font-sans leading-relaxed">
                  {isChecklistPerfect 
                    ? "Félicitations ! Vous respectez à 100% l'intégralité des critères obligatoires et optionnels. C'est un trade parfait de haute discipline !" 
                    : "Tous les critères obligatoires sont validés. Vous êtes autorisé à prendre le trade, mais certains critères de confluence optionnels manquent pour qu'il soit parfait."}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bouton de soumission */}
        <button
          type="submit"
          disabled={!isStrategyRespected || !entryPrice || !stopLoss || !takeProfit || !!rrError}
          className={`w-full py-3.5 rounded-xl text-sm font-bold tracking-wide uppercase transition-all duration-300 flex items-center justify-center space-x-2 ${
            isStrategyRespected && entryPrice && stopLoss && takeProfit && !rrError
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] cursor-pointer'
              : 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
          }`}
        >
          <Crosshair className="w-4 h-4" />
          <span>Valider l'entrée du trade (Locked)</span>
        </button>
      </form>
    </div>
  );
}
