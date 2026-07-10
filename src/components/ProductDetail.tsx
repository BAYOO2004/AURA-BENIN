import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../supabase';
import { BundleOption, Testimony, FAQItem, Product } from '../types';
import { pixel } from '../utils/pixel';
import { 
  Star, ShieldCheck, Truck, Sparkles, MessageSquare, 
  HelpCircle, ChevronDown, CheckCircle2, ShoppingCart, 
  Clock, Flame, AlertCircle, Phone, MapPin, Send, Play, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { OrderConfirmationModal } from './OrderConfirmationModal';

const WhatsAppIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.003 2c-5.522 0-9.997 4.477-9.997 10 0 1.774.463 3.5 1.343 5.025L2 22l5.12-1.344c1.474.808 3.125 1.234 4.88 1.234 5.522 0 10-4.477 10-10s-4.478-10-10-10zm5.66 14.28c-.244.686-1.237 1.258-1.748 1.344-.457.074-.954.091-2.454-.52-1.92-.782-3.14-2.73-3.237-2.86-.091-.122-.8-.122-.8-.122-.76-.091-.76-.091-.76-.091-.152-.183-.396-.549-.396-1.006s.213-.67.274-.762c.06-.091.213-.244.274-.244h.305c.091 0 .213.03.305.244.091.244.335.823.366.884.03.06.03.122 0 .183-.03.06-.06.122-.122.183l-.152.183c-.06.06-.122.152-.06.244.152.274.67 1.097 1.433 1.768.975.884 1.8 1.158 2.073 1.28.274.122.427.091.549-.06.122-.152.549-.64.67-.853.122-.213.244-.183.427-.122.183.06 1.158.549 1.34.64.183.091.305.152.366.244.06.091.06.518-.183 1.22z" />
  </svg>
);

export const ProductDetail: React.FC = () => {
  const { routeParams, addToCart, navigateTo, products, saveAbandonedCart, settings } = useApp();
  const productId = routeParams.id || 'prod-serum-eclat';

  const [product, setProduct] = useState<Product | null>(null);
  const [bundles, setBundles] = useState<BundleOption[]>([]);
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedBundle, setSelectedBundle] = useState<BundleOption | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const [loading, setLoading] = useState(true);

  // Accordion active FAQ state
  const [activeFaqId, setActiveFaqId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Cotonou');
  const [quarter, setQuarter] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [createdOrderRef, setCreatedOrderRef] = useState<any>(null);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);

  // Countdown Timer state
  const [timeLeft, setTimeLeft] = useState<number>(0);

  // Countdown timer effect
  useEffect(() => {
    if (settings.timerEnabled) {
      const storageKey = `aura_timer_expiry_${productId}`;
      const savedExpiry = localStorage.getItem(storageKey);
      let expiryTime = savedExpiry ? parseInt(savedExpiry, 10) : 0;
      const now = Date.now();

      if (!expiryTime || expiryTime < now) {
        expiryTime = now + (settings.timerMinutes * 60 * 1000);
        localStorage.setItem(storageKey, expiryTime.toString());
      }

      const interval = setInterval(() => {
        const remaining = Math.max(0, Math.round((expiryTime - Date.now()) / 1000));
        setTimeLeft(remaining);
        if (remaining <= 0) {
          const newExpiry = Date.now() + (settings.timerMinutes * 60 * 1000);
          localStorage.setItem(storageKey, newExpiry.toString());
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [settings.timerEnabled, settings.timerMinutes, productId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Abandoned Cart Sync effect
  useEffect(() => {
    if ((name || phone || quarter || address) && !orderCompleted && product) {
      saveAbandonedCart({
        customer_name: name,
        customer_phone: phone,
        city,
        delivery_area: quarter,
        delivery_address: address,
        notes,
        status: 'en_attente',
        items: [
          {
            product_id: product.id,
            product_name: product.name,
            quantity: selectedBundle ? selectedBundle.quantity : 1,
            price: selectedBundle ? selectedBundle.total_price : product.price,
            bundle_name: selectedBundle ? selectedBundle.name : 'Achat unitaire'
          }
        ]
      });
    }
  }, [name, phone, city, quarter, address, notes, selectedBundle, product, orderCompleted]);

  const formRef = useRef<HTMLDivElement>(null);

  // Fetch product data
  useEffect(() => {
    const loadProductData = async () => {
      setLoading(true);
      try {
        const prod = await db.products.get(productId);
        if (prod) {
          setProduct(prod);
          // Fire Meta Pixel ViewContent event
          pixel.viewContent({ id: prod.id, name: prod.name, price: prod.price });

          // Fetch associated bundles & testimonies
          const bunds = await db.bundles.listForProduct(prod.id);
          setBundles(bunds);
          if (bunds.length > 0) {
            // Select the popular bundle by default (usually index 1, i.e., 2 units)
            const popular = bunds.find(b => b.badge?.toLowerCase().includes('populaire')) || bunds[1] || bunds[0];
            setSelectedBundle(popular);
          }

          const reviews = await db.testimonies.listForProduct(prod.id);
          setTestimonies(reviews);
        }
      } catch (e) {
        console.error('Error loading product page data', e);
      } finally {
        setLoading(false);
      }
    };

    loadProductData();
  }, [productId]);

  // Monitor scroll to show mobile sticky bottom bar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowSticky(true);
      } else {
        setShowSticky(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4">
        <div className="w-12 h-12 border-4 border-turf-green-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono text-cream-400 tracking-wider">CHARGEMENT DES INFOS PRODUIT...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto py-24 text-center px-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold font-serif-display text-cream-100">Produit Introuvable</h2>
        <p className="text-sm text-cream-300 mt-2">Ce produit n'existe pas ou a été désactivé par l'administrateur.</p>
        <button onClick={() => navigateTo('home')} className="mt-6 px-6 py-3 bg-turf-green-600 text-dark-bg font-bold rounded-xl text-sm">
          Retourner à l'accueil
        </button>
      </div>
    );
  }

  // Calculate discount percentage
  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  // Handle direct checkout
  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if product is in stock
    const orderQuantity = selectedBundle ? selectedBundle.quantity : 1;
    if (product.stock <= 0) {
      alert("Ce produit est malheureusement en rupture de stock. Vous ne pouvez pas passer commande pour le moment.");
      return;
    }
    if (product.stock < orderQuantity) {
      alert(`Désolé, il ne reste que ${product.stock} flacon(s) en stock. Veuillez ajuster votre offre.`);
      return;
    }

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
    
    // Total price is calculated based on selected bundle, or single unit price
    const orderTotal = selectedBundle ? selectedBundle.total_price : product.price;
    const bundleName = selectedBundle ? selectedBundle.name : "1 Flacon (Achat unitaire)";

    const orderData = {
      customer_name: cleanName,
      customer_phone: cleanPhone,
      city,
      delivery_area: cleanQuarter,
      delivery_address: cleanAddress,
      notes: cleanNotes || '',
      status: 'en_attente' as const,
      total_amount: orderTotal
    };

    const orderItem = [
      {
        product_id: product.id,
        product_name: product.name,
        quantity: orderQuantity,
        price: orderTotal,
        bundle_name: bundleName
      }
    ];

    try {
      // Fire InitiateCheckout Meta Pixel
      pixel.initiateCheckout(orderTotal, orderQuantity);

      // Save to database
      const result = await db.orders.create(orderData, orderItem);
      
      // Update local product state to reflect stock decrement
      setProduct(prev => prev ? { ...prev, stock: Math.max(0, prev.stock - orderQuantity) } : null);

      // Fire Purchase Meta Pixel ONLY upon database write success (COD validation)
      pixel.purchase({
        id: result.order.id,
        total_amount: orderTotal,
        items: [
          {
            product_id: product.id,
            quantity: orderQuantity,
            price: orderTotal
          }
        ]
      });

      setCreatedOrderRef(result.order);
      setOrderCompleted(true);
      setIsConfirmationModalOpen(true);
      
      // Mark abandoned cart as completed
      saveAbandonedCart({ status: 'complete' });

      // Form clear
      setName('');
      setPhone('');
      setQuarter('');
      setAddress('');
      setNotes('');

      // Send automated WhatsApp notification (re-directed to admin)
      sendWhatsAppNotification(result.order, bundleName, orderQuantity);

    } catch (err) {
      console.error('Error submitting COD order:', err);
      alert("Une erreur s'est produite lors de l'enregistrement de votre commande. Veuillez réessayer ou commander directement par WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp manual fallback
  const handleWhatsAppFallback = () => {
    const bundleText = selectedBundle ? selectedBundle.name : "1 Flacon";
    const totalCost = selectedBundle ? selectedBundle.total_price : product.price;
    
    pixel.contact('WhatsApp Fallback');

    const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '22997000000';
    const cleanNumber = whatsappNumber.replace(/\D/g, '');
    const message = encodeURIComponent(
      `Bonjour Aura Bénin ! Je souhaite commander en Cash on Delivery :\n\n` +
      `📦 Produit : *Sérum Impérial Éclat Naturel*\n` +
      `🎁 Offre : *${bundleText}*\n` +
      `💰 Prix total : *${totalCost.toLocaleString('fr-FR')} FCFA*\n\n` +
      `S'il vous plaît, contactez-moi pour finaliser la livraison.`
    );
    window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
  };

  // WhatsApp order success auto-notification
  const sendWhatsAppNotification = (order: any, bundleName: string, qty: number) => {
    const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '22997000000';
    const cleanNumber = whatsappNumber.replace(/\D/g, '');
    
    const message = encodeURIComponent(
      `🎉 *NOUVELLE COMMANDE COD VALIDÉE - AURA BÉNIN* 🎉\n\n` +
      `🆔 Référence : *${order.id}*\n` +
      `👤 Client : *${order.customer_name}*\n` +
      `📞 Téléphone : *${order.customer_phone}*\n` +
      `📍 Ville : *${order.city}*\n` +
      `🏡 Quartier : *${order.delivery_area}*\n` +
      `🗺️ Adresse : *${order.delivery_address}*\n\n` +
      `🛍️ Contenu : *${qty}x ${product.name}* (${bundleName})\n` +
      `💵 Total à payer : *${order.total_amount.toLocaleString('fr-FR')} FCFA*\n` +
      `📝 Notes : _${order.notes || 'Aucune'}_\n\n` +
      `👉 _Veuillez contacter le client immédiatement pour planifier la livraison._`
    );
    
    // Redirect to WhatsApp to send notification or let client send their order
    window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // FAQ Items static
  const faqs: FAQItem[] = [
    {
      id: 'faq-1',
      question: 'Dans combien de temps serai-je livré au Bénin ?',
      answer: 'Toutes les commandes à Cotonou et Calavi sont livrées en moins de 24 heures. Pour les autres villes principales du Bénin (Porto-Novo, Ouidah, Bohicon, Parakou), la livraison prend entre 24 et 48 heures ouvrables.'
    },
    {
      id: 'faq-2',
      question: 'Le produit convient-il à tous les types de peau ?',
      answer: "Oui ! Le Sérum Impérial est formulé à base d'actifs 100% naturels (huile d'argan bio et extraits botaniques). Il ne contient aucun agent blanchissant agressif ou décapant chimique, ce qui le rend idéal même pour les peaux très sensibles et fragiles sous la chaleur tropicale."
    },
    {
      id: 'faq-3',
      question: "Comment se déroule le paiement à la livraison (Cash on Delivery) ?",
      answer: "C'est entièrement sécurisé. Vous ne payez absolument rien en ligne. Vous passez votre commande en remplissant notre formulaire. Un agent vous appelle pour confirmer, le livreur vous apporte le paquet directement, et vous payez en espèces à la livraison après avoir inspecté le colis."
    },
    {
      id: 'faq-4',
      question: "Combien de flacons dois-je commander pour de meilleurs résultats ?",
      answer: "Nous recommandons fortement la cure de 2 flacons (Traitement Recommandé) pour estomper complètement les taches rebelles anciennes et purifier durablement la peau. Pour un teint parfait sur le long terme, l'offre de 3 flacons est la plus économique et complète."
    }
  ];

  return (
    <div className="bg-grain relative min-h-screen pb-24">
      {/* Background radial highlight */}
      <div className="absolute top-48 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-turf-green-500/5 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        
        {/* Main Product Presentation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* LEFT: GALLERY & VIDEO */}
          <div className="lg:col-span-6 space-y-6">
            
            <div className="relative rounded-3xl bg-dark-card border border-dark-border shadow-2xl overflow-hidden aspect-square flex items-center justify-center">
              
              <AnimatePresence mode="wait">
                {isVideoPlaying ? (
                  <motion.div
                    key="video"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 w-full h-full bg-black flex items-center justify-center"
                  >
                    <video
                      src={product.video_url}
                      controls
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => setIsVideoPlaying(false)}
                      className="absolute top-4 right-4 px-3 py-1 text-xs font-bold bg-dark-bg/80 border border-dark-border rounded-full text-cream-100"
                    >
                      Retourner aux photos
                    </button>
                  </motion.div>
                ) : (
                  <motion.img
                    key={activeImageIndex}
                    src={product.images[activeImageIndex]}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full object-cover"
                  />
                )}
              </AnimatePresence>

              {/* Promo Badge overlay */}
              {discount > 0 && !isVideoPlaying && (
                <span className="absolute top-6 left-6 px-4 py-1.5 text-xs font-extrabold bg-turf-green-500 text-dark-bg rounded-lg shadow-lg uppercase tracking-wider glow-green animate-pulse">
                  PROMO -{discount}%
                </span>
              )}

              {/* Video Play Trigger overlay */}
              {product.video_url && !isVideoPlaying && (
                <button
                  onClick={() => setIsVideoPlaying(true)}
                  className="absolute bottom-6 right-6 flex items-center gap-2 px-4 py-2 bg-dark-bg/90 backdrop-blur-md border border-dark-border hover:border-turf-green-500/30 rounded-xl text-xs font-bold text-cream-100 shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer"
                >
                  <Play className="w-4 h-4 text-turf-green-400 fill-current" />
                  Voir la vidéo démo
                </button>
              )}
            </div>

            {/* Thumbnail selector */}
            <div className="flex gap-4">
              {product.images.map((image, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveImageIndex(idx);
                    setIsVideoPlaying(false);
                  }}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 bg-dark-card transition-all duration-200 cursor-pointer ${
                    activeImageIndex === idx && !isVideoPlaying
                      ? 'border-turf-green-500 scale-105 shadow-md'
                      : 'border-dark-border opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={image} alt={`Aperçu ${idx + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}

              {product.video_url && (
                <button
                  onClick={() => setIsVideoPlaying(true)}
                  className={`w-20 h-20 rounded-xl bg-dark-card border-2 flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                    isVideoPlaying
                      ? 'border-turf-green-500 scale-105 text-turf-green-400'
                      : 'border-dark-border text-cream-300 opacity-60 hover:opacity-100'
                  }`}
                >
                  <Play className="w-6 h-6 mb-1 text-turf-green-400" />
                  Vidéo
                </button>
              )}
            </div>

            {/* Trust highlights beneath gallery */}
            <div className="p-6 rounded-2xl bg-dark-card border border-dark-border grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-lg bg-turf-green-950/40 text-turf-green-400 mt-0.5">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-cream-100">Livraison Garantie</h4>
                  <p className="text-[10px] text-cream-400">Paiement uniquement à la réception de votre colis</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-lg bg-turf-green-950/40 text-turf-green-400 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-cream-100">Satisfaction 100%</h4>
                  <p className="text-[10px] text-cream-400">Plantes saines certifiées sans blanchiment agressif</p>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: SELECTION & ORDERING */}
          <div className="lg:col-span-6 space-y-8">
            
            {/* Title & Stars */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 text-[10px] font-mono font-bold bg-turf-green-950 text-turf-green-400 border border-turf-green-800 rounded-full uppercase tracking-wider">
                  N°1 des ventes au Bénin
                </span>
                
                {product.stock > 0 && (
                  product.stock <= settings.lowStockThreshold ? (
                    <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-red-500 bg-red-950/45 border border-red-900/40 px-2.5 py-0.5 rounded-full animate-pulse">
                      <Flame className="w-3.5 h-3.5 fill-current text-red-500" />
                      Stock ultra rare : seulement {product.stock} flacons restants !
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-amber-500">
                      <Flame className="w-3.5 h-3.5 fill-current text-amber-500 animate-bounce" />
                      Plus que {product.stock} flacons restants !
                    </span>
                  )
                )}
              </div>

              <h1 className="font-serif-display text-3xl sm:text-4xl font-bold tracking-tight text-cream-100">
                {product.name}
              </h1>

              <div className="flex items-center gap-2.5 pt-1">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="text-sm font-bold text-cream-200">4.9/5</span>
                <span className="text-sm text-cream-400 font-light">({testimonies.length > 0 ? testimonies.length + 144 : 147} avis clients vérifiés)</span>
              </div>
            </div>

            {/* Urgent Countdown Timer */}
            {settings.timerEnabled && timeLeft > 0 && (
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-900/40 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                  <span className="text-xs text-amber-500 font-bold tracking-wide uppercase font-mono">Offre Flash d'Urgence</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-cream-400">Cette offre expire dans :</span>
                  <span className="font-mono text-sm font-black text-amber-400 bg-amber-950/80 px-2.5 py-1 rounded border border-amber-900/60 tracking-wider">
                    {formatTime(timeLeft)}
                  </span>
                </div>
              </div>
            )}

            {/* Quick Description */}
            <p className="text-cream-200 text-sm leading-relaxed font-light whitespace-pre-line">
              {product.full_description || product.description}
            </p>

            {/* BUNDLE SELECTION BOXES */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-widest text-cream-300 font-mono">
                  Étape 1 : Choisissez votre offre spéciale
                </h3>
                <span className="text-xs text-turf-green-400 font-bold">Paiement à la Livraison</span>
              </div>

              <div className="space-y-3">
                {bundles.map((bundle) => {
                  const isSelected = selectedBundle?.id === bundle.id;
                  const savingText = bundle.quantity === 2 ? "Économisez 15%" : bundle.quantity === 3 ? "Économisez 30%" : "";

                  return (
                    <div
                      key={bundle.id}
                      onClick={() => {
                        setSelectedBundle(bundle);
                        // Fire AddToCart event automatically on selection to increase commitment
                        pixel.addToCart({
                          id: product.id,
                          name: product.name,
                          price: bundle.total_price / bundle.quantity,
                          quantity: bundle.quantity
                        });
                      }}
                      className={`relative p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 ${
                        isSelected
                          ? 'border-turf-green-500 bg-turf-green-950/20 shadow-xl'
                          : 'border-dark-border bg-dark-card/60 hover:border-dark-border/80'
                      }`}
                    >
                      {/* Popular Badge overlay */}
                      {bundle.badge && (
                        <span className="absolute -top-2.5 right-6 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-turf-green-500 text-dark-bg rounded-md shadow-md glow-green">
                          {bundle.badge}
                        </span>
                      )}

                      <div className="flex items-start gap-4">
                        <div className="mt-1 flex-shrink-0">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? 'border-turf-green-500 bg-turf-green-500' : 'border-cream-400'
                          }`}>
                            {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-dark-bg" />}
                          </div>
                        </div>

                        <div>
                          <p className={`font-bold text-sm ${isSelected ? 'text-turf-green-400' : 'text-cream-100'}`}>
                            {bundle.name}
                          </p>
                          <p className="text-xs text-cream-400 mt-1 font-light">
                            {bundle.description || `Offre spéciale à l'unité`}
                          </p>
                          {bundle.quantity > 1 && (
                            <p className="text-[11px] font-mono font-medium text-turf-green-400/80 mt-1">
                              Soit seulement {(bundle.total_price / bundle.quantity).toLocaleString('fr-FR')} FCFA par flacon !
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xl font-extrabold text-cream-50 font-display">
                          {bundle.total_price.toLocaleString('fr-FR')} <span className="text-xs">FCFA</span>
                        </p>
                        {bundle.quantity > 1 && (
                          <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">
                            {savingText}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DIRECT COD CHECKOUT FORM */}
            <div ref={formRef} className="p-6 rounded-3xl bg-dark-card border border-dark-border relative overflow-hidden shadow-2xl space-y-6">
              
              <div className="absolute top-0 right-0 p-3 bg-turf-green-500/10 rounded-bl-3xl border-l border-b border-dark-border text-turf-green-400 flex items-center gap-1.5 text-xs font-bold font-mono">
                <Clock className="w-3.5 h-3.5 animate-pulse" />
                Dernière commande il y a 8 min
              </div>

              <div>
                <h3 className="font-serif-display text-lg font-bold text-cream-100">
                  Étape 2 : Vos coordonnées de livraison
                </h3>
                <p className="text-xs text-cream-400 font-light mt-1">
                  Pas de carte de crédit requise. Remplissez le formulaire, nous vous livrons et vous payez en espèces.
                </p>
              </div>

              {orderCompleted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 rounded-2xl bg-turf-green-950/30 border border-turf-green-900/50 text-center space-y-4"
                >
                  <CheckCircle2 className="w-12 h-12 text-turf-green-400 mx-auto animate-bounce" />
                  <h4 className="font-serif-display text-xl font-bold text-cream-100">Merci pour votre commande !</h4>
                  <p className="text-xs text-cream-200 leading-relaxed max-w-sm mx-auto">
                    Votre commande <span className="font-mono font-bold text-turf-green-400">#{createdOrderRef?.id}</span> a été enregistrée avec succès. 
                    Un de nos agents va vous appeler dans quelques minutes sur le <span className="font-bold">{createdOrderRef?.customer_phone}</span> pour fixer l'heure exacte de livraison.
                  </p>
                  
                  <div className="pt-2 border-t border-dark-border/40 space-y-3">
                    <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono">
                      Redirection automatique WhatsApp en cours...
                    </p>
                    <button
                      onClick={() => setIsConfirmationModalOpen(true)}
                      className="w-full py-2.5 px-4 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Voir le résumé & les étapes suivantes
                    </button>
                    <button
                      onClick={() => navigateTo('home')}
                      className="w-full py-2.5 px-4 rounded-xl bg-dark-bg border border-dark-border text-cream-200 hover:text-turf-green-400 text-xs font-bold transition-all cursor-pointer"
                    >
                      Retourner à la boutique
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                      Votre Nom Complet <span className="text-turf-green-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Koffi Mensah"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                        Numéro de Téléphone <span className="text-turf-green-400">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="Ex: 97123456 (Bénin)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                        Ville <span className="text-turf-green-400">*</span>
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 text-sm transition-colors outline-none cursor-pointer"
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
                      Votre Quartier <span className="text-turf-green-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Fidjrossè, Cadjehoun, Kpota, Agla..."
                      value={quarter}
                      onChange={(e) => setQuarter(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                      Adresse détaillée de Livraison <span className="text-turf-green-400">*</span>
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Ex: En face de la pharmacie, maison jaune portail noir..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">
                      Notes ou indications de livraison (Optionnel)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Livrer de préférence après 14h..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none"
                    />
                  </div>

                  <div className="pt-4 space-y-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4.5 px-6 rounded-2xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-black uppercase tracking-wider text-base transition-all duration-300 shadow-xl cursor-pointer hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3 glow-green"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-dark-bg border-t-transparent rounded-full animate-spin" />
                          Traitement en cours...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          Commander & Payer à la Livraison
                        </>
                      )}
                    </button>

                    {/* WhatsApp backup secours */}
                    <button
                      type="button"
                      onClick={handleWhatsAppFallback}
                      className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 hover:border-emerald-500/40 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-600/15 font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4.5 h-4.5" />
                      Commander rapidement par WhatsApp (Secours)
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>

        </div>

        {/* SECTION: PROBLEM - AGITATION - SOLUTION (PAS) */}
        <div className="mt-28 py-16 border-t border-b border-dark-border/40 bg-dark-card/20 rounded-3xl p-8 sm:p-12 space-y-12 max-w-5xl mx-auto shadow-xl">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold font-mono tracking-widest text-turf-green-400 uppercase">
              Pourquoi l'adopter aujourd'hui ?
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold tracking-tight text-cream-100">
              La solution ultime aux problèmes de peau au Bénin
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Problème */}
            <div className="p-6.5 rounded-2xl bg-dark-card border border-dark-border/60 hover:border-red-500/20 transition-all duration-300 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-red-950/40 border border-red-900/40 text-red-400 flex items-center justify-center font-bold font-mono text-sm">
                01
              </div>
              <h3 className="font-serif-display text-lg font-bold text-red-400">Le Problème récurrent</h3>
              <p className="text-xs text-cream-300 leading-relaxed font-light">
                Sous le soleil chaud et l'humidité constante du Bénin, votre visage produit trop de sébum. Les pores se bouchent, provoquant l'apparition constante de boutons et de points noirs inesthétiques.
              </p>
            </div>

            {/* Agitation */}
            <div className="p-6.5 rounded-2xl bg-dark-card border border-dark-border/60 hover:border-amber-500/20 transition-all duration-300 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-950/40 border border-amber-900/40 text-amber-400 flex items-center justify-center font-bold font-mono text-sm">
                02
              </div>
              <h3 className="font-serif-display text-lg font-bold text-amber-400">L'Agitation destructive</h3>
              <p className="text-xs text-cream-300 leading-relaxed font-light">
                Beaucoup cèdent aux crèmes décapantes ou éclaircissantes qui agressent l'épiderme. Résultat : des brûlures, une peau affaiblie et l'apparition de taches noires d'hyperpigmentation tenaces. Vous perdez confiance en vous.
              </p>
            </div>

            {/* Solution */}
            <div className="p-6.5 rounded-2xl bg-dark-card border border-dark-border/60 hover:border-turf-green-500/30 transition-all duration-300 space-y-4 glow-green">
              <div className="w-10 h-10 rounded-xl bg-turf-green-950/40 border border-turf-green-900/40 text-turf-green-400 flex items-center justify-center font-bold font-mono text-sm">
                03
              </div>
              <h3 className="font-serif-display text-lg font-bold text-turf-green-400">Notre Solution Naturelle</h3>
              <p className="text-xs text-cream-200 leading-relaxed font-light">
                Le Sérum Impérial régule naturellement l'excès de sébum et traite les bactéries de l'acné à la racine. Sans aucun blanchiment chimique, il unifie votre teint et efface les taches sombres en restaurant la barrière cutanée.
              </p>
            </div>

          </div>
        </div>

        {/* SECTION: BEFORE & AFTER COMPARISONS */}
        {settings.beforeAfterEnabled && settings.beforeAfterItems && settings.beforeAfterItems.length > 0 && (
          <div className="mt-28 space-y-12 max-w-5xl mx-auto">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold font-mono tracking-widest text-turf-green-400 uppercase">
                Résultats Visuels Réels
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold tracking-tight text-cream-100">
                Transformations Avant / Après Utilisation
              </h2>
              <p className="text-xs text-cream-400 font-light">
                Découvrez les progrès concrets constatés par nos clientes au Bénin après seulement quelques jours d'utilisation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {settings.beforeAfterItems.map((item) => (
                <div key={item.id} className="p-6 rounded-3xl bg-dark-card border border-dark-border space-y-5 shadow-xl hover:border-turf-green-500/20 transition-all duration-300">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Before Image */}
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-dark-border bg-dark-bg group">
                      <img
                        src={item.beforeImage}
                        alt="Avant"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-mono font-bold bg-red-600/95 text-white rounded-md uppercase tracking-wider shadow-md">
                        Avant
                      </div>
                    </div>

                    {/* After Image */}
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-dark-border bg-dark-bg group">
                      <img
                        src={item.afterImage}
                        alt="Après"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-mono font-bold bg-turf-green-600/95 text-dark-bg rounded-md uppercase tracking-wider shadow-md">
                        Après
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-cream-100 font-serif-display">
                      {item.title}
                    </h4>
                    <p className="text-xs text-cream-300 font-light leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TESTIMONY CLIENT REVIEWS */}
        <div className="mt-28 space-y-10 max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-cream-100">
                Ce que nos clients du Bénin en disent
              </h3>
              <p className="text-xs text-cream-400 font-light mt-1">Avis de personnes réelles ayant commandé à Cotonou, Calavi et Porto-Novo.</p>
            </div>

            <div className="flex items-center gap-3 px-4 py-2 bg-dark-card border border-dark-border rounded-xl">
              <span className="text-sm font-bold text-cream-200">Excellent 4.9/5</span>
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonies.map((testimony) => (
              <div
                key={testimony.id}
                className="p-6 rounded-2xl bg-dark-card border border-dark-border space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-400">
                      {[...Array(testimony.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    {testimony.verified && (
                      <span className="flex items-center gap-1 text-[10px] font-mono font-medium text-turf-green-400 bg-turf-green-950/40 px-2 py-0.5 rounded-full border border-turf-green-900/30">
                        Achat vérifié
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-cream-200 leading-relaxed italic font-light">
                    "{testimony.text}"
                  </p>
                </div>

                <div className="pt-3 border-t border-dark-border/40 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-turf-green-900 text-dark-bg font-bold text-xs flex items-center justify-center">
                    {testimony.name.charAt(0)}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-cream-100">{testimony.name}</h5>
                    <p className="text-[10px] text-cream-400">{testimony.city} • {testimony.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ACCORDION FAQ */}
        <div className="mt-28 max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <HelpCircle className="w-10 h-10 text-turf-green-400 mx-auto animate-pulse" />
            <h3 className="font-serif-display text-2xl font-bold text-cream-100">Questions Fréquentes (FAQ)</h3>
            <p className="text-xs text-cream-400 font-light">Des doutes ? Nous répondons à toutes vos questions les plus courantes.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => {
              const isOpen = activeFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-dark-card border border-dark-border overflow-hidden transition-all duration-300"
                >
                  <button
                    onClick={() => setActiveFaqId(isOpen ? null : faq.id)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-cream-100 hover:text-turf-green-400 transition-colors duration-200 cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex-shrink-0"
                    >
                      <ChevronDown className="w-4 h-4 text-turf-green-400" />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-5 pb-5 pt-1 text-xs text-cream-300 leading-relaxed font-light border-t border-dark-border/40">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* MOBILE STICKY BOTTOM BUY BAR */}
      <AnimatePresence>
        {showSticky && !orderCompleted && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-dark-card/95 backdrop-blur-md border-t border-dark-border p-4 flex items-center justify-between gap-4 shadow-2xl"
          >
            <div>
              <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono font-medium">Offre sélectionnée :</p>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-lg font-black text-turf-green-400 font-display">
                  {(selectedBundle ? selectedBundle.total_price : product.price).toLocaleString('fr-FR')} FCFA
                </span>
                {product.original_price && !selectedBundle && (
                  <span className="text-[10px] text-cream-400 line-through">
                    {product.original_price.toLocaleString('fr-FR')} FCFA
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={scrollToForm}
              className="flex-grow max-w-[200px] py-3.5 px-4 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg text-xs font-black uppercase tracking-wider transition-colors shadow-lg glow-green cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ShoppingCart className="w-4 h-4 text-dark-bg" />
              Commander Vite
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <OrderConfirmationModal
        isOpen={isConfirmationModalOpen}
        onClose={() => setIsConfirmationModalOpen(false)}
        order={createdOrderRef}
        bundleName={selectedBundle ? selectedBundle.name : 'Achat unitaire'}
      />

    </div>
  );
};
