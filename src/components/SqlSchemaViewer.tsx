/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Copy, Check, FileText, Server, Cpu } from 'lucide-react';

export default function SqlSchemaViewer() {
  const [copied, setCopied] = useState(false);

  const sqlCode = `-- Schema SQL Mis à Jour - Journal de Trading Multi-Stratégies
-- Compatible avec PostgreSQL / Supabase

-- Activation de l'extension UUID si nécessaire
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table de profil ou paramètres de l'utilisateur
CREATE TABLE IF NOT EXISTS user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE, -- Lier à l'auth de Supabase
    capital NUMERIC(15, 2) NOT NULL DEFAULT 10000.00,
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table des STRATÉGIES
CREATE TABLE IF NOT EXISTS strategies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table des CRITÈRES DE CHECKLIST (Dynamiques)
CREATE TABLE IF NOT EXISTS checklist_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    strategy_id UUID NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
    label VARCHAR(255) NOT NULL, -- ex: 'Le prix rebondit-il sur une Trendline oblique ?'
    category VARCHAR(50) NOT NULL CHECK (category IN ('Structure', 'Timing', 'Signal', 'Gestion')),
    is_required BOOLEAN NOT NULL DEFAULT TRUE, -- TRUE = obligatoire pour exécuter le trade, FALSE = optionnel/confluence
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table principale des TRADES (Mise à jour)
CREATE TABLE IF NOT EXISTS trades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID, -- Optionnel, pour l'authentification multi-utilisateurs
    strategy_id UUID NOT NULL REFERENCES strategies(id) ON DELETE RESTRICT, -- Liaison obligatoire à une stratégie
    pair VARCHAR(20) NOT NULL, -- ex: 'EUR/USD', 'BTC/USDT'
    direction VARCHAR(10) NOT NULL CHECK (direction IN ('BUY', 'SELL')),
    entry_time TIMESTAMP WITH TIME ZONE NOT NULL,
    risk_pct NUMERIC(5, 2) NOT NULL CHECK (risk_pct <= 1.00), -- Limite stricte à 1% max
    capital_at_entry NUMERIC(15, 2) NOT NULL,
    entry_price NUMERIC(18, 8) NOT NULL,
    stop_loss NUMERIC(18, 8) NOT NULL,
    take_profit NUMERIC(18, 8) NOT NULL,
    initial_rr NUMERIC(10, 2) NOT NULL, -- Risk-Reward calculé
    candle_pattern VARCHAR(50) NOT NULL, -- ex: 'Pinbar/Marteau', 'Avalement', etc.
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ACTIVE_BE', 'CLOSED_TP', 'CLOSED_SL', 'CLOSED_MANUAL')),
    is_checklist_perfect BOOLEAN NOT NULL DEFAULT FALSE, -- Indique si 100% de la checklist (obligatoires + optionnels) a été cochée
    
    -- Clôture du trade
    exit_price NUMERIC(18, 8),
    exit_time TIMESTAMP WITH TIME ZONE,
    pnl_pct NUMERIC(10, 2), -- ex: +3.00% ou -1.00%
    pnl_amount NUMERIC(15, 2), -- ex: +300.00$
    close_reason VARCHAR(20) CHECK (close_reason IN ('TP', 'SL', 'Manuel')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table de liaison des critères cochés pour chaque trade (Relation Many-to-Many entre trades et checklist_items)
CREATE TABLE IF NOT EXISTS trade_checked_items (
    trade_id UUID REFERENCES trades(id) ON DELETE CASCADE,
    item_id UUID REFERENCES checklist_items(id) ON DELETE CASCADE,
    PRIMARY KEY (trade_id, item_id)
);`;

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="sql-schema-viewer">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">Architecture Relationnelle Multi-Stratégies</h2>
              <p className="text-sm text-slate-400 mt-1">Schéma SQL mis à jour PostgreSQL / Supabase avec support des checklists personnalisées.</p>
            </div>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-4 py-2 rounded-lg border border-slate-700 transition duration-200 text-sm"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copié !</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copier le Schéma</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-start space-x-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg mt-0.5">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Prêt pour Supabase</h4>
              <p className="text-xs text-slate-400 mt-1">Copiez ce code et exécutez-le dans l'éditeur SQL de votre instance cloud.</p>
            </div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-start space-x-3">
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg mt-0.5">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Gestion des Critères</h4>
              <p className="text-xs text-slate-400 mt-1">Chaque critère est lié à une stratégie parente et catégorisé (Structure, Timing, Signal...).</p>
            </div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-start space-x-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg mt-0.5">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Liaisons Intègres</h4>
              <p className="text-xs text-slate-400 mt-1">L'historique des critères cochés est sauvegardé dans une table de jointure pour auditer la discipline.</p>
            </div>
          </div>
        </div>

        <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-400 font-mono">
            <span>schema_multi_strategies.sql</span>
            <span>PostgreSQL / Supabase</span>
          </div>
          <pre className="p-4 overflow-x-auto text-xs font-mono text-slate-300 leading-relaxed max-h-[400px]">
            <code>{sqlCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
