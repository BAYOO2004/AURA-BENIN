import React from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { Star, ShoppingCart, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigateTo } = useApp();

  // Standard ratings average
  const rating = 4.9;
  const reviewsCount = 147;

  // Calculate discount percentage if original price is given
  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="group bg-dark-card rounded-2xl border border-dark-border hover:border-turf-green-500/30 overflow-hidden shadow-xl flex flex-col h-full"
    >
      {/* Product Image Panel */}
      <div className="relative aspect-square overflow-hidden bg-dark-bg cursor-pointer" onClick={() => navigateTo('product', { id: product.id })}>
        {discount > 0 && (
          <span className="absolute top-4 left-4 z-10 px-3 py-1 text-xs font-bold bg-turf-green-500 text-dark-bg rounded-lg shadow-md glow-green uppercase tracking-wide">
            PROMO -{discount}%
          </span>
        )}
        
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-4 right-4 z-10 px-2.5 py-1 text-[10px] font-extrabold bg-red-600 text-cream-50 rounded-md shadow-sm uppercase tracking-wider animate-pulse">
            Stock Limité
          </span>
        )}

        {product.images && product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-sm text-cream-400">Aucune image</span>
          </div>
        )}
      </div>

      {/* Card Details */}
      <div className="p-6 flex-grow flex flex-col justify-between">
        <div className="space-y-3">
          {/* Rating */}
          <div className="flex items-center gap-1.5">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="text-xs font-semibold text-cream-200">{rating}</span>
            <span className="text-xs text-cream-400 font-light">({reviewsCount} avis)</span>
          </div>

          {/* Title */}
          <h3
            onClick={() => navigateTo('product', { id: product.id })}
            className="font-serif-display text-xl font-bold tracking-tight text-cream-100 hover:text-turf-green-400 cursor-pointer transition-colors duration-200 line-clamp-1"
          >
            {product.name}
          </h3>

          {/* Short Description */}
          <p className="text-xs text-cream-300 font-light line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Urgency Stock Display */}
          <div className="pt-1">
            {product.stock > 0 ? (
              <p className="text-[11px] font-mono font-medium text-amber-500">
                🔥 Plus que {product.stock} flacons en stock au Bénin !
              </p>
            ) : (
              <p className="text-[11px] font-mono font-medium text-red-500">
                ❌ En rupture de stock temporaire
              </p>
            )}
          </div>
        </div>

        {/* Pricing and CTAs */}
        <div className="mt-6 pt-4 border-t border-dark-border/40 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-turf-green-400 font-display">
                {product.price.toLocaleString('fr-FR')} <span className="text-xs uppercase">FCFA</span>
              </span>
              {product.original_price && (
                <span className="text-xs text-cream-400 line-through">
                  {product.original_price.toLocaleString('fr-FR')} FCFA
                </span>
              )}
            </div>
            <p className="text-[9px] text-cream-400 uppercase tracking-widest font-mono">Livraison incluse</p>
          </div>

          <button
            onClick={() => navigateTo('product', { id: product.id })}
            className="flex items-center justify-center p-3 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg transition-all duration-300 shadow-md cursor-pointer group-hover:px-4"
          >
            <span className="text-xs font-black uppercase tracking-wider hidden group-hover:inline mr-2 transition-all duration-300">
              Acheter
            </span>
            <ArrowRight className="w-4 h-4 text-dark-bg" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
