-- Schema SQL Mis à Jour - Journal de Trading Multi-Stratégies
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
);

-- Index pour optimiser les performances de requêtes sur les statistiques par stratégie
CREATE INDEX IF NOT EXISTS idx_trades_strategy_id ON trades(strategy_id);
CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status);
CREATE INDEX IF NOT EXISTS idx_checklist_items_strategy_id ON checklist_items(strategy_id);

-- Trigger de mise à jour updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_strategies_updated_at
    BEFORE UPDATE ON strategies
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_trades_updated_at
    BEFORE UPDATE ON trades
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();
