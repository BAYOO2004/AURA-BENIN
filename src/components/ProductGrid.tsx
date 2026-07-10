import React from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from './ProductCard';
import { Sparkles, ShieldAlert, BadgeHelp } from 'lucide-react';
import { motion } from 'motion/react';

export const ProductGrid: React.FC = () => {
  const { products, loading } = useApp();
  
  // Filter only active products
  const activeProducts = products.filter(p => p.is_active);

  return (
    <section className="py-16 md:py-24 bg-dark-bg bg-grain relative">
      <div className="absolute top-1/2 left-1/4 w-80 h-80 rounded-full bg-turf-green-500/5 blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="font-mono text-xs font-semibold text-turf-green-400 uppercase tracking-widest bg-turf-green-950/40 border border-turf-green-900/40 px-3 py-1 rounded-full">
            Gamme exclusive
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight">
            Sélection Haute <span className="text-gradient italic">Performance</span>
          </h2>
          <p className="text-sm text-cream-300 font-light leading-relaxed">
            Nos produits sont testés scientifiquement et formulés de manière organique pour s'adapter parfaitement aux climats chauds et humides d'Afrique de l'Ouest.
          </p>
        </div>

        {/* Catalog Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-10 h-10 border-4 border-turf-green-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-cream-400 font-mono tracking-widest">CHARGEMENT DU CATALOGUE...</p>
          </div>
        ) : activeProducts.length === 0 ? (
          <div className="text-center py-20 bg-dark-card border border-dark-border rounded-3xl p-10 max-w-lg mx-auto">
            <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-4 animate-pulse" />
            <h3 className="font-serif-display text-xl font-bold text-cream-100">Aucun produit actif</h3>
            <p className="text-sm text-cream-300 font-light mt-2">
              Le catalogue est en cours d'actualisation par l'administrateur. Revenez d'ici quelques instants.
            </p>
          </div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.15
                }
              }
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {activeProducts.map((product) => (
              <motion.div
                key={product.id}
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0 }
                }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Fast Cash on Delivery Process Trust Panel */}
        <div className="mt-20 p-8 sm:p-12 rounded-3xl bg-dark-card border border-dark-border flex flex-col md:flex-row items-center justify-between gap-8 max-w-5xl mx-auto shadow-2xl">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-cream-100">
              Comment fonctionne le Paiement à la Livraison ?
            </h3>
            <p className="text-xs text-cream-300 font-light leading-relaxed">
              1. Vous choisissez votre offre préférée et remplissez le formulaire de commande sans aucun paiement en ligne.<br />
              2. Notre équipe vous appelle pour valider la commande et l'heure de livraison.<br />
              3. Notre livreur partenaire apporte le colis directement chez vous ou à votre bureau.<br />
              4. Vous inspectez le produit, l'ouvrez, et donnez l'argent en espèces au livreur. Simple et sécurisé !
            </p>
          </div>
          <div className="flex-shrink-0">
            <div className="flex items-center gap-2 bg-turf-green-950/30 border border-turf-green-500/20 px-6 py-4 rounded-2xl">
              <span className="text-lg font-black text-turf-green-400 font-display">LIVRAISON & PAIEMENT :</span>
              <span className="text-xs text-cream-100 font-medium font-mono">100% SÉCURISÉ</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
