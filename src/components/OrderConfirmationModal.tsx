import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Phone, Package, Truck, Coins, X, ExternalLink } from 'lucide-react';

interface OrderConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: {
    id: string;
    customer_name: string;
    customer_phone: string;
    city: string;
    delivery_area: string;
    delivery_address: string;
    total_amount: number;
  } | null;
  bundleName?: string;
}

const WhatsAppIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.003 2c-5.522 0-9.997 4.477-9.997 10 0 1.774.463 3.5 1.343 5.025L2 22l5.12-1.344c1.474.808 3.125 1.234 4.88 1.234 5.522 0 10-4.477 10-10s-4.478-10-10-10zm5.66 14.28c-.244.686-1.237 1.258-1.748 1.344-.457.074-.954.091-2.454-.52-1.92-.782-3.14-2.73-3.237-2.86-.091-.122-.8-.122-.8-.122-.76-.091-.76-.091-.76-.091-.152-.183-.396-.549-.396-1.006s.213-.67.274-.762c.06-.091.213-.244.274-.244h.305c.091 0 .213.03.305.244.091.244.335.823.366.884.03.06.03.122 0 .183-.03.06-.06.122-.122.183l-.152.183c-.06.06-.122.152-.06.244.152.274.67 1.097 1.433 1.768.975.884 1.8 1.158 2.073 1.28.274.122.427.091.549-.06.122-.152.549-.64.67-.853.122-.213.244-.183.427-.122.183.06 1.158.549 1.34.64.183.091.305.152.366.244.06.091.06.518-.183 1.22z" />
  </svg>
);

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  isOpen,
  onClose,
  order,
  bundleName
}) => {
  if (!order) return null;

  const handleWhatsAppContact = () => {
    const whatsappNumber = "22997000000"; // Client specified number or fall back
    const cleanNumber = whatsappNumber.replace(/\D/g, '');
    const message = encodeURIComponent(
      `Bonjour Aura Bénin ! 😊 J'ai passé une commande pour le Sérum Impérial.\n\n` +
      `🆔 Référence : #${order.id}\n` +
      `👤 Nom : ${order.customer_name}\n` +
      `📞 Téléphone : ${order.customer_phone}\n` +
      `📍 Ville/Quartier : ${order.city} (${order.delivery_area})\n` +
      `💵 Montant : ${order.total_amount.toLocaleString('fr-FR')} FCFA\n\n` +
      `Je souhaite confirmer ma livraison s'il vous plaît.`
    );
    window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
  };

  const steps = [
    {
      icon: <Phone className="w-5 h-5 text-turf-green-400" />,
      title: "1. Appel de confirmation (Sous 15 min)",
      description: "Un de nos agents va vous appeler pour valider votre adresse exacte et l'heure idéale pour vous livrer.",
      badge: "Gratuit"
    },
    {
      icon: <Package className="w-5 h-5 text-amber-400" />,
      title: "2. Emballage et préparation",
      description: "Votre flacon est préparé de manière hygiénique avec notre packaging d'origine scellé.",
    },
    {
      icon: <Truck className="w-5 h-5 text-turf-green-400 animate-pulse" />,
      title: "3. Livraison Express",
      description: `Notre livreur se déplace directement à ${order.delivery_area} (${order.city}) pour vous remettre le colis.`,
      badge: "Gratuit"
    },
    {
      icon: <Coins className="w-5 h-5 text-amber-400" />,
      title: "4. Paiement à la réception",
      description: "Vous vérifiez le sérum en toute tranquillité, puis vous payez le livreur en espèces ou mobile money.",
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-dark-bg/80 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative w-full max-w-2xl bg-dark-card border border-dark-border rounded-3xl overflow-hidden shadow-2xl z-10 max-h-[90vh] flex flex-col"
          >
            {/* Header decor */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-turf-green-500 via-amber-500 to-emerald-500" />

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-dark-bg/80 border border-dark-border/40 text-cream-400 hover:text-cream-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Content container */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              
              {/* Top celebration */}
              <div className="text-center space-y-2 pt-4">
                <div className="relative inline-flex">
                  <div className="absolute inset-0 rounded-full bg-turf-green-500/20 blur-xl animate-pulse" />
                  <CheckCircle2 className="w-16 h-16 text-turf-green-400 relative z-10 animate-bounce" />
                </div>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-extrabold text-cream-50">
                  Commande Enregistrée !
                </h2>
                <p className="text-xs text-cream-400 max-w-md mx-auto">
                  Félicitations pour votre achat. Notre équipe d'Aura Bénin s'occupe déjà de tout.
                </p>
              </div>

              {/* Order details grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-2xl bg-dark-bg/60 border border-dark-border/50">
                <div className="space-y-2">
                  <p className="text-[10px] font-mono text-cream-400 uppercase tracking-widest">INFORMATIONS COMMANDE :</p>
                  <p className="text-xs text-cream-200">
                    <span className="font-semibold text-cream-400">Référence :</span> <span className="font-mono text-turf-green-400 font-bold">#{order.id}</span>
                  </p>
                  <p className="text-xs text-cream-200">
                    <span className="font-semibold text-cream-400">Offre :</span> <span className="font-medium text-cream-100">{bundleName || 'Achat unitaire'}</span>
                  </p>
                  <p className="text-xs text-cream-200">
                    <span className="font-semibold text-cream-400">Total à payer :</span> <span className="font-extrabold text-amber-400 font-mono">{order.total_amount.toLocaleString('fr-FR')} FCFA</span>
                  </p>
                </div>

                <div className="space-y-2 md:border-l md:border-dark-border/40 md:pl-4">
                  <p className="text-[10px] font-mono text-cream-400 uppercase tracking-widest">LIVRAISON :</p>
                  <p className="text-xs text-cream-200">
                    <span className="font-semibold text-cream-400">Destinataire :</span> {order.customer_name}
                  </p>
                  <p className="text-xs text-cream-200">
                    <span className="font-semibold text-cream-400">Téléphone :</span> <span className="font-mono text-turf-green-400 font-semibold">{order.customer_phone}</span>
                  </p>
                  <p className="text-xs text-cream-200">
                    <span className="font-semibold text-cream-400">Lieu :</span> {order.delivery_area}, {order.city}
                  </p>
                </div>
              </div>

              {/* Next steps layout */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cream-300 font-mono flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-turf-green-400" />
                  LES PROCHAINES ÉTAPES POUR VOTRE LIVRAISON :
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {steps.map((step, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-dark-card border border-dark-border/80 hover:border-turf-green-500/20 transition-all duration-300 flex gap-3 relative overflow-hidden">
                      <div className="flex-shrink-0 mt-0.5 p-2 rounded-lg bg-dark-bg border border-dark-border/40">
                        {step.icon}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs font-bold text-cream-100 font-serif-display">
                            {step.title}
                          </h4>
                          {step.badge && (
                            <span className="px-1.5 py-0.5 text-[8px] font-mono bg-turf-green-950 text-turf-green-400 border border-turf-green-900 rounded uppercase font-bold tracking-wider">
                              {step.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-cream-300 leading-relaxed font-light">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleWhatsAppContact}
                  className="flex-1 py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer shadow-lg shadow-emerald-950/20 hover:-translate-y-0.5"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  Confirmer plus vite par WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onClose}
                  className="py-4 px-6 rounded-2xl bg-dark-bg border border-dark-border hover:border-cream-400 text-cream-200 hover:text-cream-100 text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                >
                  Fermer
                </button>
              </div>

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
