import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, MessageSquare, Compass, HelpCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigateTo } = useApp();

  return (
    <footer className="bg-dark-card border-t border-dark-border mt-auto relative z-10">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">
          
          {/* Logo and Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center cursor-pointer group" onClick={() => navigateTo('home')}>
              <span className="font-display font-black text-2xl tracking-wider text-gradient transition-all duration-300 group-hover:opacity-95">AURA</span>
              <span className="text-[10px] font-mono tracking-widest text-turf-green-500 ml-1.5 uppercase font-bold bg-turf-green-500/10 px-2 py-0.5 rounded-full">Bénin</span>
            </div>
            
            <p className="text-xs text-cream-400 font-light leading-relaxed max-w-sm">
              Votre destination de confiance pour des cosmétiques naturels de première qualité. Commandez en toute sécurité, payez à la livraison, partout au Bénin.
            </p>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-cream-300 font-mono">Boutique</h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-cream-400" />
                <button onClick={() => navigateTo('home')} className="text-cream-400 hover:text-turf-green-500 transition-colors cursor-pointer font-medium">
                  Accueil Boutique
                </button>
              </li>
              <li className="flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-cream-400" />
                <button onClick={() => navigateTo('contact')} className="text-cream-400 hover:text-turf-green-500 transition-colors cursor-pointer font-medium">
                  Service Client WhatsApp
                </button>
              </li>
            </ul>
          </div>

          {/* Security and Trust statement */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-cream-300 font-mono flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-turf-green-500" />
              Garantie Paiement à la Livraison
            </h4>
            
            <p className="text-[11px] text-cream-400 leading-relaxed font-light">
              Aucun paiement par carte bancaire en ligne n'est demandé. Vous inspectez le produit physique de vos propres mains avant de débourser le moindre franc CFA auprès du livreur. Satisfaction ou remboursement immédiat !
            </p>
          </div>

        </div>

        {/* Copy bar */}
        <div className="mt-12 pt-8 border-t border-dark-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-cream-400 font-mono tracking-wider">
          <p className="font-light">
            © {new Date().getFullYear()} Aura Bénin. Tous droits réservés
            <span onClick={() => navigateTo('admin-login')} className="cursor-default select-none opacity-0 hover:opacity-10 transition-opacity">.</span>
          </p>
          <div className="flex gap-4">
            <button onClick={() => navigateTo('contact')} className="hover:text-turf-green-500 transition-colors cursor-pointer flex items-center gap-1.5 font-medium">
              <HelpCircle className="w-3.5 h-3.5" />
              Besoin d'aide ?
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
