/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldAlert, BookOpen, Compass, Award } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InfoModal({ isOpen, onClose }: InfoModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#070b13]/80 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-lg bg-[#0e1422] border border-slate-800 rounded-2xl shadow-2xl p-6 text-slate-100 overflow-hidden z-10"
          >
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-gradient-to-b from-[#26a69a]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5 relative z-10">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-[#26a69a]/10 text-[#26a69a] rounded-lg">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-slate-100">Guide de Discipline</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Chartes & Algorithme de Risque</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-800/80 rounded-lg text-slate-400 hover:text-slate-100 transition-colors"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-6 overflow-y-auto max-h-[60vh] pr-1 scrollbar-thin relative z-10">
              {/* 1. La Règle d'Or du Sniper */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4.5 space-y-3.5">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-200 flex items-center space-x-2 pb-2 border-b border-slate-850">
                  <BookOpen className="w-4 h-4 text-[#26a69a]" />
                  <span>La Règle d'Or du Sniper</span>
                </h4>
                <ul className="space-y-3 text-xs text-slate-300 leading-relaxed">
                  <li className="flex items-start space-x-2.5">
                    <span className="text-[#26a69a] font-black mt-0.5">•</span>
                    <span>Le Sniper n'exécute un ordre que si toutes les conditions de convergence de son plan de trading sont remplies de manière absolue.</span>
                  </li>
                  <li className="flex items-start space-x-2.5">
                    <span className="text-[#26a69a] font-black mt-0.5">•</span>
                    <span>La tendance <strong className="text-slate-100">H4 (EMA 100)</strong> définit l'avantage statistique. Ne tradez jamais contre cette tendance lourde du marché.</span>
                  </li>
                  <li className="flex items-start space-x-2.5">
                    <span className="text-[#26a69a] font-black mt-0.5">•</span>
                    <span>Les sessions de <strong className="text-slate-100">Londres (volume d'ouverture)</strong> et de <strong className="text-slate-100">New York (re-test/volatilité)</strong> offrent la liquidité nécessaire pour éviter les faux breakouts.</span>
                  </li>
                </ul>
              </div>

              {/* 2. Validation 1% Strict */}
              <div className="bg-rose-500/5 border border-rose-500/10 rounded-xl p-4.5 space-y-3">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-rose-400 flex items-center space-x-2 pb-2 border-b border-rose-950/20">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  <span>Validation 1% Strict</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Ce journal verrouille structurellement le risque de perte à un maximum de <strong className="text-slate-100">1% de votre capital total</strong> par opération. 
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  C'est la règle mathématique qui sépare les professionnels des amateurs. Elle garantit qu'une série noire de 10 trades consécutifs perdants n'impacte votre solde que de 10%, préservant votre capital pour le long terme.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end relative z-10">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gradient-to-r from-[#26a69a] to-teal-600 text-slate-950 hover:opacity-90 font-bold text-xs rounded-lg uppercase tracking-wider transition-all"
              >
                Compris, merci
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
