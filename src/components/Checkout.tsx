import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../supabase';
import { pixel } from '../utils/pixel';
import { ShoppingBag, ArrowLeft, Send, CheckCircle2, MessageSquare, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { OrderConfirmationModal } from './OrderConfirmationModal';

export const Checkout: React.FC = () => {
  const { cart, clearCart, navigateTo } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Cotonou');
  const [quarter, setQuarter] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);

  const totalAmount = cart.reduce((acc, item) => {
    const itemPrice = item.selectedBundle ? item.selectedBundle.total_price : item.product.price;
    return acc + (itemPrice * item.quantity);
  }, 0);

  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Trigger InitiateCheckout on render
  useEffect(() => {
    if (cart.length > 0) {
      pixel.initiateCheckout(totalAmount, totalItemsCount);
    }
  }, [cart]);

  if (cart.length === 0 && !orderCompleted) {
    return (
      <section className="py-20 text-center bg-dark-bg bg-grain min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 space-y-4">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="font-serif-display text-2xl font-bold text-cream-100">Aucun produit à commander</h2>
          <p className="text-xs text-cream-300">Votre panier est vide. Veuillez ajouter un produit pour passer commande.</p>
          <button onClick={() => navigateTo('catalog')} className="mt-6 px-6 py-3 bg-turf-green-600 text-dark-bg font-bold rounded-xl text-xs uppercase cursor-pointer">
            Retourner au catalogue
          </button>
        </div>
      </section>
    );
  }

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Sanitize string to prevent XSS and script/HTML injection
    const sanitizeStr = (str: string): string => {
      if (!str) return '';
      return str
        .replace(/<[^>]*>/g, '') // Strip HTML tags
        .replace(/[&"<>]/g, (m) => {
          switch (m) {
            case '&': return '&amp;';
            case '"': return '&quot;';
            case '<': return '&lt;';
            case '>': return '&gt;';
            default: return m;
          }
        })
        .trim();
    };

    const cleanName = sanitizeStr(name);
    const cleanPhone = phone.replace(/[^\d+-\s]/g, '').trim();
    const cleanQuarter = sanitizeStr(quarter);
    const cleanAddress = sanitizeStr(address);
    const cleanNotes = sanitizeStr(notes);

    if (!cleanName || !cleanPhone || !cleanQuarter || !cleanAddress) {
      alert('Veuillez remplir convenablement tous les champs obligatoires (Nom, Téléphone, Quartier, Adresse).');
      return;
    }

    // Validate phone number digit length (typical Benin number has at least 8 digits)
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    if (phoneDigits.length < 8) {
      alert('Veuillez saisir un numéro de téléphone valide (au moins 8 chiffres).');
      return;
    }

    setIsSubmitting(true);

    const orderData = {
      customer_name: cleanName,
      customer_phone: cleanPhone,
      city,
      delivery_area: cleanQuarter,
      delivery_address: cleanAddress,
      notes: cleanNotes || '',
      status: 'en_attente' as const,
      total_amount: totalAmount
    };

    const orderItems = cart.map(item => {
      const itemPrice = item.selectedBundle ? item.selectedBundle.total_price : item.product.price;
      const bundleLabel = item.selectedBundle ? item.selectedBundle.name : 'Achat unitaire';
      return {
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: itemPrice,
        bundle_name: bundleLabel
      };
    });

    try {
      // Save order to DB
      const result = await db.orders.create(orderData, orderItems);

      // Fire Purchase Pixel event on successful DB write
      pixel.purchase({
        id: result.order.id,
        total_amount: totalAmount,
        items: orderItems
      });

      setCreatedOrder(result.order);
      setOrderCompleted(true);
      setIsConfirmationModalOpen(true);
      
      // Clear cart
      clearCart();

      // Trigger WhatsApp pre-filled notification
      sendWhatsAppNotification(result.order, orderItems);

    } catch (err) {
      console.error('Error submitting order on checkout page:', err);
      alert("Une erreur s'est produite lors de l'enregistrement de votre commande. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendWhatsAppNotification = (order: any, items: any[]) => {
    const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '22997000000';
    const cleanNumber = whatsappNumber.replace(/\D/g, '');

    const itemsSummary = items.map(i => `• *${i.quantity}x ${i.product_name}* (${i.bundle_name})`).join('\n');
    
    const message = encodeURIComponent(
      `🎉 *NOUVELLE COMMANDE COD ENREGISTRÉE* 🎉\n\n` +
      `🆔 Référence : *${order.id}*\n` +
      `👤 Client : *${order.customer_name}*\n` +
      `📞 Téléphone : *${order.customer_phone}*\n` +
      `📍 Ville : *${order.city}*\n` +
      `🏡 Quartier : *${order.delivery_area}*\n` +
      `🗺️ Adresse : *${order.delivery_address}*\n\n` +
      `🛍️ Articles :\n${itemsSummary}\n\n` +
      `💵 Total à payer : *${order.total_amount.toLocaleString('fr-FR')} FCFA*\n` +
      `📝 Notes : _${order.notes || 'Aucune'}_\n\n` +
      `👉 _Veuillez contacter le client immédiatement pour valider la livraison._`
    );

    window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
  };

  return (
    <section className="py-16 bg-dark-bg bg-grain min-h-[85vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Navigation back */}
        {!orderCompleted && (
          <button
            onClick={() => navigateTo('cart')}
            className="flex items-center gap-2 text-xs font-semibold text-cream-400 hover:text-turf-green-400 mb-8 cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
            Retourner au panier
          </button>
        )}

        {orderCompleted ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto text-center p-8 sm:p-12 rounded-3xl bg-dark-card border border-dark-border space-y-6 shadow-2xl"
          >
            <CheckCircle2 className="w-16 h-16 text-turf-green-500 mx-auto animate-bounce glow-green" />
            
            <div className="space-y-3">
              <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-cream-100">
                Commande validée !
              </h1>
              <p className="text-xs text-cream-300 leading-relaxed">
                Votre commande <span className="font-mono font-bold text-turf-green-400">#{createdOrder?.id}</span> a été transmise à notre service de livraison. 
                Un agent va vous appeler sur le <span className="font-bold">{createdOrder?.customer_phone}</span> sous peu pour convenir d'un rendez-vous.
              </p>
            </div>

            <div className="p-4 bg-dark-bg border border-dark-border rounded-2xl text-left space-y-2">
              <p className="text-xs text-cream-400"><span className="font-semibold text-cream-200">Destinataire:</span> {createdOrder?.customer_name}</p>
              <p className="text-xs text-cream-400"><span className="font-semibold text-cream-200">Quartier de livraison:</span> {createdOrder?.delivery_area}, {createdOrder?.city}</p>
              <p className="text-xs text-cream-400"><span className="font-semibold text-cream-200">Montant total:</span> {createdOrder?.total_amount?.toLocaleString('fr-FR')} FCFA</p>
            </div>

            <div className="pt-4 border-t border-dark-border/40 space-y-3">
              <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono">
                Redirection automatique WhatsApp en cours...
              </p>
              <button
                onClick={() => setIsConfirmationModalOpen(true)}
                className="w-full py-2.5 px-6 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-md"
              >
                Voir le résumé & les étapes suivantes
              </button>
              <button
                onClick={() => navigateTo('home')}
                className="w-full py-4 px-6 rounded-xl bg-dark-bg border border-dark-border hover:border-cream-400 text-cream-200 hover:text-cream-100 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-md"
              >
                Retourner au catalogue
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Form */}
            <div className="lg:col-span-7 bg-dark-card border border-dark-border rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <h1 className="font-serif-display text-xl sm:text-2xl font-bold text-cream-100">Finalisez votre Commande</h1>
                <p className="text-xs text-cream-400 mt-1">
                  Veuillez inscrire vos coordonnées réelles pour garantir une livraison sans retard.
                </p>
              </div>

              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                    Nom Complet <span className="text-turf-green-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Christian Soglo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                      Téléphone mobile <span className="text-turf-green-400">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Ex: 97451236"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                      Ville de Livraison <span className="text-turf-green-400">*</span>
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 text-sm outline-none transition-colors cursor-pointer"
                    >
                      <option value="Cotonou">Cotonou</option>
                      <option value="Abomey-Calavi">Abomey-Calavi</option>
                      <option value="Porto-Novo">Porto-Novo</option>
                      <option value="Ouidah">Ouidah</option>
                      <option value="Bohicon">Bohicon</option>
                      <option value="Parakou">Parakou</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                    Quartier <span className="text-turf-green-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Cadjehoun, Gbégamey, Kpota..."
                    value={quarter}
                    onChange={(e) => setQuarter(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                    Adresse précise de livraison <span className="text-turf-green-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Ex: Maison à côté de l'église catholique, portail vert..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm outline-none transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                    Commentaires / Heure de livraison souhaitée (Optionnel)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Disponible seulement l'après-midi..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm outline-none transition-colors"
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4.5 px-6 rounded-2xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-black uppercase tracking-wider text-sm transition-all duration-300 shadow-xl cursor-pointer hover:-translate-y-0.5 flex items-center justify-center gap-3 glow-green"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-dark-bg border-t-transparent rounded-full animate-spin" />
                        Traitement de l'ordre...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Confirmer la commande
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Sidebar Summary */}
            <div className="lg:col-span-5 bg-dark-card border border-dark-border rounded-3xl p-6 space-y-6">
              <h3 className="font-serif-display text-base font-bold text-cream-100 border-b border-dark-border pb-3 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-turf-green-400" />
                Détail de la commande
              </h3>

              <div className="divide-y divide-dark-border/40 max-h-[250px] overflow-y-auto pr-2 space-y-3 pb-3">
                {cart.map((item, idx) => {
                  const itemPrice = item.selectedBundle ? item.selectedBundle.total_price : item.product.price;
                  const label = item.selectedBundle ? item.selectedBundle.name : 'Achat unitaire';
                  return (
                    <div key={idx} className="flex items-center justify-between pt-3 first:pt-0">
                      <div>
                        <p className="text-xs font-bold text-cream-100 line-clamp-1">{item.product.name}</p>
                        <p className="text-[10px] text-cream-400 mt-0.5">{label} x {item.quantity}</p>
                      </div>
                      <span className="text-xs font-bold font-mono text-cream-200">
                        {(itemPrice * item.quantity).toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-dark-border/60 space-y-3">
                <div className="flex justify-between text-xs font-light">
                  <span className="text-cream-300">Frais de livraison</span>
                  <span className="text-turf-green-400 font-bold uppercase font-mono text-[10px]">Gratuit</span>
                </div>

                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-sm font-bold text-cream-100">Total à payer</span>
                  <span className="text-lg font-black text-turf-green-400 font-display">
                    {totalAmount.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>

              <div className="p-4 bg-dark-bg/40 border border-dark-border/40 rounded-2xl text-[10px] text-cream-400 leading-relaxed font-light">
                🔒 En validant cette commande, vous vous engagez à réceptionner le colis lors du passage du livreur. Notre service clientèle vous contactera par appel pour valider la livraison.
              </div>
            </div>

          </div>
        )}

      </div>
      <OrderConfirmationModal
        isOpen={isConfirmationModalOpen}
        onClose={() => setIsConfirmationModalOpen(false)}
        order={createdOrder}
        bundleName={cart[0]?.selectedBundle?.name || 'Panier de produits'}
      />

    </section>
  );
};
