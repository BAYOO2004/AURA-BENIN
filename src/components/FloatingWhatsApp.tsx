import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Send, X, MessageSquare, Check, PhoneCall } from 'lucide-react';

const WhatsAppIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export const FloatingWhatsApp: React.FC = () => {
  const { settings, currentRoute } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [hasOpenedBefore, setHasOpenedBefore] = useState(false);

  // Don't show floating button on admin dashboard
  if (currentRoute === 'admin') return null;

  useEffect(() => {
    // Show a gentle greeting bubble 4 seconds after landing
    const timer = setTimeout(() => {
      if (!hasOpenedBefore && !isOpen) {
        setShowTooltip(true);
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [hasOpenedBefore, isOpen]);

  const whatsappNumber = settings?.whatsappNumber || '22997000000';
  const cleanNumber = whatsappNumber.replace(/\D/g, '');

  const handleOpenChat = () => {
    setIsOpen(!isOpen);
    setShowTooltip(false);
    setHasOpenedBefore(true);
  };

  const handleSendPrompt = (text: string) => {
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/${cleanNumber}?text=${encoded}`, '_blank');
    setIsOpen(false);
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMessage.trim()) return;
    handleSendPrompt(customMessage.trim());
    setCustomMessage('');
  };

  const quickPrompts = [
    { label: "📦 Suivi de ma commande", text: "Bonjour, je souhaite avoir des informations sur le statut et la livraison de ma commande." },
    { label: "🛍️ Commander directement", text: "Bonjour Aura Bénin, je souhaite commander un flacon de Sérum Impérial s'il vous plaît !" },
    { label: "✨ Conseils d'utilisation", text: "Bonjour ! J'aimerais avoir des conseils personnalisés sur la meilleure façon d'utiliser le Sérum Impérial pour ma peau." }
  ];

  return (
    <div className="fixed bottom-24 md:bottom-8 right-6 z-50 flex flex-col items-end">
      
      {/* Mini-Chat Card Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 30 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="w-[330px] sm:w-[360px] bg-dark-card border border-dark-border rounded-3xl overflow-hidden shadow-2xl mb-4 flex flex-col max-h-[500px]"
          >
            {/* Chat Header */}
            <div className="bg-[#075E54] p-4.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80"
                    alt="Conseillère Aura Bénin"
                    className="w-10 h-10 rounded-full object-cover border border-white/20"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-[#075E54] rounded-full" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider font-sans">Service Client Aura</h4>
                  <p className="text-[10px] text-emerald-100 flex items-center gap-1 font-light">
                    <span>En ligne</span>
                    <span className="w-1 h-1 bg-green-300 rounded-full animate-ping" />
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Scrollable Area */}
            <div className="p-4 overflow-y-auto space-y-4 bg-dark-bg/40 flex-grow max-h-[300px]">
              {/* Bot Greeting message */}
              <div className="flex gap-2.5 items-start max-w-[85%]">
                <div className="w-7 h-7 rounded-full bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                  ✨
                </div>
                <div className="p-3 bg-dark-card border border-dark-border rounded-2xl rounded-tl-none">
                  <p className="text-[11px] text-cream-200 leading-relaxed font-light">
                    Bonjour ! 😊 Comment puis-je vous aider aujourd'hui ?
                  </p>
                  <p className="text-[11px] text-cream-300 leading-relaxed font-light mt-1.5">
                    Sélectionnez une demande rapide ci-dessous ou écrivez votre message directement.
                  </p>
                </div>
              </div>

              {/* Quick Prompts */}
              <div className="space-y-2 pt-2">
                <p className="text-[9px] font-mono font-bold text-cream-400 uppercase tracking-widest pl-1">SUJETS RAPIDES :</p>
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendPrompt(prompt.text)}
                    className="w-full text-left p-2.5 rounded-xl bg-dark-card border border-dark-border hover:border-[#25D366]/30 hover:bg-[#25D366]/5 text-[11px] text-cream-100 font-medium transition-all duration-200 flex items-center justify-between gap-2 cursor-pointer group"
                  >
                    <span className="line-clamp-1">{prompt.label}</span>
                    <Send className="w-3 h-3 text-cream-500 group-hover:text-[#25D366] transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Input Footer */}
            <form onSubmit={handleSubmitCustom} className="p-3 border-t border-dark-border bg-dark-card/90 flex gap-2">
              <input
                type="text"
                placeholder="Écrivez votre message..."
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="flex-grow px-3 py-2 bg-dark-bg border border-dark-border focus:border-[#25D366] rounded-xl text-xs text-cream-100 outline-none placeholder-cream-800"
              />
              <button
                type="submit"
                disabled={!customMessage.trim()}
                className="p-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] disabled:opacity-40 text-white transition-colors cursor-pointer flex items-center justify-center flex-shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gentle attention-grabbing greeting tooltip */}
      <AnimatePresence>
        {showTooltip && !isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
            className="bg-[#25D366] text-white rounded-2xl py-2 px-3.5 shadow-2xl mb-3 text-xs font-semibold mr-1 flex items-center gap-2 cursor-pointer relative"
            onClick={handleOpenChat}
          >
            <div className="absolute right-4 -bottom-1.5 w-3 h-3 bg-[#25D366] rotate-45" />
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
            </span>
            Une question ? Écrivez-nous sur WhatsApp !
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
              }}
              className="p-0.5 hover:bg-black/10 rounded transition-colors text-white"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Floating Round Action Button */}
      <motion.button
        onClick={handleOpenChat}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        className="relative p-4 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white shadow-2xl flex items-center justify-center cursor-pointer transition-colors z-50 group"
        aria-label="Contacter le support client"
      >
        {/* Pulsing visual circles */}
        <span className="absolute inset-0 rounded-full bg-[#25D366]/30 animate-ping group-hover:animate-none opacity-75 pointer-events-none" />
        
        {/* Unread badge decor */}
        {!hasOpenedBefore && (
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 text-[8px] font-bold flex items-center justify-center text-white border-2 border-dark-bg animate-pulse">
            1
          </span>
        )}

        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 45, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-6 h-6 text-white" />
            </motion.div>
          ) : (
            <motion.div
              key="whatsapp"
              initial={{ rotate: 45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -45, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <WhatsAppIcon className="w-6 h-6 text-white fill-current" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

    </div>
  );
};
