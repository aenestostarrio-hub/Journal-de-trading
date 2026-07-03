/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Shield, 
  AlertCircle, 
  LayoutGrid, 
  HelpCircle, 
  Save, 
  Info, 
  ArrowRight,
  TrendingUp,
  FileText,
  Target
} from 'lucide-react';
import { Strategy, ChecklistItem, ChecklistCategory } from '../types';

interface StrategyConfigProps {
  strategies: Strategy[];
  checklistItems: ChecklistItem[];
  onAddStrategy: (
    name: string, 
    description: string, 
    maxRiskPct?: number, 
    breakevenRule?: string, 
    partialProfitRule?: string
  ) => void;
  onUpdateStrategy: (
    id: string, 
    name: string, 
    description: string, 
    maxRiskPct?: number, 
    breakevenRule?: string, 
    partialProfitRule?: string
  ) => void;
  onDeleteStrategy: (id: string) => void;
  onAddChecklistItem: (strategyId: string, label: string, category: ChecklistCategory, isRequired: boolean) => void;
  onUpdateChecklistItem: (id: string, label: string, category: ChecklistCategory, isRequired: boolean) => void;
  onDeleteChecklistItem: (id: string) => void;
}

export default function StrategyConfig({
  strategies,
  checklistItems,
  onAddStrategy,
  onUpdateStrategy,
  onDeleteStrategy,
  onAddChecklistItem,
  onUpdateChecklistItem,
  onDeleteChecklistItem
}: StrategyConfigProps) {
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>(strategies[0]?.id || '');

  // State for creating new strategy
  const [newStrategyName, setNewStrategyName] = useState('');
  const [newStrategyDesc, setNewStrategyDesc] = useState('');
  const [newMaxRiskPct, setNewMaxRiskPct] = useState<number>(1.0);
  const [newBreakevenRule, setNewBreakevenRule] = useState('');
  const [newPartialProfitRule, setNewPartialProfitRule] = useState('');
  const [isAddingStrategy, setIsAddingStrategy] = useState(false);

  // States for editing currently selected strategy
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editMaxRiskPct, setEditMaxRiskPct] = useState<number>(1.0);
  const [editBreakevenRule, setEditBreakevenRule] = useState('');
  const [editPartialProfitRule, setEditPartialProfitRule] = useState('');
  const [isEditingStrategy, setIsEditingStrategy] = useState(false);

  // State for creating new checklist item
  const [newLabel, setNewLabel] = useState('');
  const [newCategory, setNewCategory] = useState<ChecklistCategory>('Structure');
  const [newIsRequired, setNewIsRequired] = useState(true);

  // State for editing checklist item
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editCategory, setEditCategory] = useState<ChecklistCategory>('Structure');
  const [editIsRequired, setEditIsRequired] = useState(true);

  // Auto-select first strategy if none is selected
  React.useEffect(() => {
    if (strategies.length > 0 && (!selectedStrategyId || !strategies.some(s => s.id === selectedStrategyId))) {
      const firstId = strategies[0].id;
      setSelectedStrategyId(firstId);
      
      const firstStrat = strategies[0];
      setEditName(firstStrat.name);
      setEditDesc(firstStrat.description);
      setEditMaxRiskPct(firstStrat.maxRiskPct ?? 1.0);
      setEditBreakevenRule(firstStrat.breakevenRule ?? '');
      setEditPartialProfitRule(firstStrat.partialProfitRule ?? '');
    }
  }, [strategies, selectedStrategyId]);

  // Sync edit form fields when selected strategy changes
  const handleSelectStrategy = (strat: Strategy) => {
    setSelectedStrategyId(strat.id);
    setEditName(strat.name);
    setEditDesc(strat.description);
    setEditMaxRiskPct(strat.maxRiskPct ?? 1.0);
    setEditBreakevenRule(strat.breakevenRule ?? '');
    setEditPartialProfitRule(strat.partialProfitRule ?? '');
    setIsEditingStrategy(false);
  };

  const handleCreateStrategy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStrategyName) return;
    onAddStrategy(
      newStrategyName, 
      newStrategyDesc, 
      newMaxRiskPct, 
      newBreakevenRule, 
      newPartialProfitRule
    );
    // Reset fields
    setNewStrategyName('');
    setNewStrategyDesc('');
    setNewMaxRiskPct(1.0);
    setNewBreakevenRule('');
    setNewPartialProfitRule('');
    setIsAddingStrategy(false);
  };

  const handleSaveStrategyEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName || !selectedStrategyId) return;
    onUpdateStrategy(
      selectedStrategyId,
      editName,
      editDesc,
      editMaxRiskPct,
      editBreakevenRule,
      editPartialProfitRule
    );
    setIsEditingStrategy(false);
  };

  const handleCreateChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel || !selectedStrategyId) return;
    onAddChecklistItem(selectedStrategyId, newLabel, newCategory, newIsRequired);
    setNewLabel('');
    setNewIsRequired(true);
  };

  const handleStartEditItem = (item: ChecklistItem) => {
    setEditingItemId(item.id);
    setEditLabel(item.label);
    setEditCategory(item.category);
    setEditIsRequired(item.isRequired);
  };

  const handleSaveItemEdit = () => {
    if (!editLabel || !editingItemId) return;
    onUpdateChecklistItem(editingItemId, editLabel, editCategory, editIsRequired);
    setEditingItemId(null);
  };

  const activeStrategy = strategies.find(s => s.id === selectedStrategyId);
  const itemsForActiveStrategy = checklistItems.filter(item => item.strategyId === (activeStrategy?.id || ''));

  // 1. EMPTY STATE GLOBAL : Si l'utilisateur n'a créé aucune stratégie
  if (strategies.length === 0 && !isAddingStrategy) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-24 px-6 bg-[#090e18]/80 border border-slate-900/60 rounded-2xl max-w-2xl mx-auto space-y-8 shadow-2xl" id="strategy-empty-state">
        <div className="p-5 bg-emerald-500/10 text-[#26a69a] rounded-full border border-[#26a69a]/20 animate-pulse">
          <Target className="w-12 h-12" />
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-slate-100 tracking-tight font-sans">Aucune Stratégie Configurée</h2>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed font-sans">
            🚀 Aucun système actif. Créez votre première stratégie pour armer le Sniper Lock.
          </p>
        </div>
        <button
          onClick={() => setIsAddingStrategy(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold text-sm rounded-xl transition duration-150 cursor-pointer shadow-lg shadow-emerald-500/10 font-mono uppercase tracking-wider"
        >
          <span>+ Créer un nouveau système</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="strategy-config-container">
      {/* En-tête de la page */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-100 tracking-tight font-sans">Configuration & Systèmes de Trading</h1>
          <p className="text-xs text-slate-400 mt-1">
            Gérez vos règles strictes de trading, du risque maximal à la prise de profits, en passant par vos checklists personnalisées.
          </p>
        </div>
        {!isAddingStrategy && (
          <button
            onClick={() => {
              setNewStrategyName('');
              setNewStrategyDesc('');
              setNewMaxRiskPct(1.0);
              setNewBreakevenRule('');
              setNewPartialProfitRule('');
              setIsAddingStrategy(true);
            }}
            className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border border-emerald-500/20 hover:border-emerald-500/40 text-xs font-bold text-emerald-400 hover:text-emerald-300 rounded-lg transition shrink-0 cursor-pointer shadow-sm font-mono uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Système</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* COLONNE GAUCHE (4 Cols): Liste des systèmes existants */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center space-x-1.5">
              <span>Mes Systèmes de Trading</span>
              <span className="bg-slate-950 px-2 py-0.5 rounded text-[10px] text-slate-500">
                {strategies.length}
              </span>
            </h3>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
            {strategies.map((strat) => {
              const isSelected = strat.id === selectedStrategyId;
              const ruleCount = checklistItems.filter(item => item.strategyId === strat.id).length;

              return (
                <div
                  key={strat.id}
                  onClick={() => handleSelectStrategy(strat)}
                  className={`p-4 rounded-xl border transition-all text-left cursor-pointer relative group ${
                    isSelected 
                      ? 'bg-[#0a0f1d] border-[#26a69a]/40 shadow-xl shadow-emerald-500/2' 
                      : 'bg-[#070b13] border-slate-900 hover:bg-slate-900/20 hover:border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className={`font-bold text-sm tracking-tight ${isSelected ? 'text-emerald-400 font-sans' : 'text-slate-200'}`}>
                      🎯 {strat.name}
                    </span>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Supprimer la stratégie "${strat.name}" et TOUS les critères de checklist associés ?`)) {
                          onDeleteStrategy(strat.id);
                          if (isSelected) {
                            setSelectedStrategyId(strategies.find(s => s.id !== strat.id)?.id || '');
                          }
                        }
                      }}
                      className="p-1 text-slate-600 hover:text-rose-400 rounded-md hover:bg-rose-500/10 transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title="Supprimer la stratégie"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {strat.description || 'Aucune description renseignée.'}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-900/60 flex flex-wrap gap-2 items-center justify-between text-[10px] text-slate-500 font-mono">
                    <div className="flex items-center space-x-1 text-rose-400 bg-rose-500/5 px-2 py-0.5 rounded border border-rose-500/10">
                      <span>Risk Max:</span>
                      <span className="font-bold">{strat.maxRiskPct ?? 1.0}%</span>
                    </div>
                    <span className="bg-slate-950 px-2 py-0.5 rounded text-slate-400 border border-slate-900">
                      {ruleCount} condition{ruleCount > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COLONNE DROITE (8 Cols): Création ou Édition active */}
        <div className="lg:col-span-8">
          
          {/* A. FORMULAIRE D'AJOUT DE SYSTÈME (Générateur de Règles vierge) */}
          {isAddingStrategy ? (
            <form onSubmit={handleCreateStrategy} className="bg-[#070b13] border border-slate-900 rounded-xl p-5 md:p-6 shadow-xl space-y-6">
              <div className="flex justify-between items-center pb-3 border-b border-slate-900">
                <div className="flex items-center space-x-2">
                  <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Plus className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-bold text-slate-100 uppercase tracking-wide font-mono">
                    Générateur de Règles : Nouveau Système
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddingStrategy(false)}
                  className="p-1 text-slate-500 hover:text-slate-300 rounded hover:bg-slate-900 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Phase A: Informations Générales & Capital */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono border-l-2 border-emerald-500 pl-2">
                  Phase 1 : Informations Générales & Risque
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs text-slate-400 mb-1.5 font-medium">Nom de la stratégie <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="ex: FMA 100 H4 Sniper"
                      value={newStrategyName}
                      onChange={(e) => setNewStrategyName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5 font-medium">Risque Max par trade (%) <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={newMaxRiskPct}
                        onChange={(e) => setNewMaxRiskPct(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-8 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-mono">%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 font-medium">Logique Globale / Description</label>
                  <textarea
                    placeholder="Décrivez précisément la logique de ce système (structures, confluences prioritaires, etc.)"
                    value={newStrategyDesc}
                    onChange={(e) => setNewStrategyDesc(e.target.value)}
                    className="w-full h-20 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Phase C: Gestion des Sorties & Scénarios */}
              <div className="space-y-4 pt-4 border-t border-slate-900/60">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono border-l-2 border-[#26a69a] pl-2">
                  Phase 2 : Gestion des Sorties & Scénarios (Pendant le Trade)
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs text-slate-400 font-medium">Critère de Breakeven (BE)</label>
                      <span className="text-[10px] text-slate-500 font-mono">Optionnel</span>
                    </div>
                    <input
                      type="text"
                      placeholder="ex: Passer à BE dès que le ratio atteint 1:1"
                      value={newBreakevenRule}
                      onChange={(e) => setNewBreakevenRule(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs text-slate-400 font-medium">Prise de Profits Partiels</label>
                      <span className="text-[10px] text-slate-500 font-mono">Optionnel</span>
                    </div>
                    <input
                      type="text"
                      placeholder="ex: Clôturer 50% sur le premier Key Level"
                      value={newPartialProfitRule}
                      onChange={(e) => setNewPartialProfitRule(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Validation */}
              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setIsAddingStrategy(false)}
                  className="px-4 py-2 text-xs bg-slate-950 hover:bg-slate-900 text-slate-400 border border-slate-850 hover:border-slate-800 rounded-lg font-mono uppercase transition cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold rounded-lg font-mono uppercase tracking-wide transition flex items-center space-x-1.5 cursor-pointer shadow-md shadow-emerald-500/5"
                >
                  <Check className="w-4 h-4" />
                  <span>Créer le système</span>
                </button>
              </div>
            </form>
          ) : activeStrategy ? (
            /* B. INTERFACE DE VISUALISATION/EDITION D'UN SYSTEME EXISTANT */
            <div className="space-y-6">
              
              {/* Carte 1 & 3 : Configuration du Système (Édition Inline) */}
              <div className="bg-[#070b13] border border-slate-900 rounded-xl p-5 shadow-xl">
                <div className="flex justify-between items-center pb-3 border-b border-slate-900 mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="p-1.5 bg-[#26a69a]/10 text-[#26a69a] rounded-lg">
                      <FileText className="w-4 h-4" />
                    </span>
                    <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide font-mono">
                      Spécifications du Système : {activeStrategy.name}
                    </h3>
                  </div>
                  {!isEditingStrategy ? (
                    <button
                      onClick={() => setIsEditingStrategy(true)}
                      className="flex items-center space-x-1 px-2.5 py-1 text-[10px] bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-[#26a69a] rounded transition font-mono uppercase"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Modifier</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsEditingStrategy(false)}
                      className="flex items-center space-x-1 px-2.5 py-1 text-[10px] bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-500 hover:text-slate-300 rounded transition font-mono uppercase"
                    >
                      <X className="w-3 h-3" />
                      <span>Annuler</span>
                    </button>
                  )}
                </div>

                {isEditingStrategy ? (
                  /* Formulaire d'édition de la stratégie */
                  <form onSubmit={handleSaveStrategyEdit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-slate-500 mb-1">Nom de la stratégie</label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-sans focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Risque Max par trade (%)</label>
                        <div className="relative">
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={editMaxRiskPct}
                            onChange={(e) => setEditMaxRiskPct(Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-2.5 pr-7 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          <span className="absolute right-2.5 top-2 text-xs text-slate-600 font-mono">%</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 mb-1">Description / Logique globale</label>
                      <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full h-16 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-sans resize-none leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-900/60">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Critère de Breakeven (BE)</label>
                        <input
                          type="text"
                          placeholder="Pas de règle spécifiée"
                          value={editBreakevenRule}
                          onChange={(e) => setEditBreakevenRule(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Règle de profits partiels</label>
                        <input
                          type="text"
                          placeholder="Pas de règle spécifiée"
                          value={editPartialProfitRule}
                          onChange={(e) => setEditPartialProfitRule(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-900">
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-lg transition font-mono uppercase tracking-wide flex items-center space-x-1 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Enregistrer</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Affichage passif des informations */
                  <div className="space-y-4">
                    <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900 space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">LOGIQUE GLOBALE</span>
                      <p className="text-xs text-slate-300 leading-relaxed font-sans">
                        {activeStrategy.description || "Aucune description de la logique globale n'a été rédigée."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900/60 space-y-1">
                        <span className="text-[10px] font-mono font-bold text-[#26a69a] uppercase">CRITÈRE DE BREAKEVEN</span>
                        <p className="text-xs text-slate-300 font-sans italic">
                          {activeStrategy.breakevenRule || "Aucune règle spécifiée."}
                        </p>
                      </div>

                      <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900/60 space-y-1">
                        <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">PROFITS PARTIELS</span>
                        <p className="text-xs text-slate-300 font-sans italic">
                          {activeStrategy.partialProfitRule || "Aucune règle spécifiée."}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Carte 2: Constructeur de Checklist Dynamique (Entrée du Trade) */}
              <div className="bg-[#070b13] border border-slate-900 rounded-xl p-5 shadow-xl space-y-5">
                <div className="flex items-center space-x-2 pb-3 border-b border-slate-900">
                  <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Target className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide font-mono">
                    Constructeur de Checklist Dynamique
                  </h3>
                </div>

                {/* Formulaire rapide pour ajouter une condition */}
                <form onSubmit={handleCreateChecklistItem} className="bg-slate-950/40 p-4 border border-slate-900 rounded-lg space-y-4">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase font-mono tracking-wide">+ Ajouter un critère strict</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-6">
                      <label className="block text-[10px] text-slate-500 mb-1">Libellé du critère</label>
                      <input
                        type="text"
                        required
                        placeholder="ex: Clôture bougie M15 avec signal de rejet ?"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] text-slate-500 mb-1">Catégorie</label>
                      <div className="grid grid-cols-3 gap-0.5 bg-slate-900 p-0.5 rounded border border-slate-800 text-[10px] font-mono">
                        <button
                          type="button"
                          onClick={() => setNewCategory('Structure')}
                          className={`py-1 rounded text-center font-bold uppercase transition ${
                            newCategory === 'Structure'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          Structure
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewCategory('Timing')}
                          className={`py-1 rounded text-center font-bold uppercase transition ${
                            newCategory === 'Timing'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          Timing
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewCategory('Signal')}
                          className={`py-1 rounded text-center font-bold uppercase transition ${
                            newCategory === 'Signal'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          Signal
                        </button>
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] text-slate-500 mb-1">Contrainte</label>
                      <div className="grid grid-cols-2 gap-1 bg-slate-900 p-0.5 rounded border border-slate-800 text-[10px] font-mono">
                        <button
                          type="button"
                          onClick={() => setNewIsRequired(true)}
                          className={`py-1 rounded text-center font-bold uppercase transition ${
                            newIsRequired
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          Requis
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewIsRequired(false)}
                          className={`py-1 rounded text-center font-bold uppercase transition ${
                            !newIsRequired
                              ? 'bg-slate-800 text-slate-300 border border-slate-700'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          Optionnel
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 rounded text-[11px] font-bold font-mono uppercase tracking-wider flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Ajouter condition</span>
                    </button>
                  </div>
                </form>

                {/* Liste des critères triés */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                    Critères de validation d'entrée
                  </h4>

                  {itemsForActiveStrategy.length === 0 ? (
                    <div className="text-center py-6 bg-slate-950/20 rounded-lg border border-slate-900/60 text-xs text-slate-500">
                      Aucune règle de checklist n'a encore été ajoutée pour ce système.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {(['Structure', 'Timing', 'Signal'] as ChecklistCategory[]).map(cat => {
                        const items = itemsForActiveStrategy.filter(i => i.category === cat);
                        if (items.length === 0) return null;

                        const catDisplay = cat === 'Structure' 
                          ? 'Structure [H4 / Daily]' 
                          : cat === 'Timing' 
                            ? 'Timing & Session [Londres / NY]' 
                            : 'Signal de bougie [M15 / M5]';

                        return (
                          <div key={cat} className="space-y-1.5">
                            <span className="text-[9px] font-mono font-bold text-slate-500 tracking-wider uppercase">
                              {catDisplay}
                            </span>
                            
                            <div className="space-y-1.5">
                              {items.map(item => {
                                const isItemEditing = item.id === editingItemId;

                                return (
                                  <div
                                    key={item.id}
                                    className="bg-slate-950/30 px-3 py-2 rounded-lg border border-slate-900 flex items-center justify-between gap-3 text-xs"
                                  >
                                    {isItemEditing ? (
                                      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                                        <div className="md:col-span-6">
                                          <input
                                            type="text"
                                            value={editLabel}
                                            onChange={(e) => setEditLabel(e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-xs text-slate-100"
                                          />
                                        </div>
                                        <div className="md:col-span-3">
                                          <div className="grid grid-cols-3 gap-0.5 bg-slate-900 p-0.5 rounded border border-slate-800 text-[9px] font-mono">
                                            <button
                                              type="button"
                                              onClick={() => setEditCategory('Structure')}
                                              className={`py-0.5 rounded text-center font-bold uppercase transition ${
                                                editCategory === 'Structure'
                                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                  : 'text-slate-500 hover:text-slate-300'
                                              }`}
                                            >
                                              Structure
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setEditCategory('Timing')}
                                              className={`py-0.5 rounded text-center font-bold uppercase transition ${
                                                editCategory === 'Timing'
                                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                  : 'text-slate-500 hover:text-slate-300'
                                              }`}
                                            >
                                              Timing
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setEditCategory('Signal')}
                                              className={`py-0.5 rounded text-center font-bold uppercase transition ${
                                                editCategory === 'Signal'
                                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                  : 'text-slate-500 hover:text-slate-300'
                                              }`}
                                            >
                                              Signal
                                            </button>
                                          </div>
                                        </div>
                                        <div className="md:col-span-3">
                                          <div className="flex items-center space-x-1.5">
                                            <input
                                              type="checkbox"
                                              id={`editIsReq-${item.id}`}
                                              checked={editIsRequired}
                                              onChange={(e) => setEditIsRequired(e.target.checked)}
                                              className="rounded text-emerald-500 bg-slate-950 border-slate-800"
                                            />
                                            <label htmlFor={`editIsReq-${item.id}`} className="text-[10px] text-slate-400 font-mono">
                                              Requis
                                            </label>
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex-1 flex items-start space-x-2">
                                        {item.isRequired ? (
                                          <span className="shrink-0 bg-rose-500/10 text-rose-400 text-[8px] font-bold font-mono px-1.5 py-0.5 rounded border border-rose-500/10 uppercase">
                                            REQUIS
                                          </span>
                                        ) : (
                                          <span className="shrink-0 bg-blue-500/10 text-blue-400 text-[8px] font-bold font-mono px-1.5 py-0.5 rounded border border-blue-500/10 uppercase">
                                            OPTIONNEL
                                          </span>
                                        )}
                                        <span className="text-slate-200 font-sans leading-relaxed">{item.label}</span>
                                      </div>
                                    )}

                                    {/* Actions d'édition ou suppression */}
                                    <div className="flex items-center space-x-1 shrink-0">
                                      {isItemEditing ? (
                                        <>
                                          <button
                                            onClick={() => setEditingItemId(null)}
                                            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded"
                                          >
                                            <X className="w-3.5 h-3.5" />
                                          </button>
                                          <button
                                            onClick={handleSaveItemEdit}
                                            className="p-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded"
                                          >
                                            <Check className="w-3.5 h-3.5" />
                                          </button>
                                        </>
                                      ) : (
                                        <>
                                          <button
                                            onClick={() => handleStartEditItem(item)}
                                            className="p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-900 rounded transition"
                                            title="Modifier le critère"
                                          >
                                            <Edit3 className="w-3.5 h-3.5" />
                                          </button>
                                          <button
                                            onClick={() => onDeleteChecklistItem(item.id)}
                                            className="p-1 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded transition"
                                            title="Supprimer le critère"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#070b13] border border-slate-900 rounded-xl p-8 text-center text-xs text-slate-500 font-sans shadow-xl">
              Sélectionnez un système de trading à gauche ou cliquez sur "+ Nouveau Système" pour commencer la configuration.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
