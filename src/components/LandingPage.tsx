import React, { useState } from 'react';
import { 
  TrendingUp, 
  Lock, 
  Layers, 
  Activity, 
  ArrowRight, 
  Menu, 
  X, 
  ChevronRight, 
  ShieldAlert, 
  Sparkles,
  PieChart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LandingPageProps {
  onNavigateToAuth: (mode: 'login' | 'signup') => void;
  onEnterDemo: () => void;
}

export default function LandingPage({ onNavigateToAuth, onEnterDemo }: LandingPageProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Stats for visual flair
  const stats = [
    { value: '93%', label: 'Discipline Trackée' },
    { value: '14K+', label: 'Trades Enregistrés' },
    { value: '4.8/5', label: 'Note des Traders' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0E11] text-slate-100 font-sans selection:bg-[#26a69a]/30 selection:text-[#26a69a] relative overflow-hidden">
      {/* Background Neon Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#26a69a]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-[#8b5cf6]/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Header/Navbar */}
      <header className="border-b border-slate-900 bg-[#0B0E11]/85 backdrop-blur-md sticky top-0 z-50 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer">
            <div className="w-9 h-9 bg-gradient-to-tr from-[#26a69a] to-[#8b5cf6] rounded-xl flex items-center justify-center text-[#0B0E11] font-black tracking-tighter text-lg shadow-lg shadow-[#26a69a]/10">
              ST
            </div>
            <span className="text-xl font-bold tracking-tight font-display bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Star<span className="text-[#26a69a]">Trade</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-sm font-medium text-slate-400 hover:text-white transition-colors duration-200">
              Fonctionnalités
            </a>
            <a href="#stats" className="text-sm font-medium text-slate-400 hover:text-white transition-colors duration-200">
              Analytique
            </a>
            <a href="#pricing" className="text-sm font-medium text-slate-400 hover:text-white transition-colors duration-200">
              Tarifs
            </a>
          </nav>

          {/* Desktop Auth CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={onEnterDemo}
              className="text-xs font-mono font-semibold text-[#26a69a] hover:text-white border border-[#26a69a]/20 hover:border-[#26a69a] px-4 py-2 rounded-xl transition-all duration-200 bg-[#26a69a]/5"
            >
              Mode Démo Rapide
            </button>
            <button 
              onClick={() => onNavigateToAuth('login')}
              className="text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 px-5 py-2 rounded-xl transition-all duration-200 cursor-pointer"
            >
              Connexion
            </button>
          </div>

          {/* Mobile menu button */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-slate-400 hover:text-white p-2 rounded-lg focus:outline-none"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0B0E11] border-b border-slate-900 px-4 py-6 space-y-4 absolute top-[73px] left-0 right-0 z-40"
          >
            <nav className="flex flex-col space-y-4">
              <a 
                href="#features" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-medium text-slate-300 hover:text-[#26a69a] transition-colors"
              >
                Fonctionnalités
              </a>
              <a 
                href="#stats" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-medium text-slate-300 hover:text-[#26a69a] transition-colors"
              >
                Analytique
              </a>
              <a 
                href="#pricing" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-medium text-slate-300 hover:text-[#26a69a] transition-colors"
              >
                Tarifs
              </a>
            </nav>
            <hr className="border-slate-900" />
            <div className="flex flex-col space-y-3 pt-2">
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onEnterDemo();
                }}
                className="w-full text-center font-mono text-sm py-2.5 rounded-xl border border-[#26a69a]/20 text-[#26a69a] bg-[#26a69a]/5 font-bold"
              >
                Mode Démo Rapide
              </button>
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateToAuth('login');
                }}
                className="w-full text-center text-sm py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 font-semibold"
              >
                Connexion
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative px-4 md:px-8 pt-16 pb-24 md:pt-24 md:pb-36 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Floating badge */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center space-x-2 bg-gradient-to-r from-[#26a69a]/10 to-[#8b5cf6]/10 border border-[#26a69a]/20 px-3.5 py-1.5 rounded-full mb-8"
        >
          <Sparkles size={14} className="text-[#26a69a]" />
          <span className="text-xs font-mono font-semibold tracking-wider text-slate-200 uppercase">
            Le Premier Journal de Trading Auto-Discipline
          </span>
        </motion.div>

        {/* Hero Title */}
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-display tracking-tight leading-[1.1] max-w-4xl"
        >
          Ne tradez plus jamais{' '}
          <span className="bg-gradient-to-r from-[#26a69a] via-[#3bd8c7] to-[#8b5cf6] bg-clip-text text-transparent">
            sans filet.
          </span>
        </motion.h1>

        {/* Hero Description */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-6 text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed font-sans"
        >
          StarTrade est conçu pour les traders systématiques. Bloquez l'overtrading, forcez le respect rigide de vos checklists avant chaque entrée, et isolez vos performances par stratégie.
        </motion.p>

        {/* CTAs */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full justify-center px-4"
        >
          <button 
            onClick={() => onNavigateToAuth('signup')}
            className="w-full sm:w-auto text-base font-semibold text-[#0B0E11] bg-[#26a69a] hover:bg-[#1f877d] px-8 py-4 rounded-xl cursor-pointer shadow-lg shadow-[#26a69a]/20 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center space-x-2 cyber-glow-hover"
          >
            <span>Créer mon compte gratuitement</span>
            <ArrowRight size={18} />
          </button>
          
          <button 
            onClick={onEnterDemo}
            className="w-full sm:w-auto text-base font-medium text-slate-300 hover:text-white bg-slate-950/60 hover:bg-slate-950 border border-slate-900 hover:border-slate-700 px-8 py-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <span>Essayer en mode Démo</span>
            <ChevronRight size={16} className="text-slate-500" />
          </button>
        </motion.div>

        {/* Live App Preview Visual Mockup */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-16 w-full max-w-5xl rounded-2xl border border-slate-900 bg-slate-950/40 p-2 md:p-3 shadow-2xl relative"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E11] via-transparent to-transparent pointer-events-none z-10 rounded-2xl" />
          
          {/* Top Bar decoration */}
          <div className="flex items-center justify-between border-b border-slate-900 px-4 py-2.5 bg-slate-950/90 rounded-t-xl">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-red-500/30 border border-red-500/40" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/30 border border-yellow-500/40" />
              <span className="w-3 h-3 rounded-full bg-[#26a69a]/30 border border-[#26a69a]/40" />
            </div>
            <span className="text-[11px] font-mono text-slate-500">app.startrade.io/dashboard</span>
            <div className="w-6" />
          </div>

          {/* Dummy Dashboard UI */}
          <div className="p-4 md:p-6 bg-[#0B0E11]/90 min-h-[220px] md:min-h-[340px] rounded-b-xl flex flex-col md:flex-row gap-4 text-left">
            {/* Visual sidebar */}
            <div className="hidden md:flex flex-col w-48 space-y-2 border-r border-slate-900/60 pr-4">
              <div className="h-7 w-full bg-[#26a69a]/10 border border-[#26a69a]/20 rounded-lg flex items-center px-3 text-xs text-[#26a69a] font-mono">🎯 Sniper Lock</div>
              <div className="h-7 w-full bg-slate-950/40 rounded-lg flex items-center px-3 text-xs text-slate-500">📊 Position Actives</div>
              <div className="h-7 w-full bg-slate-950/40 rounded-lg flex items-center px-3 text-xs text-slate-500">📉 Historique</div>
              <div className="h-7 w-full bg-slate-950/40 rounded-lg flex items-center px-3 text-xs text-slate-500">📈 Stratégies</div>
            </div>

            {/* Visual Content body */}
            <div className="flex-1 space-y-4">
              {/* Header stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-xl">
                  <span className="text-[10px] text-slate-500 font-mono block">CAPITAL DE DÉPART</span>
                  <span className="text-sm font-bold font-mono text-slate-200">10 000,00 $</span>
                </div>
                <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-xl">
                  <span className="text-[10px] text-slate-500 font-mono block">SCORE DISCIPLINE</span>
                  <span className="text-sm font-bold font-mono text-[#26a69a]">92% Excellent</span>
                </div>
                <div className="bg-slate-950/80 border border-slate-900 p-3 rounded-xl">
                  <span className="text-[10px] text-slate-500 font-mono block">WIN RATE</span>
                  <span className="text-sm font-bold font-mono text-[#8b5cf6]">68.4%</span>
                </div>
              </div>

              {/* Graphic container mockup */}
              <div className="border border-slate-900 bg-slate-950/60 p-4 rounded-xl h-40 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Performance Cumulative</span>
                  <span className="text-[11px] text-[#26a69a] font-mono font-bold">+8.4% (+840.00$)</span>
                </div>
                {/* Simulated charts line */}
                <div className="flex items-end space-x-1.5 h-20 pt-4">
                  {[20, 25, 23, 40, 35, 55, 48, 65, 75, 70, 85, 95].map((h, i) => (
                    <div key={i} className="flex-1 relative group">
                      <div 
                        style={{ height: `${h}%` }}
                        className={`w-full rounded-t-sm transition-all duration-300 ${
                          i === 11 ? 'bg-[#26a69a] shadow-lg shadow-[#26a69a]/20' : 'bg-[#26a69a]/40 group-hover:bg-[#26a69a]/70'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Divider Section */}
      <section id="stats" className="border-y border-slate-900 bg-slate-950/30 py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            {stats.map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-3xl md:text-4xl font-extrabold font-display text-white tracking-tight">
                  {stat.value}
                </span>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest mt-2">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid Section */}
      <section id="features" className="py-24 md:py-32 max-w-7xl mx-auto px-4 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-24">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-white">
            Armé d'une discipline de fer.
          </h2>
          <p className="text-slate-400 mt-4 leading-relaxed">
            StarTrade élimine l'aspect impulsif de votre trading en créant des barrières logiques strictes entre vous et les graphiques.
          </p>
        </div>

        {/* 3 Interactive Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Sniper Lock */}
          <motion.div 
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group bg-slate-950/40 border border-slate-900 hover:border-[#26a69a]/50 p-6 md:p-8 rounded-2xl transition-all duration-300 flex flex-col justify-between h-[380px] relative overflow-hidden"
          >
            {/* Top right subtle icon light glow */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#26a69a]/5 rounded-full blur-xl group-hover:bg-[#26a69a]/10 transition-all duration-300" />

            <div>
              <div className="w-12 h-12 bg-[#26a69a]/10 border border-[#26a69a]/20 rounded-xl flex items-center justify-center text-[#26a69a] mb-6 shadow-md shadow-[#26a69a]/5 group-hover:scale-110 transition-transform duration-300">
                <Lock size={20} />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight font-display">
                Sniper Lock
              </h3>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Checklists dynamiques et restrictives obligatoires avant l'exécution. Impossible d'enregistrer ou de prendre un trade sans valider vos propres critères de confluence.
              </p>
            </div>

            {/* Interactive mini visualization */}
            <div className="border border-slate-900/60 bg-slate-950/60 p-3.5 rounded-xl text-left mt-6">
              <span className="text-[10px] text-slate-500 font-mono uppercase block mb-2">CRITÈRES REQUIS</span>
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2 text-[11px] text-[#26a69a]">
                  <span className="w-3.5 h-3.5 rounded bg-[#26a69a]/10 border border-[#26a69a]/30 flex items-center justify-center text-[9px] font-black">✓</span>
                  <span className="font-mono">Structure H4 Alignée</span>
                </div>
                <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                  <span className="w-3.5 h-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-center" />
                  <span className="font-mono">Rejet Zone Premium (0.5/0.618)</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Multi-Stratégies */}
          <motion.div 
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group bg-slate-950/40 border border-slate-900 hover:border-[#8b5cf6]/50 p-6 md:p-8 rounded-2xl transition-all duration-300 flex flex-col justify-between h-[380px] relative overflow-hidden"
          >
            {/* Top right subtle icon light glow */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#8b5cf6]/5 rounded-full blur-xl group-hover:bg-[#8b5cf6]/10 transition-all duration-300" />

            <div>
              <div className="w-12 h-12 bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-xl flex items-center justify-center text-[#8b5cf6] mb-6 shadow-md shadow-[#8b5cf6]/5 group-hover:scale-110 transition-transform duration-300">
                <Layers size={20} />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight font-display">
                Multi-Stratégies
              </h3>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Compartimentez vos analyses. Ne mélangez plus vos setups de Breakout avec vos trades de Trend following. Suivez l'espérance mathématique de chaque système de manière isolée.
              </p>
            </div>

            {/* Interactive mini visualization */}
            <div className="border border-slate-900/60 bg-slate-950/60 p-3.5 rounded-xl text-left mt-6">
              <span className="text-[10px] text-slate-500 font-mono uppercase block mb-2">SYSTÈMES CONFIGURÉS</span>
              <div className="flex gap-2">
                <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">Setup EMA 100</span>
                <span className="text-[9px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded">SMC Liquidity</span>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Analytique Comportementale */}
          <motion.div 
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group bg-slate-950/40 border border-slate-900 hover:border-[#26a69a]/50 p-6 md:p-8 rounded-2xl transition-all duration-300 flex flex-col justify-between h-[380px] relative overflow-hidden"
          >
            {/* Top right subtle icon light glow */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#26a69a]/5 rounded-full blur-xl group-hover:bg-[#26a69a]/10 transition-all duration-300" />

            <div>
              <div className="w-12 h-12 bg-[#26a69a]/10 border border-[#26a69a]/20 rounded-xl flex items-center justify-center text-[#26a69a] mb-6 shadow-md shadow-[#26a69a]/5 group-hover:scale-110 transition-transform duration-300">
                <Activity size={20} />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight font-display">
                Analytique Comportementale
              </h3>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Cartographiez vos erreurs psychologiques. Suivez l'impact de vos motifs de bougies favoris et mesurez l'évolution de votre score de discipline global au fil des trades exécutés.
              </p>
            </div>

            {/* Interactive mini visualization */}
            <div className="border border-slate-900/60 bg-slate-950/60 p-3.5 rounded-xl text-left mt-6">
              <span className="text-[10px] text-slate-500 font-mono uppercase block mb-2.5">DISCIPLINE STREAK</span>
              <div className="flex items-center space-x-1.5">
                {[1, 1, 1, 0, 1, 1, 1, 1].map((val, idx) => (
                  <span 
                    key={idx} 
                    className={`w-3.5 h-3.5 rounded-sm ${val === 1 ? 'bg-[#26a69a]' : 'bg-red-500/40 border border-red-500/20'}`} 
                  />
                ))}
                <span className="text-[10px] font-mono text-[#26a69a] ml-1.5 font-bold">+4 trades parfaits</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing / CTA Section */}
      <section id="pricing" className="border-t border-slate-900 bg-slate-950/20 py-24 md:py-32">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-white">
            Prêt à éliminer l'overtrading ?
          </h2>
          <p className="text-slate-400 mt-4 leading-relaxed max-w-lg mx-auto">
            Rejoignez des centaines de traders sérieux qui utilisent le journal de bord StarTrade pour automatiser leur autodiscipline.
          </p>

          <div className="mt-12 bg-slate-950 border border-slate-900 p-8 rounded-2xl max-w-sm mx-auto shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#26a69a] text-[#0B0E11] text-[9px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-bl-xl">
              Beta Gratuite
            </div>
            
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block text-left">PRO PLAN</span>
            <div className="flex items-baseline space-x-1 mt-2 text-left">
              <span className="text-4xl font-extrabold font-display text-white">0 $</span>
              <span className="text-xs text-slate-500 font-mono">/ mois (accès complet)</span>
            </div>
            
            <p className="text-xs text-slate-400 text-left mt-4 leading-relaxed">
              Pour une durée limitée pendant la bêta publique, l'ensemble des modules analytiques et du Sniper Lock sont 100% gratuits.
            </p>

            <button 
              onClick={() => onNavigateToAuth('signup')}
              className="w-full mt-6 text-sm font-semibold text-[#0B0E11] bg-[#26a69a] hover:bg-[#1f877d] py-3 rounded-xl transition-all duration-300 font-sans cursor-pointer flex items-center justify-center space-x-1.5 hover:scale-[1.01] cyber-glow-hover"
            >
              <span>Créer mon compte</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-950 py-12 px-4 md:px-8 text-center text-xs font-mono text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 StarTrade. Tous droits réservés.</span>
          <div className="flex items-center space-x-6">
            <a href="#features" className="hover:text-slate-400 transition-colors">Fonctionnalités</a>
            <a href="#stats" className="hover:text-slate-400 transition-colors">Analyses</a>
            <a href="#pricing" className="hover:text-slate-400 transition-colors">Beta</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
