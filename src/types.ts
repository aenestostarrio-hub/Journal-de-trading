/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CandlePattern = 
  | 'Pinbar/Marteau' 
  | 'Changement de structure' 
  | 'Avalement' 
  | 'Étoile du matin/soir' 
  | 'Épaule tête épaule' 
  | 'Double top' 
  | 'Triple top' 
  | 'Doji de rejet';

export type Timeframe = 'M5' | 'M15' | 'M30' | 'H1' | 'H4' | 'D1';

export type ChecklistCategory = 'Structure' | 'Timing' | 'Signal' | 'Gestion';

export interface Strategy {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  maxRiskPct?: number;           // Risque maximum autorisé en % du capital par trade (par défaut 1%)
  breakevenRule?: string;         // Règle de mise à Breakeven libre
  partialProfitRule?: string;     // Règle de prise de profits partiels libre
}

export interface ChecklistItem {
  id: string;
  strategyId: string;
  label: string;
  category: ChecklistCategory;
  isRequired: boolean;
}

export type TradeStatus = 'ACTIVE' | 'ACTIVE_BE' | 'CLOSED_TP' | 'CLOSED_SL' | 'CLOSED_MANUAL';

export interface Trade {
  id: string;
  strategyId: string;            // Liaison avec la stratégie sélectionnée
  pair: string;                 // ex: EUR/USD, BTC/USD, etc.
  direction: 'BUY' | 'SELL';
  entryTime: string;            // datetime-local string
  riskPct: number;              // en % du capital, bloqué à max 1%
  capital: number;              // capital fictif ou réel pour les calculs de gains
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  initialRR: number;            // Risk-to-Reward initial
  candlePattern: CandlePattern;
  structureTimeframe?: Timeframe;
  triggerTimeframe?: Timeframe;
  checkedItemIds: string[];     // IDs des critères cochés dans la checklist
  isChecklistPerfect: boolean;  // true si TOUS les critères (obligatoires ET optionnels) ont été cochés
  status: TradeStatus;
  
  // Clôture
  exitPrice?: number;
  exitTime?: string;
  pnlPct?: number;              // Gain ou perte final en % du capital
  pnlAmount?: number;           // Gain ou perte final en devises (ex: €/$)
  closeReason?: string;         // 'TP', 'SL' ou 'Manuel'
}

export interface TradingMetrics {
  winRate: number;              // % de trades gagnants (TP ou Manuel positif)
  profitFactor: number;         // Total Gains / Total Pertes
  avgRealizedRR: number;        // RR moyen réellement encaissé
  disciplineScore: number;      // % de trades pris avec checklist 100% parfaite
  totalTrades: number;
  activeTradesCount: number;
  totalGainsPct: number;        // Performance globale cumulée en %
}

