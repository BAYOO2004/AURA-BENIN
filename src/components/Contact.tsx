import React from 'react';
import { useApp } from '../context/AppContext';
import { pixel } from '../utils/pixel';
import { Phone, MapPin, Clock, Star, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

const WhatsAppIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.003 2c-5.522 0-9.997 4.477-9.997 10 0 1.774.463 3.5 1.343 5.025L2 22l5.12-1.344c1.474.808 3.125 1.234 4.88 1.234 5.522 0 10-4.477 10-10s-4.478-10-10-10zm5.66 14.28c-.244.686-1.237 1.258-1.748 1.344-.457.074-.954.091-2.454-.52-1.92-.782-3.14-2.73-3.237-2.86-.091-.122-.8-.122-.8-.122-.76-.091-.76-.091-.76-.091-.152-.183-.396-.549-.396-1.006s.213-.67.274-.762c.06-.091.213-.244.274-.244h.305c.091 0 .213.03.305.244.091.244.335.823.366.884.03.06.03.122 0 .183-.03.06-.06.122-.122.183l-.152.183c-.06.06-.122.152-.06.244.152.274.67 1.097 1.433 1.768.975.884 1.8 1.158 2.073 1.28.274.122.427.091.549-.06.122-.152.549-.64.67-.853.122-.213.244-.183.427-.122.183.06 1.158.549 1.34.64.183.091.305.152.366.244.06.091.06.518-.183 1.22z" />
  </svg>
);

export const Contact: React.FC = () => {
  const { navigateTo } = useApp();

  const handleWhatsAppContact = () => {
    pixel.contact('WhatsApp Contact Page');
    const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '22997000000';
    const cleanNumber = whatsappNumber.replace(/\D/g, '');
    const message = encodeURIComponent(
      "Bonjour Aura Bénin ! J'aimerais avoir plus de renseignements sur vos produits ou commander directement."
    );
    window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
  };

  return (
    <section className="py-20 bg-dark-bg bg-grain min-h-[80vh] flex items-center justify-center">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-turf-green-500/5 blur-[120px] pointer-events-none" />

      <div className="max-w-2xl mx-auto px-4 relative z-10 w-full">
        
        {/* Back link */}
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-2 text-xs font-semibold text-cream-400 hover:text-turf-green-400 mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retourner à la boutique
        </button>

        <div className="bg-dark-card border border-dark-border rounded-3xl p-8 sm:p-10 shadow-2xl space-y-8 text-center sm:text-left">
          
          <div className="space-y-3 text-center sm:text-left">
            <span className="text-xs font-bold font-mono tracking-widest text-turf-green-400 uppercase">
              Assistance direct
            </span>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-cream-100">
              Besoin d'aide ? Parlons sur <span className="text-gradient font-display italic font-extrabold">WhatsApp</span>
            </h1>
            <p className="text-xs sm:text-sm text-cream-300 font-light leading-relaxed max-w-xl">
              Une question sur nos produits, un conseil sur votre type de peau ou besoin d'assistance pour passer commande ? Notre service client local est à votre écoute 7j/7.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-dark-border/40">
            <div className="flex items-start gap-4 justify-center sm:justify-start">
              <div className="p-2.5 rounded-xl bg-turf-green-950/40 text-turf-green-400 mt-0.5 border border-turf-green-900/40 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-cream-100">Horaires de Support</h4>
                <p className="text-xs text-cream-400 mt-1">Lundi à Dimanche : 7h00 - 22h00</p>
                <p className="text-[10px] text-turf-green-400/80 mt-0.5 font-medium">Réponse en moins de 10 min</p>
              </div>
            </div>

            <div className="flex items-start gap-4 justify-center sm:justify-start">
              <div className="p-2.5 rounded-xl bg-turf-green-950/40 text-turf-green-400 mt-0.5 border border-turf-green-900/40 flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-cream-100">Siège de Distribution</h4>
                <p className="text-xs text-cream-400 mt-1">Cotonou, Fidjrossè, Bénin</p>
                <p className="text-[10px] text-cream-400 font-light">Livraison express dans tout le Bénin</p>
              </div>
            </div>
          </div>

          {/* Large glowing WhatsApp button */}
          <div className="pt-4 flex flex-col items-center gap-3">
            <button
              onClick={handleWhatsAppContact}
              className="w-full sm:w-auto px-8 py-4.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider text-sm transition-all duration-300 shadow-xl flex items-center justify-center gap-3 cursor-pointer hover:-translate-y-0.5"
            >
              <WhatsAppIcon className="w-5 h-5" />
              Ouvrir la discussion WhatsApp
            </button>
            
            <p className="text-[10px] text-cream-400 font-light font-mono">
              OU APPELEZ DIRECTEMENT AU : {import.meta.env.VITE_WHATSAPP_NUMBER || '22997000000'}
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};
