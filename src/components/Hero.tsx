import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Truck, Sparkles, ArrowRight, Star } from 'lucide-react';
import { motion } from 'motion/react';

export const Hero: React.FC = () => {
  const { products, navigateTo, settings } = useApp();
  
  // Find our star product (prod-serum-eclat) or fallback to first
  const starProduct = products.find(p => p.id === 'prod-serum-eclat') || products[0];

  const handleAction = () => {
    if (starProduct) {
      navigateTo('product', { id: starProduct.id });
    } else {
      navigateTo('catalog');
    }
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:py-28 bg-grain">
      {/* Absolute Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-turf-green-500/10 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Content */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            
            {/* Tagline / Social Proof Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-card border border-dark-border/80 text-xs text-cream-200"
            >
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="font-medium text-cream-100">4.9/5</span>
              <span className="text-cream-400">|</span>
              <span className="text-turf-green-300 font-semibold">+1,850 clients satisfaits au Bénin</span>
            </motion.div>

            {/* Display Heading */}
            <div className="space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.1]"
              >
                {settings.siteMainTitle}
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-cream-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light"
              >
                {settings.siteMainSubtitle}
              </motion.p>
            </div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <button
                onClick={handleAction}
                className="group flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-extrabold text-base transition-all duration-300 shadow-lg cursor-pointer hover:-translate-y-0.5 glow-green"
              >
                Acheter Maintenant - 6000 FCFA
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              
              <button
                onClick={() => navigateTo('catalog')}
                className="px-8 py-4 rounded-xl bg-dark-card border border-dark-border hover:border-turf-green-500/30 text-cream-100 hover:text-turf-green-400 font-semibold text-base transition-all duration-300 cursor-pointer"
              >
                Découvrir le Catalogue
              </button>
            </motion.div>

            {/* Trust Badges Banner */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-dark-border/40 max-w-3xl mx-auto lg:mx-0"
            >
              <div className="flex items-center gap-3 justify-center lg:justify-start">
                <div className="p-2 rounded-lg bg-turf-green-950/40 border border-turf-green-900/40 text-turf-green-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-cream-100">Paiement à la livraison</p>
                  <p className="text-[10px] text-cream-400 font-light">Zéro risque, payez à l'arrivée</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 justify-center lg:justify-start">
                <div className="p-2 rounded-lg bg-turf-green-950/40 border border-turf-green-900/40 text-turf-green-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-cream-100">Livraison Express</p>
                  <p className="text-[10px] text-cream-400 font-light">Cotonou & environs en 24h</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 justify-center lg:justify-start">
                <div className="p-2 rounded-lg bg-turf-green-950/40 border border-turf-green-900/40 text-turf-green-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-cream-100">Formule Organique</p>
                  <p className="text-[10px] text-cream-400 font-light">Plantes locales & actifs purs</p>
                </div>
              </div>
            </motion.div>

          </div>

          {/* Right Product Image Visualizer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            {/* Visual background circle backing */}
            <div className="absolute inset-0 bg-gradient-to-tr from-turf-green-500/20 to-transparent rounded-full filter blur-2xl opacity-40 animate-pulse" />
            
            <div className="relative z-10 p-2 rounded-3xl bg-dark-card border border-dark-border/80 shadow-2xl overflow-hidden aspect-square hover:border-turf-green-500/20 transition-colors duration-500">
              {starProduct && starProduct.images && starProduct.images[0] ? (
                <img
                  src={starProduct.images[0]}
                  alt="Sérum Impérial Éclat"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-2xl transform hover:scale-105 transition-transform duration-700"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-dark-bg rounded-2xl">
                  <Sparkles className="w-12 h-12 text-turf-green-500 animate-pulse" />
                </div>
              )}
              
              {/* Overlay active notification count badge to increase FOMO */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-dark-bg/90 backdrop-blur-md border border-dark-border/60 flex items-center justify-between">
                <div>
                  <p className="text-xs text-cream-400">Commande en cours au Bénin</p>
                  <p className="text-sm font-bold text-cream-100">Mariette de Calavi vient de commander !</p>
                </div>
                <div className="flex h-2.5 w-2.5 rounded-full bg-turf-green-500 glow-green animate-ping" />
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
