/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trash2, Shield, ShieldAlert, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
import { Trade, Strategy } from '../types';

interface TradeHistoryProps {
  trades: Trade[];
  strategies: Strategy[];
  onClearHistory: () => void;
}

export default function TradeHistory({ trades, strategies, onClearHistory }: TradeHistoryProps) {
  const closedTrades = trades
    .filter(t => t.status.startsWith('CLOSED_'))
    // Trier du plus récent au plus ancien
    .sort((a, b) => new Date(b.exitTime || '').getTime() - new Date(a.exitTime || '').getTime());

  const handleReset = () => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer définitivement tout l'historique des trades ?")) {
      onClearHistory();
    }
  };

  return (
    <div className="space-y-6" id="trade-history-container">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <span>Historique des Trades</span>
            <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-full font-mono">
              {closedTrades.length}
            </span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">Consultez l'historique de vos performances passées et audit de discipline.</p>
        </div>

        {closedTrades.length > 0 && (
          <button
            onClick={handleReset}
            className="flex items-center space-x-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 px-3.5 py-2 rounded-lg border border-rose-500/20 transition text-xs font-bold font-mono"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      {closedTrades.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-xl p-12 text-center">
          <div className="mx-auto w-12 h-12 bg-slate-800/50 text-slate-500 rounded-full flex items-center justify-center mb-4">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-slate-300">Historique vide</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Aucun trade clôturé pour l'instant. Les trades apparaîtront ici dès qu'ils seront clôturés (via TP, SL ou Clôture Manuelle).
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 shadow-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 text-[10px] font-mono uppercase tracking-wider">
                <th className="py-3 px-4">Instrument / Sens</th>
                <th className="py-3 px-4">Système (Stratégie)</th>
                <th className="py-3 px-4">Dates (Entrée / Sortie)</th>
                <th className="py-3 px-4">Niveaux (Entrée / SL / TP)</th>
                <th className="py-3 px-4">Sortie Réc.</th>
                <th className="py-3 px-4">Signal / Structure</th>
                <th className="py-3 px-4 text-center">Discipline</th>
                <th className="py-3 px-4 text-right">PnL (%)</th>
                <th className="py-3 px-4 text-right">PnL ($)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {closedTrades.map((trade) => {
                const isWinner = (trade.pnlPct || 0) > 0;
                const isBE = trade.pnlPct === 0;
                const strategyName = strategies.find(s => s.id === trade.strategyId)?.name || 'Stratégie Standard';
                
                return (
                  <tr key={trade.id} className="hover:bg-slate-850/30 transition duration-150">
                    {/* Paire & Sens */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-100 font-mono text-[13px]">{trade.pair}</div>
                      <div className="mt-1 flex items-center space-x-1">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center space-x-0.5 ${
                          trade.direction === 'BUY'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {trade.direction === 'BUY' ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                          <span>{trade.direction}</span>
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono">
                          Risque: {trade.riskPct}%
                        </span>
                      </div>
                    </td>

                    {/* Système */}
                    <td className="py-3 px-4">
                      <span className="text-[11px] font-bold text-emerald-400 font-mono bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded">
                        🎯 {strategyName}
                      </span>
                    </td>

                    {/* Dates */}
                    <td className="py-3 px-4 text-slate-300 font-mono text-[11px] leading-relaxed">
                      <div>IN: {new Date(trade.entryTime).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                      <div className="text-slate-500 mt-0.5">OUT: {trade.exitTime ? new Date(trade.exitTime).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}</div>
                    </td>

                    {/* Niveaux */}
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400 leading-relaxed">
                      <div>Entrée: <span className="text-slate-200">{trade.entryPrice}</span></div>
                      <div>SL: <span className="text-rose-500/80">{trade.stopLoss}</span> • TP: <span className="text-emerald-500/80">{trade.takeProfit}</span></div>
                    </td>

                    {/* Sortie réelle & Raison */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-200 font-mono text-[11px]">{trade.exitPrice || '-'}</div>
                      <span className={`text-[9px] font-semibold mt-1 inline-block px-1.5 py-0.2 rounded-full ${
                        trade.closeReason === 'TP'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : trade.closeReason === 'SL'
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-indigo-500/15 text-indigo-400'
                      }`}>
                        {trade.closeReason || 'Inconnu'}
                      </span>
                    </td>

                    {/* Signal & Structure */}
                    <td className="py-3 px-4 text-slate-300">
                      <div className="flex flex-col space-y-1">
                        <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-850 text-[11px] font-mono text-indigo-300 w-fit">
                          {trade.triggerTimeframe || 'M15'} • {trade.candlePattern}
                        </span>
                        {trade.structureTimeframe && (
                          <span className="text-[10px] text-slate-500 font-mono">
                            Structure: <span className="text-slate-400 font-bold">{trade.structureTimeframe}</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Discipline */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center">
                        {trade.isChecklistPerfect ? (
                          <div className="p-1 bg-emerald-500/10 text-emerald-400 rounded-full" title="Checklist 100% respectée">
                            <Shield className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="p-1 bg-rose-500/10 text-rose-400 rounded-full" title="Déviation - checklist non respectée">
                            <ShieldAlert className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </td>

                    {/* PnL % */}
                    <td className="py-3 px-4 text-right font-mono font-bold text-sm">
                      <span className={
                        isWinner 
                          ? 'text-emerald-400' 
                          : isBE 
                          ? 'text-indigo-400' 
                          : 'text-rose-400'
                      }>
                        {isWinner ? '+' : ''}{trade.pnlPct?.toFixed(2)} %
                      </span>
                    </td>

                    {/* PnL $ */}
                    <td className="py-3 px-4 text-right font-mono font-bold text-sm">
                      <span className={
                        isWinner 
                          ? 'text-emerald-400' 
                          : isBE 
                          ? 'text-indigo-400' 
                          : 'text-rose-400'
                      }>
                        {isWinner ? '+' : ''}{trade.pnlAmount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
