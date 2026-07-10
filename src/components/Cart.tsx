import React from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, ShoppingBag, Plus, Minus, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const Cart: React.FC = () => {
  const { cart, removeFromCart, updateCartQuantity, navigateTo } = useApp();

  const totalAmount = cart.reduce((acc, item) => {
    const itemPrice = item.selectedBundle ? item.selectedBundle.total_price : item.product.price;
    return acc + (itemPrice * item.quantity);
  }, 0);

  const handleCheckout = () => {
    navigateTo('checkout');
  };

  if (cart.length === 0) {
    return (
      <section className="py-24 bg-dark-bg bg-grain min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-dark-card border border-dark-border flex items-center justify-center mx-auto text-cream-400">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif-display text-2xl font-bold text-cream-100">Votre panier est vide</h2>
            <p className="text-xs text-cream-400 leading-relaxed font-light">
              Vous n'avez pas encore sélectionné de produit. Parcourez notre catalogue d'offres exclusives et profitez de la livraison gratuite au Bénin !
            </p>
          </div>
          <button
            onClick={() => navigateTo('catalog')}
            className="px-6 py-3.5 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg text-xs font-black uppercase tracking-wider transition-colors shadow-md glow-green cursor-pointer"
          >
            Découvrir nos Produits
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-dark-bg bg-grain min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <button
            onClick={() => navigateTo('catalog')}
            className="p-2 bg-dark-card border border-dark-border hover:border-turf-green-500/20 text-cream-300 hover:text-turf-green-400 rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-cream-100">Votre Panier</h1>
            <p className="text-xs text-cream-400">Vérifiez vos articles avant de confirmer la commande.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item, index) => {
              const itemPrice = item.selectedBundle ? item.selectedBundle.total_price : item.product.price;
              const bundleLabel = item.selectedBundle ? item.selectedBundle.name : 'Achat unitaire';
              
              return (
                <div
                  key={`${item.product.id}-${index}`}
                  className="p-5 rounded-2xl bg-dark-card border border-dark-border flex flex-col sm:flex-row items-center justify-between gap-5"
                >
                  {/* Thumbnail & Info */}
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-16 h-16 object-cover rounded-xl bg-dark-bg flex-shrink-0"
                    />
                    <div>
                      <h3 className="font-serif-display text-sm font-bold text-cream-100">{item.product.name}</h3>
                      <p className="text-[11px] text-turf-green-400 font-mono font-medium mt-0.5">{bundleLabel}</p>
                      <p className="text-xs text-cream-400 font-light mt-1">
                        Unité: {itemPrice.toLocaleString('fr-FR')} FCFA
                      </p>
                    </div>
                  </div>

                  {/* Quantity and Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-dark-border/40">
                    <div className="flex items-center gap-2.5 bg-dark-bg border border-dark-border rounded-xl px-2.5 py-1.5">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="text-cream-400 hover:text-turf-green-400 p-0.5 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold font-mono text-cream-100 px-1">{item.quantity}</span>
                      <button
                        onClick={() => {
                          if (item.quantity + 1 > item.product.stock) {
                            alert(`Désolé, seulement ${item.product.stock} flacon(s) de ce produit sont disponibles en stock.`);
                          } else {
                            updateCartQuantity(item.product.id, item.quantity + 1);
                          }
                        }}
                        className="text-cream-400 hover:text-turf-green-400 p-0.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-extrabold text-cream-100 font-display">
                        {(itemPrice * item.quantity).toLocaleString('fr-FR')} FCFA
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-2 text-cream-800 hover:text-red-400 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-dark-card border border-dark-border space-y-6">
            <h3 className="font-serif-display text-base font-bold text-cream-100 border-b border-dark-border pb-3">Récapitulatif</h3>
            
            <div className="space-y-3.5">
              <div className="flex justify-between text-xs font-light">
                <span className="text-cream-300">Sous-total</span>
                <span className="text-cream-100 font-mono">{totalAmount.toLocaleString('fr-FR')} FCFA</span>
              </div>
              
              <div className="flex justify-between text-xs font-light">
                <span className="text-cream-300">Frais de livraison</span>
                <span className="text-turf-green-400 font-bold uppercase font-mono text-[10px] tracking-wider bg-turf-green-950/40 border border-turf-green-900/30 px-2 py-0.5 rounded">Gratuit</span>
              </div>

              <div className="pt-3 border-t border-dark-border/40 flex justify-between items-baseline">
                <span className="text-sm font-bold text-cream-100">Total à payer</span>
                <span className="text-xl font-extrabold text-turf-green-400 font-display">
                  {totalAmount.toLocaleString('fr-FR')} FCFA
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-4 px-6 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-black uppercase tracking-wider text-xs transition-colors shadow-lg glow-green cursor-pointer flex items-center justify-center gap-2"
            >
              Procéder à la commande
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[10px] text-cream-400 text-center font-light leading-relaxed">
              * Paiement en espèces uniquement à la livraison. Vous inspectez le colis avant de régler le livreur.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};
