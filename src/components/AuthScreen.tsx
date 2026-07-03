import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  signInAnonymously 
} from 'firebase/auth';
import { auth } from '../firebase';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface AuthScreenProps {
  initialMode: 'login' | 'signup';
  onBackToLanding: () => void;
  onEnterDemo: () => void;
}

export default function AuthScreen({ initialMode, onBackToLanding, onEnterDemo }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quotes to display in the visual column
  const quotes = [
    { text: "Le trading n'est pas une question d'intelligence. C'est une question de discipline.", author: "Paul Tudor Jones" },
    { text: "Attendez patiemment la configuration parfaite. Les snipers ne tirent pas au hasard.", author: "StarTrade System" },
    { text: "La perte fait partie du jeu. C'est la perte non planifiée qui détruit un trader.", author: "Mark Douglas" }
  ];

  const [activeQuoteIdx] = useState(Math.floor(Math.random() * quotes.length));

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error("Authentication Error:", err);
      let message = "Une erreur s'est produite. Veuillez réessayer.";
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        message = "Identifiants incorrects. Veuillez vérifier votre email et mot de passe.";
      } else if (err.code === 'auth/email-already-in-use') {
        message = "Cette adresse email est déjà associée à un compte.";
      } else if (err.code === 'auth/weak-password') {
        message = "Le mot de passe doit contenir au moins 6 caractères.";
      } else if (err.code === 'auth/invalid-email') {
        message = "Format d'adresse email invalide.";
      }
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg("Connexion Google impossible. Utilisez votre email.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoAuth = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      // Create or use anonymous session
      await signInAnonymously(auth);
      onEnterDemo();
    } catch (err) {
      console.error("Anonymous Sign-In Error:", err);
      setErrorMsg("Impossible d'accéder au mode démo. Réessayez.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-slate-100 flex flex-col justify-between font-sans selection:bg-[#26a69a]/30 selection:text-[#26a69a] relative overflow-hidden">
      
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/10 w-[300px] h-[300px] bg-[#26a69a]/5 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-[400px] h-[400px] bg-[#8b5cf6]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header with Back Arrow */}
      <header className="px-4 md:px-8 py-4 flex items-center justify-between border-b border-slate-900/40 relative z-20 bg-[#0B0E11]/60 backdrop-blur-md">
        <button 
          onClick={onBackToLanding}
          className="flex items-center space-x-2 text-xs font-mono text-slate-400 hover:text-white transition-colors py-2 cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>RETOUR À L'ACCUEIL</span>
        </button>

        {/* Brand */}
        <div className="flex items-center space-x-2 cursor-pointer" onClick={onBackToLanding}>
          <div className="w-7 h-7 bg-gradient-to-tr from-[#26a69a] to-[#8b5cf6] rounded-lg flex items-center justify-center text-[#0B0E11] font-black text-xs">
            ST
          </div>
          <span className="text-sm font-bold font-display tracking-tight text-white">
            StarTrade
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center py-10 px-4 max-w-7xl mx-auto w-full relative z-10">
        
        {/* Divided Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 w-full bg-slate-950/40 border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
          
          {/* LEFT COLUMN: Visual/Inspirational */}
          <div className="hidden lg:flex lg:col-span-5 bg-slate-950/80 border-r border-slate-900 p-8 flex-col justify-between relative overflow-hidden">
            {/* Cyber Grid Pattern Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c131a_1px,transparent_1px),linear-gradient(to_bottom,#0c131a_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />
            
            {/* Top decorative badge */}
            <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 w-max relative z-10">
              <ShieldCheck size={14} className="text-[#26a69a]" />
              <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-bold">
                Moteur de Discipline Intégré
              </span>
            </div>

            {/* Simulated Cyber charts order log */}
            <div className="space-y-4 my-8 relative z-10">
              <div className="border border-slate-900/60 bg-[#0B0E11]/80 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-3">
                  <span>LOGS EXÉCUTION</span>
                  <span className="text-[#26a69a] animate-pulse">● LIVE</span>
                </div>
                <div className="space-y-2 font-mono text-[11px]">
                  <div className="flex justify-between items-center bg-slate-950/60 px-2 py-1.5 rounded border-l-2 border-[#26a69a]">
                    <span className="text-[#26a69a] font-bold">SNIPER LOCK OK</span>
                    <span className="text-slate-500">Criteria: 5/5</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950/60 px-2 py-1.5 rounded border-l-2 border-slate-700">
                    <span className="text-slate-400 font-bold">ORDER DISPATCHED</span>
                    <span className="text-slate-500">ID: #ST-9024</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950/60 px-2 py-1.5 rounded border-l-2 border-[#8b5cf6]">
                    <span className="text-[#8b5cf6] font-bold">METRIC ASSIGNED</span>
                    <span className="text-slate-500">Risk: 1.0%</span>
                  </div>
                </div>
              </div>

              {/* Live quote */}
              <div className="border border-slate-900/50 bg-[#0B0E11]/40 rounded-xl p-4">
                <p className="text-sm italic text-slate-300 leading-relaxed font-sans">
                  "{quotes[activeQuoteIdx].text}"
                </p>
                <p className="text-xs font-mono font-bold text-[#26a69a] mt-2.5">
                  — {quotes[activeQuoteIdx].author}
                </p>
              </div>
            </div>

            {/* Bottom mini specs list */}
            <div className="flex items-center space-x-6 text-[11px] font-mono text-slate-500 relative z-10">
              <div className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#26a69a]" />
                <span>SSL Crypté</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6]" />
                <span>Beta Gratuite</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Form */}
          <div className="col-span-1 lg:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-center">
            
            <div className="max-w-md w-full mx-auto">
              {/* Form title */}
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
                  {isLogin ? 'Connexion à votre espace' : 'Créer votre compte'}
                </h2>
                <p className="text-sm text-slate-400 mt-2 font-sans">
                  {isLogin ? 'Heureux de vous revoir sur StarTrade.' : 'Commencez à suivre vos systèmes avec précision.'}
                </p>
              </div>

              {/* Alert Message for error */}
              {errorMsg && (
                <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl flex items-start space-x-2 text-xs">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleEmailAuth} className="space-y-4">
                {/* Email field */}
                <div>
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-widest block mb-2 font-semibold">
                    ADRESSE EMAIL
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                      <Mail size={16} />
                    </span>
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.com"
                      className="w-full bg-slate-950 border border-slate-900 focus:border-[#26a69a] focus:ring-1 focus:ring-[#26a69a] outline-none pl-11 pr-4 py-3 rounded-xl text-sm transition-all duration-300 font-mono text-slate-100 placeholder-slate-600 focus:cyber-glow"
                    />
                  </div>
                </div>

                {/* Password field */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono text-slate-400 uppercase tracking-widest block font-semibold">
                      MOT DE PASSE
                    </label>
                    {isLogin && (
                      <button 
                        type="button"
                        onClick={() => setErrorMsg("La réinitialisation est gérée par Firebase Auth. Réessayez avec vos identifiants ou créez un compte.")}
                        className="text-[10px] font-mono text-[#26a69a] hover:text-white transition-colors"
                      >
                        Mot de passe oublié ?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                      <Lock size={16} />
                    </span>
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-900 focus:border-[#26a69a] focus:ring-1 focus:ring-[#26a69a] outline-none pl-11 pr-11 py-3 rounded-xl text-sm transition-all duration-300 font-mono text-slate-100 placeholder-slate-600 focus:cyber-glow"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors p-1 rounded"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Submit button */}
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full text-sm font-semibold text-[#0B0E11] bg-[#26a69a] hover:bg-[#1f877d] py-3.5 rounded-xl transition-all duration-300 cursor-pointer flex items-center justify-center space-x-2 font-sans hover:scale-[1.01] cyber-glow-hover disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-[#0B0E11] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span>{isLogin ? 'Se connecter' : 'Créer un compte'}</span>
                  )}
                </button>
              </form>

              {/* Separator */}
              <div className="my-6 flex items-center justify-between text-xs font-mono text-slate-500">
                <span className="w-1/4 h-[1px] bg-slate-900" />
                <span>ou continuer avec</span>
                <span className="w-1/4 h-[1px] bg-slate-900" />
              </div>

              {/* OAuth Buttons & Anonymous Demo fallback */}
              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleGoogleAuth}
                  className="bg-slate-950 hover:bg-slate-900 border border-slate-900 hover:border-slate-800 text-xs text-slate-300 py-3 px-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                >
                  {/* Google SVG Official Icon */}
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  <span>Google</span>
                </button>

                <button 
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleDemoAuth}
                  className="bg-[#26a69a]/5 hover:bg-[#26a69a]/10 border border-[#26a69a]/20 text-xs text-[#26a69a] py-3 px-4 rounded-xl font-bold font-mono transition-all duration-300 flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles size={13} />
                  <span>Mode Démo</span>
                </button>
              </div>

              {/* Dynamic Toggle Footer */}
              <div className="mt-8 pt-4 border-t border-slate-900/60 text-center text-xs text-slate-500">
                {isLogin ? (
                  <p>
                    Nouveau sur StarTrade ?{' '}
                    <button 
                      type="button"
                      onClick={() => {
                        setIsLogin(false);
                        setErrorMsg(null);
                      }}
                      className="text-[#26a69a] font-semibold hover:underline"
                    >
                      Créer un compte
                    </button>
                  </p>
                ) : (
                  <p>
                    Vous possédez déjà un compte ?{' '}
                    <button 
                      type="button"
                      onClick={() => {
                        setIsLogin(true);
                        setErrorMsg(null);
                      }}
                      className="text-[#26a69a] font-semibold hover:underline"
                    >
                      Se connecter
                    </button>
                  </p>
                )}
              </div>

            </div>

          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-950 text-center text-[10px] font-mono text-slate-600 relative z-10 bg-[#0B0E11]/40">
        <span>Garantie de sécurité Firebase &middot; StarTrade Platform &copy; 2026</span>
      </footer>

    </div>
  );
}
