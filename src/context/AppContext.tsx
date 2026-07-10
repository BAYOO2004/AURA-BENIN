import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, BundleOption, Testimony, Order, SiteSettings, AbandonedCart } from '../types';
import { db, supabase } from '../supabase';
import { pixel } from '../utils/pixel';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedBundle?: BundleOption;
}

interface AppContextType {
  currentRoute: string;
  routeParams: Record<string, any>;
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, selectedBundle?: BundleOption) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  navigateTo: (route: string, params?: Record<string, any>) => void;
  adminUser: { email: string } | null;
  setAdminUser: (user: { email: string } | null) => void;
  products: Product[];
  refreshProducts: () => Promise<void>;
  loading: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  settings: SiteSettings;
  updateSettings: (newSettings: Partial<SiteSettings>) => void;
  abandonedCarts: AbandonedCart[];
  saveAbandonedCart: (cartDetails: Partial<AbandonedCart>) => void;
  clearAbandonedCarts: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRoute, setCurrentRoute] = useState<string>('home');
  const [routeParams, setRouteParams] = useState<Record<string, any>>({});
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('aura_cart');
        return saved ? JSON.parse(saved) : [];
      } catch (err) {
        console.warn('Error parsing aura_cart:', err);
        return [];
      }
    }
    return [];
  });
  const [adminUser, setAdminUser] = useState<{ email: string } | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('aura_admin_session');
        return saved ? JSON.parse(saved) : null;
      } catch (err) {
        console.warn('Error parsing aura_admin_session:', err);
        return null;
      }
    }
    return null;
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Theme Management
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('aura_theme') as 'light' | 'dark';
      return saved || 'light';
    }
    return 'light';
  });

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    localStorage.setItem('aura_theme', theme);
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  // Site Settings Management
  const DEFAULT_SETTINGS: SiteSettings = {
    headerBannerText: "LIVRAISON GRATUITE À COTONOU & ENVIRONS — PAIEMENT À LA LIVRAISON",
    headerBannerEnabled: true,
    whatsappNumber: "22997000000",
    timerEnabled: true,
    timerMinutes: 15,
    lowStockThreshold: 5,
    lowStockText: "Stock très limité ! Plus que {stock} flacons restants.",
    beforeAfterTitle: "Des Résultats Époustouflants en 7 Jours",
    beforeAfterDescription: "Découvrez les transformations de nos clientes à Cotonou et Calavi qui ont éliminé leurs imperfections avec notre sérum.",
    beforeAfterEnabled: true,
    beforeAfterItems: [
      {
        id: "ba-1",
        title: "Fidélia - Élimination des taches sombres",
        description: "Après 10 jours d'utilisation du Sérum Impérial, mes taches d'acné ont complètement disparu de mes joues.",
        before_image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&auto=format&fit=crop&q=60",
        after_image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop&q=60"
      },
      {
        id: "ba-2",
        title: "Mariam - Teint unifié et éclatant",
        description: "Fini l'hyperpigmentation causée par le soleil et l'excès de sébum. Ma peau respire enfin sans maquillage !",
        before_image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&auto=format&fit=crop&q=60",
        after_image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=60"
      }
    ],
    siteMainTitle: "Révélez l'Éclat Impérial de Votre Peau",
    siteMainSubtitle: "Dites adieu aux taches et imperfections avec le sérum naturel le plus plébiscité au Bénin. Une peau lisse, unifiée et lumineuse dès 7 jours.",
    siteContactTitle: "Besoin d'aide ou de conseils ?",
    siteContactDescription: "Nos conseillers beauté sont à votre écoute. Écrivez-nous pour recevoir un diagnostic personnalisé de votre type de peau."
  };

  const [settings, setSettings] = useState<SiteSettings>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('aura_settings');
        return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
      } catch (err) {
        console.warn('Error parsing aura_settings:', err);
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  const updateSettings = (newSettings: Partial<SiteSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('aura_settings', JSON.stringify(updated));
      return updated;
    });
  };

  // Abandoned Carts / Draft Tracking
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCart[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('aura_abandoned_carts');
        return saved ? JSON.parse(saved) : [];
      } catch (err) {
        console.warn('Error parsing aura_abandoned_carts:', err);
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('aura_abandoned_carts', JSON.stringify(abandonedCarts));
  }, [abandonedCarts]);

  const [sessionId] = useState<string>(() => {
    return 'cart_' + Math.random().toString(36).substring(2, 9);
  });

  const saveAbandonedCart = (cartDetails: Partial<AbandonedCart>) => {
    setAbandonedCarts(prev => {
      const existingIndex = prev.findIndex(c => c.id === sessionId);
      const nowStr = new Date().toISOString();
      
      const cartItemsMapped = cart.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: item.selectedBundle ? item.selectedBundle.total_price / item.selectedBundle.quantity : item.product.price,
        image_url: item.product.images?.[0] || '',
        bundle_name: item.selectedBundle?.name
      }));

      const totalAmount = cart.reduce((sum, item) => {
        const itemPrice = item.selectedBundle ? item.selectedBundle.total_price : item.product.price * item.quantity;
        return sum + itemPrice;
      }, 0);

      if (existingIndex > -1) {
        const updated = [...prev];
        const existing = updated[existingIndex];
        const updatedStatus = cartDetails.status || existing.status;
        
        updated[existingIndex] = {
          ...existing,
          customer_name: cartDetails.customer_name !== undefined ? cartDetails.customer_name : existing.customer_name,
          customer_phone: cartDetails.customer_phone !== undefined ? cartDetails.customer_phone : existing.customer_phone,
          city: cartDetails.city !== undefined ? cartDetails.city : existing.city,
          delivery_area: cartDetails.delivery_area !== undefined ? cartDetails.delivery_area : existing.delivery_area,
          delivery_address: cartDetails.delivery_address !== undefined ? cartDetails.delivery_address : existing.delivery_address,
          notes: cartDetails.notes !== undefined ? cartDetails.notes : existing.notes,
          items: cartItemsMapped.length > 0 ? cartItemsMapped : existing.items,
          total_amount: totalAmount > 0 ? totalAmount : existing.total_amount,
          last_active: nowStr,
          status: updatedStatus as any
        };
        return updated;
      } else {
        if (cart.length === 0 && !cartDetails.customer_name) return prev;
        
        const newCart: AbandonedCart = {
          id: sessionId,
          customer_name: cartDetails.customer_name || '',
          customer_phone: cartDetails.customer_phone || '',
          city: cartDetails.city || '',
          delivery_area: cartDetails.delivery_area || '',
          delivery_address: cartDetails.delivery_address || '',
          notes: cartDetails.notes || '',
          items: cartItemsMapped,
          total_amount: totalAmount,
          last_active: nowStr,
          status: (cartDetails.status || 'en_cours') as any
        };
        return [...prev, newCart];
      }
    });
  };

  const clearAbandonedCarts = () => {
    setAbandonedCarts([]);
  };

  // Auto-update abandoned cart when cart changes
  useEffect(() => {
    if (cart.length > 0) {
      saveAbandonedCart({});
    }
  }, [cart]);

  // Sync cart to localStorage
  useEffect(() => {
    localStorage.setItem('aura_cart', JSON.stringify(cart));
  }, [cart]);

  // Sync admin user to localStorage
  useEffect(() => {
    if (adminUser) {
      localStorage.setItem('aura_admin_session', JSON.stringify(adminUser));
    } else {
      localStorage.removeItem('aura_admin_session');
    }
  }, [adminUser]);

  // Fetch initial products
  const refreshProducts = async () => {
    setLoading(true);
    try {
      const list = await db.products.list();
      setProducts(list);
    } catch (e) {
      console.error('Failed to load products:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  // Synchronize real Supabase Auth session on mount and state change
  useEffect(() => {
    if (!supabase) return;

    const syncSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setAdminUser({ email: session.user.email || '' });
        } else {
          const isLocalSession = localStorage.getItem('aura_admin_session_is_local') === 'true';
          if (!isLocalSession) {
            setAdminUser(null);
          }
        }
      } catch (err) {
        console.error('Error fetching Supabase session:', err);
      }
    };

    syncSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setAdminUser({ email: session.user.email || '' });
      } else {
        const isLocalSession = localStorage.getItem('aura_admin_session_is_local') === 'true';
        if (!isLocalSession) {
          setAdminUser(null);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Parse location hash for routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash || '#/home';
      // Format is e.g. #/product/prod-serum or #/admin
      const parts = hash.split('/');
      const route = parts[1] || 'home';
      const paramId = parts[2];
      
      setCurrentRoute(route);
      if (paramId) {
        setRouteParams({ id: paramId });
      } else {
        setRouteParams({});
      }

      // Track PageView on route change via Meta Pixel
      pixel.pageView();
      
      // Scroll to top on navigation
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Run initially

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Navigation Helper
  const navigateTo = (route: string, params?: Record<string, any>) => {
    let hash = `#/${route}`;
    if (params && params.id) {
      hash += `/${params.id}`;
    }
    window.location.hash = hash;
  };

  // Cart operations
  const addToCart = (product: Product, quantity: number, selectedBundle?: BundleOption) => {
    setCart((prevCart) => {
      // Find if item is already in cart with same product and bundle setup
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product.id === product.id &&
          ((!item.selectedBundle && !selectedBundle) ||
            item.selectedBundle?.id === selectedBundle?.id)
      );

      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prevCart, { product, quantity, selectedBundle }];
      }
    });

    // Fire AddToCart Meta Pixel event
    pixel.addToCart({
      id: product.id,
      name: product.name,
      price: selectedBundle ? selectedBundle.total_price / selectedBundle.quantity : product.price,
      quantity: quantity
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setCart((prevCart) => {
      if (quantity <= 0) {
        return prevCart.filter((item) => item.product.id !== productId);
      }
      return prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      );
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <AppContext.Provider
      value={{
        currentRoute,
        routeParams,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        navigateTo,
        adminUser,
        setAdminUser,
        products,
        refreshProducts,
        loading,
        theme,
        toggleTheme,
        settings,
        updateSettings,
        abandonedCarts,
        saveAbandonedCart,
        clearAbandonedCarts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
