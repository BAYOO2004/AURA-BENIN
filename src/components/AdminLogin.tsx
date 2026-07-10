import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../supabase';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

export const AdminLogin: React.FC = () => {
  const { setAdminUser, navigateTo } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forceMock, setForceMock] = useState(false);

  // Check if we are running in mock mode
  const isMock = !supabase || forceMock;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim(); // Do NOT lowercase passwords (they are case-sensitive!)

    // 1. SECURE CUSTOM / EMERGENCY ADMIN CREDENTIALS
    // Retrieve custom admin email/password from environment variables or use the user's secure default credentials
    const targetAdminEmail = (import.meta.env.VITE_ADMIN_EMAIL || 'ogstories224@gmail.com').trim().toLowerCase();
    const targetAdminPassword = (import.meta.env.VITE_ADMIN_PASSWORD || 'Bayal2605@').trim();

    if (cleanEmail === targetAdminEmail && cleanPassword === targetAdminPassword) {
      localStorage.setItem('aura_admin_session_is_local', 'true');
      setAdminUser({ email: targetAdminEmail });
      navigateTo('admin');
      setLoading(false);
      return;
    }

    if (isMock) {
      setError('Identifiants incorrects.');
      setLoading(false);
    } else {
      // Real Supabase Auth
      try {
        localStorage.removeItem('aura_admin_session_is_local');
        const { data, error: authError } = await supabase!.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (authError) {
          let customMsg = authError.message;
          const msgLower = authError.message.toLowerCase();
          
          if (msgLower.includes('confirm') || msgLower.includes('verification') || msgLower.includes('verify')) {
            customMsg = `Votre adresse e-mail n'est pas confirmée. Veuillez vérifier ou désactiver la confirmation par e-mail dans votre tableau de bord Supabase.`;
          } else if (msgLower.includes('invalid login') || msgLower.includes('invalid credentials')) {
            customMsg = `Identifiants incorrects.`;
          }
          setError(customMsg);
        } else if (data.user) {
          setAdminUser({ email: data.user.email || email });
          navigateTo('admin');
        }
      } catch (err: any) {
        setError(err.message || "Une erreur s'est produite lors de la connexion.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <section className="py-24 bg-dark-bg bg-grain min-h-[80vh] flex items-center justify-center">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-turf-green-500/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md px-4 relative z-10">
        
        {/* Back Link */}
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-2 text-xs font-semibold text-cream-400 hover:text-turf-green-400 mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retourner à la boutique
        </button>

        <div className="bg-dark-card border border-dark-border rounded-3xl p-8 shadow-2xl space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-turf-green-950 border border-turf-green-800 text-turf-green-400 flex items-center justify-center mx-auto mb-2 glow-green">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif-display text-2xl font-bold text-cream-100">Espace Admin Privé</h1>
            <p className="text-xs text-cream-400">Authentification réservée à l'administrateur du site.</p>
          </div>



          {error && (
            <div className="p-4 bg-red-950/30 border border-red-900/30 rounded-xl flex items-start gap-2.5 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-cream-300 font-mono">Adresse Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-cream-800">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="ogstories224@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-cream-300 font-mono">Mot de Passe</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-cream-800">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-black uppercase tracking-wider text-xs transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer glow-green"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-dark-bg border-t-transparent rounded-full animate-spin" />
                  Connexion...
                </>
              ) : (
                <>
                  Connexion Sécurisée
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </section>
  );
};
