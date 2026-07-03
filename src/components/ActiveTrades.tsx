/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, TrendingUp, TrendingDown, Clock, CheckCircle2, XCircle, ArrowUpRight, ArrowDownRight, Edit2 } from 'lucide-react';
import { Trade, Strategy } from '../types';

interface ActiveTradesProps {
  trades: Trade[];
  strategies: Strategy[];
  onUpdateTradeStatus: (id: string, updates: Partial<Trade>) => void;
}

export default function ActiveTrades({ trades, strategies, onUpdateTradeStatus }: ActiveTradesProps) {
  const activeTrades = trades.filter(t => t.status === 'ACTIVE' || t.status === 'ACTIVE_BE');
  const [manualCloseId, setManualCloseId] = useState<string | null>(null);
  const [manualExitPrice, setManualExitPrice] = useState<number | ''>('');

  const handleSecureToBE = (trade: Trade) => {
    onUpdateTradeStatus(trade.id, {
      status: 'ACTIVE_BE',
      stopLoss: trade.entryPrice,
    });
  };

  const handleCloseTP = (trade: Trade) => {
    const pnlPct = trade.riskPct * trade.initialRR;
    const pnlAmount = (trade.capital * pnlPct) / 100;
    
    onUpdateTradeStatus(trade.id, {
      status: 'CLOSED_TP',
      exitPrice: trade.takeProfit,
      exitTime: new Date().toISOString(),
      pnlPct,
      pnlAmount,
      closeReason: 'TP',
    });
  };

  const handleCloseSL = (trade: Trade) => {
    const isBE = trade.status === 'ACTIVE_BE';
    const pnlPct = isBE ? 0 : -trade.riskPct;
    const pnlAmount = (trade.capital * pnlPct) / 100;

    onUpdateTradeStatus(trade.id, {
      status: 'CLOSED_SL',
      exitPrice: trade.stopLoss,
      exitTime: new Date().toISOString(),
      pnlPct,
      pnlAmount,
      closeReason: 'SL',
    });
  };

  const handleOpenManualClose = (trade: Trade) => {
    setManualCloseId(trade.id);
    setManualExitPrice(trade.entryPrice);
  };

  const handleManualCloseSubmit = (e: React.FormEvent, trade: Trade) => {
    e.preventDefault();
    if (!manualExitPrice) return;

    const exitPrice = Number(manualExitPrice);
    const stopDistance = Math.abs(trade.entryPrice - trade.stopLoss);
    
    if (stopDistance === 0) return;

    let pnlPct = 0;
    if (trade.direction === 'BUY') {
      pnlPct = trade.riskPct * ((exitPrice - trade.entryPrice) / stopDistance);
    } else {
      pnlPct = trade.riskPct * ((trade.entryPrice - exitPrice) / stopDistance);
    }

    const pnlAmount = (trade.capital * pnlPct) / 100;

    onUpdateTradeStatus(trade.id, {
      status: 'CLOSED_MANUAL',
      exitPrice,
      exitTime: new Date().toISOString(),
      pnlPct: Number(pnlPct.toFixed(3)),
      pnlAmount: Number(pnlAmount.toFixed(2)),
      closeReason: 'Manuel',
    });

    setManualCloseId(null);
    setManualExitPrice('');
  };

  return (
    <div className="space-y-6" id="active-trades-container">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <span>Trades en Cours</span>
            <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-full font-mono">
              {activeTrades.length}
            </span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">Gérez et suivez le cycle de vie de vos positions actives.</p>
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {activeTrades.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-slate-900/50 border border-slate-800 border-dashed rounded-xl p-12 text-center"
          >
            <div className="mx-auto w-12 h-12 bg-slate-800/50 text-slate-500 rounded-full flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-300">Aucune position active</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Utilisez l'onglet "Le Sniper Lock" pour analyser le marché et valider de nouvelles entrées de trading disciplinées.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeTrades.map((trade) => {
              const isBE = trade.status === 'ACTIVE_BE';
              const riskAmount = (trade.capital * trade.riskPct) / 100;
              const potentialGain = riskAmount * trade.initialRR;
              const strategyName = strategies.find(s => s.id === trade.strategyId)?.name || 'Stratégie Standard';
              
              return (
                <motion.div
                  key={trade.id}
                  layoutId={`trade-card-${trade.id}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl"
                >
                  {/* Header de la carte */}
                  <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wide">{trade.pair}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center space-x-1 ${
                          trade.direction === 'BUY'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {trade.direction === 'BUY' ? (
                            <>
                              <ArrowUpRight className="w-3 h-3" />
                              <span>BUY</span>
                            </>
                          ) : (
                            <>
                              <ArrowDownRight className="w-3 h-3" />
                              <span>SELL</span>
                            </>
                          )}
                        </span>
                        {isBE && (
                          <span className="bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-[9px] font-mono px-2 py-0.5 rounded flex items-center space-x-1">
                            <ShieldCheck className="w-3 h-3" />
                            <span>BE SECURED</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10">
                          🎯 {strategyName}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(trade.entryTime).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-mono">Risque</span>
                      <span className="text-xs font-bold text-rose-400 font-mono">
                        {trade.riskPct}% ({riskAmount.toFixed(1)} $)
                      </span>
                    </div>
                  </div>

                  {/* Corps de la carte */}
                  <div className="p-5 space-y-4">
                    {/* Niveaux de prix */}
                    <div className="grid grid-cols-3 gap-3 bg-slate-950 p-3 rounded-lg border border-slate-850 text-center">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Stop Loss (SL)</span>
                        <span className={`text-xs font-bold font-mono block mt-1 ${isBE ? 'text-indigo-400' : 'text-rose-400'}`}>
                          {trade.stopLoss}
                        </span>
                      </div>
                      <div className="border-x border-slate-800">
                        <span className="text-[10px] text-slate-500 block">Prix Entrée</span>
                        <span className="text-xs font-bold text-slate-200 font-mono block mt-1">
                          {trade.entryPrice}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Take Profit (TP)</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono block mt-1">
                          {trade.takeProfit}
                        </span>
                      </div>
                    </div>

                    {/* R:R & Gains Potentiels */}
                    <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-400">Risk-Reward :</span>
                        <span className="font-bold text-slate-100 font-mono bg-slate-800 px-2 py-0.5 rounded">
                          1 : {trade.initialRR}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400">Gain TP : </span>
                        <span className="font-bold text-emerald-400 font-mono">+{potentialGain.toFixed(1)} $</span>
                      </div>
                    </div>

                    {/* UT de Structure */}
                    {trade.structureTimeframe && (
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>UT Structure :</span>
                        <span className="font-semibold text-slate-300 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-850">
                          {trade.structureTimeframe}
                        </span>
                      </div>
                    )}

                    {/* Signal de déclenchement */}
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Signal de déclenchement :</span>
                      <span className="font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full text-[11px]">
                        {trade.triggerTimeframe || 'M15'} • {trade.candlePattern}
                      </span>
                    </div>

                    {/* Actions de gestion */}
                    <div className="space-y-2.5 pt-3 border-t border-slate-850">
                      {/* Ligne sécurisation Breakeven */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Protection capital :</span>
                        <button
                          onClick={() => handleSecureToBE(trade)}
                          disabled={isBE}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            isBE 
                              ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                              : 'bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 hover:text-indigo-200 cursor-pointer'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{isBE ? 'Sécurisé à BE' : 'Sécuriser à Breakeven'}</span>
                        </button>
                      </div>

                      {/* Ligne clôture définitive */}
                      <div className="space-y-2 pt-2">
                        <span className="text-xs text-slate-400 block">Dénouement du trade :</span>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => handleCloseTP(trade)}
                            className="flex items-center justify-center space-x-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs transition duration-200 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Touché TP</span>
                          </button>
                          
                          <button
                            onClick={() => handleCloseSL(trade)}
                            className="flex items-center justify-center space-x-1 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-lg text-xs transition duration-200 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Touché SL</span>
                          </button>

                          <button
                            onClick={() => handleOpenManualClose(trade)}
                            className="flex items-center justify-center space-x-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 font-bold rounded-lg text-xs transition duration-200 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Manuel</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Tiroir d'édition pour clôture manuelle */}
                    <AnimatePresence>
                      {manualCloseId === trade.id && (
                        <motion.form
                          onSubmit={(e) => handleManualCloseSubmit(e, trade)}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-3 mt-3 overflow-hidden"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-indigo-400">Clôture Manuelle Position</span>
                            <button
                              type="button"
                              onClick={() => setManualCloseId(null)}
                              className="text-slate-500 hover:text-slate-300 text-xs"
                            >
                              Annuler
                            </button>
                          </div>
                          
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">Prix de sortie (Exit Price)</label>
                            <input
                              type="number"
                              step="any"
                              required
                              value={manualExitPrice}
                              onChange={(e) => setManualExitPrice(e.target.value !== '' ? Number(e.target.value) : '')}
                              className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full py-1.5 bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold rounded text-xs transition duration-200"
                          >
                            Valider Clôture Manuelle
                          </button>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
