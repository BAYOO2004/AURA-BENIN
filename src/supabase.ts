import { createClient } from '@supabase/supabase-js';
import { Product, BundleOption, Testimony, Order, OrderItem } from './types';

// Clean environment variables to handle accidental copy-paste of quotes from .env files
const cleanEnvVar = (val: any, isUrl = false): string => {
  if (!val || typeof val !== 'string') return '';
  let cleaned = val.trim();
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(1, -1);
  } else if (cleaned.startsWith("'") && cleaned.endsWith("'")) {
    cleaned = cleaned.slice(1, -1);
  }
  cleaned = cleaned.trim();
  if (isUrl) {
    // If the user mistakenly pasted the /rest/v1 URL
    if (cleaned.endsWith('/rest/v1')) {
      cleaned = cleaned.slice(0, -8);
    } else if (cleaned.endsWith('/rest/v1/')) {
      cleaned = cleaned.slice(0, -9);
    }
  }
  while (cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }
  return cleaned.trim();
};

const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const supabaseUrl = cleanEnvVar(rawUrl, true);
const supabaseAnonKey = cleanEnvVar(rawAnonKey);

// Detect if real Supabase keys are configured safely
let isSupabaseConfigured = false;
let supabaseInstance: ReturnType<typeof createClient> | null = null;

try {
  isSupabaseConfigured =
    !!supabaseUrl &&
    !!supabaseAnonKey &&
    supabaseUrl !== 'https://your-supabase-project.supabase.co' &&
    supabaseAnonKey !== 'your-supabase-anon-key' &&
    supabaseUrl !== 'https://votredomaine.supabase.co' &&
    supabaseUrl.trim() !== '' &&
    supabaseAnonKey.trim() !== '' &&
    (supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://'));

  if (isSupabaseConfigured) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
} catch (e) {
  console.error('Failed to initialize Supabase client safely:', e);
  isSupabaseConfigured = false;
  supabaseInstance = null;
}

export const supabase = supabaseInstance;

console.log(
  isSupabaseConfigured
    ? '🔌 Real Supabase Client Connected.'
    : '📦 Supabase not configured. Using LocalStorage Mock Database.'
);

// Initial Seed Data for local simulation
const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-serum-eclat",
    name: "Sérum Impérial Éclat Naturel",
    description: "Sérum anti-imperfections ultra-concentré à l'huile d'argan bio et aux extraits de plantes locales du Bénin. Élimine les taches, unifie le teint et redonne de l'éclat dès 7 jours.",
    full_description: "Formulé spécialement pour les peaux sujettes aux imperfections et à l'hyperpigmentation en milieu tropical, notre Sérum Impérial allie la richesse de l'Argan bio de première pression à des extraits botaniques locaux du Bénin rigoureusement sélectionnés. Sa texture légère pénètre instantanément sans laisser de film gras, régulant l'excès de sébum tout en hydratant en profondeur.\n\nPourquoi choisir notre sérum ?\n\n• Élimination efficace des taches sombres, cicatrices d'acné et rougeurs\n• Teint naturellement unifié, éclatant et purifié\n• Formule 100% naturelle, respectueuse des peaux sensibles, sans agents décapants\n• Conçu spécialement pour faire face à la chaleur et à l'humidité tropicale du Bénin\n\nCommandez en toute confiance : Livraison rapide et paiement sécurisé à la livraison (Cash on Delivery) partout au Bénin !",
    price: 6000,
    original_price: 12000,
    stock: 14,
    images: [
      "/src/assets/images/serum_glow_benin_1783681114840.jpg",
      "/src/assets/images/serum_texture_detail_1783681129433.jpg"
    ],
    video_url: "https://www.w3schools.com/html/mov_bbb.mp4",
    is_active: true,
    benefits: [
      "Effet anti-taches & anti-boutons puissant",
      "Éclat naturel et teint unifié en 7 jours",
      "Régulation du sébum & resserrement des pores",
      "Hydratation intense sans brillance grasse"
    ],
    usage_steps: [
      "Nettoyez soigneusement votre visage (avec notre savon recommandé de préférence).",
      "Appliquez 3 à 4 gouttes du Sérum Impérial sur le visage et le cou.",
      "Massez délicatement en mouvements circulaires de bas en haut jusqu'à pénétration.",
      "Utilisez matin et soir de façon régulière pour des résultats optimaux."
    ]
  }
];

const INITIAL_BUNDLES: BundleOption[] = [
  {
    id: "bundle-1",
    product_id: "prod-serum-eclat",
    name: "1 Flacon (Traitement d'attaque)",
    quantity: 1,
    total_price: 6000,
    badge: "",
    description: "Parfait pour essayer et tester l'efficacité sur les taches récentes."
  },
  {
    id: "bundle-2",
    product_id: "prod-serum-eclat",
    name: "2 Flacons (Traitement Recommandé - Économisez 15%)",
    quantity: 2,
    total_price: 10200, // 5100 per unit
    badge: "Populaire",
    description: "Le choix idéal pour éliminer durablement les imperfections rebelles."
  },
  {
    id: "bundle-3",
    product_id: "prod-serum-eclat",
    name: "3 Flacons (Cure Complète - Économisez 30%)",
    quantity: 3,
    total_price: 12600, // 4200 per unit
    badge: "Meilleure offre",
    description: "Cure complète pour une régénération totale et un teint parfait."
  }
];

const INITIAL_TESTIMONIES: Testimony[] = [
  {
    id: "test-1",
    product_id: "prod-serum-eclat",
    name: "Fidélia A.",
    avatar_url: "",
    rating: 5,
    text: "Franchement, j'étais sceptique au début mais après seulement une semaine d'utilisation à Cotonou, mes taches d'acné ont presque disparu. Ma peau est tellement douce ! Je recommande vivement l'offre de 2 flacons.",
    city: "Cotonou (Fidjrossè)",
    date: "Il y a 2 jours",
    verified: true
  },
  {
    id: "test-2",
    product_id: "prod-serum-eclat",
    name: "Marius K.",
    avatar_url: "",
    rating: 5,
    text: "Livraison ultra rapide à Calavi ! Le livreur m'a appelé, m'a livré à domicile et j'ai payé en espèces. Le produit est naturel et n'agresse pas la peau. Top qualité !",
    city: "Abomey-Calavi",
    date: "Il y a 5 jours",
    verified: true
  },
  {
    id: "test-3",
    product_id: "prod-serum-eclat",
    name: "Bernice T.",
    avatar_url: "",
    rating: 4,
    text: "Excellent produit pour lutter contre le sébum. Avec la chaleur de Porto-Novo, mon visage brillait toujours. Ce sérum régule bien la graisse sans assécher la peau.",
    city: "Porto-Novo",
    date: "Il y a 1 semaine",
    verified: true
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: "order-1",
    customer_name: "Jean-Pierre Houndé",
    customer_phone: "22997123456",
    city: "Cotonou",
    delivery_area: "Cadjehoun",
    delivery_address: "Près de l'Eneam, maison rose barrière noire",
    notes: "Livrer après 17h si possible s'il vous plaît.",
    status: "en_attente",
    total_amount: 10200,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString() // 4 hours ago
  },
  {
    id: "order-2",
    customer_name: "Clarisse Soglo",
    customer_phone: "22996547812",
    city: "Abomey-Calavi",
    delivery_area: "Kpota",
    delivery_address: "Juste derrière le marché Kpota",
    notes: "Appeler avant de venir.",
    status: "livree",
    total_amount: 6000,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
  }
];

const INITIAL_ORDER_ITEMS: OrderItem[] = [
  {
    id: "item-1",
    order_id: "order-1",
    product_id: "prod-serum-eclat",
    product_name: "Sérum Impérial Éclat Naturel",
    quantity: 2,
    price: 10200,
    bundle_name: "2 Flacons (Traitement Recommandé - Économisez 15%)"
  },
  {
    id: "item-2",
    order_id: "order-2",
    product_id: "prod-serum-eclat",
    product_name: "Sérum Impérial Éclat Naturel",
    quantity: 1,
    price: 6000,
    bundle_name: "1 Flacon (Traitement d'attaque)"
  }
];

// Helper to initialize local storage
const initLocalStorage = () => {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem('cod_products')) {
    localStorage.setItem('cod_products', JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem('cod_bundles')) {
    localStorage.setItem('cod_bundles', JSON.stringify(INITIAL_BUNDLES));
  }
  if (!localStorage.getItem('cod_testimonies')) {
    localStorage.setItem('cod_testimonies', JSON.stringify(INITIAL_TESTIMONIES));
  }
  if (!localStorage.getItem('cod_orders')) {
    localStorage.setItem('cod_orders', JSON.stringify(INITIAL_ORDERS));
  }
  if (!localStorage.getItem('cod_order_items')) {
    localStorage.setItem('cod_order_items', JSON.stringify(INITIAL_ORDER_ITEMS));
  }
};

initLocalStorage();

// Local Storage Helper CRUD functions
const localDb = {
  products: {
    list: () => {
      initLocalStorage();
      return JSON.parse(localStorage.getItem('cod_products') || '[]');
    },
    get: (id: string) => {
      const list = localDb.products.list();
      return list.find((p: Product) => p.id === id) || null;
    },
    create: (data: Omit<Product, 'id'>) => {
      const list = localDb.products.list();
      const newProduct = { ...data, id: 'prod-' + Math.random().toString(36).substr(2, 9) };
      list.push(newProduct);
      localStorage.setItem('cod_products', JSON.stringify(list));
      return newProduct;
    },
    update: (id: string, data: Partial<Product>) => {
      const list = localDb.products.list();
      const index = list.findIndex((p: Product) => p.id === id);
      if (index === -1) throw new Error('Product not found');
      list[index] = { ...list[index], ...data };
      localStorage.setItem('cod_products', JSON.stringify(list));
      return list[index];
    },
    delete: (id: string) => {
      const list = localDb.products.list();
      const filtered = list.filter((p: Product) => p.id !== id);
      localStorage.setItem('cod_products', JSON.stringify(filtered));
      
      // Delete associated bundles & reviews
      const bundles = localDb.bundles.listAll().filter((b: BundleOption) => b.product_id !== id);
      localStorage.setItem('cod_bundles', JSON.stringify(bundles));
      const testimonies = localDb.testimonies.listAll().filter((t: Testimony) => t.product_id !== id);
      localStorage.setItem('cod_testimonies', JSON.stringify(testimonies));
    }
  },
  bundles: {
    listAll: () => {
      initLocalStorage();
      return JSON.parse(localStorage.getItem('cod_bundles') || '[]');
    },
    listForProduct: (productId: string) => {
      return localDb.bundles.listAll().filter((b: BundleOption) => b.product_id === productId);
    },
    create: (data: Omit<BundleOption, 'id'>) => {
      const list = localDb.bundles.listAll();
      const newBundle = { ...data, id: 'bundle-' + Math.random().toString(36).substr(2, 9) };
      list.push(newBundle);
      localStorage.setItem('cod_bundles', JSON.stringify(list));
      return newBundle;
    },
    update: (id: string, data: Partial<BundleOption>) => {
      const list = localDb.bundles.listAll();
      const index = list.findIndex((b: BundleOption) => b.id === id);
      if (index === -1) throw new Error('Bundle not found');
      list[index] = { ...list[index], ...data };
      localStorage.setItem('cod_bundles', JSON.stringify(list));
      return list[index];
    },
    delete: (id: string) => {
      const list = localDb.bundles.listAll();
      const filtered = list.filter((b: BundleOption) => b.id !== id);
      localStorage.setItem('cod_bundles', JSON.stringify(filtered));
    },
    saveAll: (productId: string, bundles: BundleOption[]) => {
      const list = localDb.bundles.listAll().filter((b: BundleOption) => b.product_id !== productId);
      const updatedBundles = bundles.map(b => b.id ? b : { ...b, id: 'bundle-' + Math.random().toString(36).substr(2, 9) });
      const newList = [...list, ...updatedBundles];
      localStorage.setItem('cod_bundles', JSON.stringify(newList));
      return updatedBundles;
    }
  },
  testimonies: {
    listAll: () => {
      initLocalStorage();
      return JSON.parse(localStorage.getItem('cod_testimonies') || '[]');
    },
    listForProduct: (productId: string) => {
      return localDb.testimonies.listAll().filter((t: Testimony) => t.product_id === productId);
    },
    create: (data: Omit<Testimony, 'id'>) => {
      const list = localDb.testimonies.listAll();
      const newTestimony = {
        ...data,
        id: 'test-' + Math.random().toString(36).substr(2, 9),
        date: "À l'instant",
        verified: true
      };
      list.push(newTestimony);
      localStorage.setItem('cod_testimonies', JSON.stringify(list));
      return newTestimony;
    },
    update: (id: string, data: Partial<Testimony>) => {
      const list = localDb.testimonies.listAll();
      const index = list.findIndex((t: Testimony) => t.id === id);
      if (index === -1) throw new Error('Testimony not found');
      list[index] = { ...list[index], ...data };
      localStorage.setItem('cod_testimonies', JSON.stringify(list));
      return list[index];
    },
    delete: (id: string) => {
      const list = localDb.testimonies.listAll();
      const filtered = list.filter((t: Testimony) => t.id !== id);
      localStorage.setItem('cod_testimonies', JSON.stringify(filtered));
    }
  },
  orders: {
    list: () => {
      initLocalStorage();
      return JSON.parse(localStorage.getItem('cod_orders') || '[]');
    },
    get: (id: string) => {
      const list = localDb.orders.list();
      return list.find((o: Order) => o.id === id) || null;
    },
    create: (orderData: Omit<Order, 'id' | 'created_at'>, items: Omit<OrderItem, 'id' | 'order_id'>[]) => {
      const orders = localDb.orders.list();
      const orderId = 'order-' + Math.floor(100000 + Math.random() * 900000).toString(); // e.g. order-823456
      const newOrder: Order = {
        ...orderData,
        id: orderId,
        created_at: new Date().toISOString()
      };
      orders.push(newOrder);
      localStorage.setItem('cod_orders', JSON.stringify(orders));

      const orderItems = JSON.parse(localStorage.getItem('cod_order_items') || '[]');
      const addedItems = items.map(item => {
        const newItem: OrderItem = {
          ...item,
          id: 'item-' + Math.random().toString(36).substr(2, 9),
          order_id: orderId
        };
        orderItems.push(newItem);
        return newItem;
      });
      localStorage.setItem('cod_order_items', JSON.stringify(orderItems));

      // Decrement product stocks
      addedItems.forEach(item => {
        try {
          const product = localDb.products.get(item.product_id);
          if (product) {
            localDb.products.update(item.product_id, {
              stock: Math.max(0, product.stock - item.quantity)
            });
          }
        } catch (e) {
          console.error('Error updating stock', e);
        }
      });

      return { order: newOrder, items: addedItems };
    },
    updateStatus: (id: string, status: Order['status']) => {
      const orders = localDb.orders.list();
      const index = orders.findIndex((o: Order) => o.id === id);
      if (index === -1) throw new Error('Order not found');
      orders[index].status = status;
      localStorage.setItem('cod_orders', JSON.stringify(orders));
      return orders[index];
    },
    getItemsForOrder: (orderId: string) => {
      const items = JSON.parse(localStorage.getItem('cod_order_items') || '[]');
      return items.filter((item: OrderItem) => item.order_id === orderId);
    }
  }
};

// Database Repository Interface
export const db = {
  isMock: !isSupabaseConfigured,
  
  products: {
    list: async (): Promise<Product[]> => {
      if (!isSupabaseConfigured || !supabase) return localDb.products.list();
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) {
          console.warn('Supabase info/warning fetching products, falling back to local database:', error);
          return localDb.products.list();
        }
        return data || [];
      } catch (err) {
        console.warn('Network exception while fetching products, falling back to local database:', err);
        return localDb.products.list();
      }
    },
    get: async (id: string): Promise<Product | null> => {
      if (!isSupabaseConfigured || !supabase) return localDb.products.get(id);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();
        if (error) {
          console.warn('Supabase info/warning fetching product, falling back to local database:', error);
          return localDb.products.get(id);
        }
        return data;
      } catch (err) {
        console.warn('Network exception while fetching product, falling back to local database:', err);
        return localDb.products.get(id);
      }
    },
    create: async (data: Omit<Product, 'id'>): Promise<Product> => {
      if (!isSupabaseConfigured || !supabase) return localDb.products.create(data);
      const { data: inserted, error } = await (supabase as any)
        .from('products')
        .insert([data])
        .select()
        .single();
      if (error) throw error;
      return inserted;
    },
    update: async (id: string, data: Partial<Product>): Promise<Product> => {
      if (!isSupabaseConfigured || !supabase) return localDb.products.update(id, data);
      const { data: updated, error } = await (supabase as any)
        .from('products')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return updated;
    },
    delete: async (id: string): Promise<void> => {
      if (!isSupabaseConfigured || !supabase) return localDb.products.delete(id);
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      if (error) throw error;
    }
  },

  bundles: {
    listForProduct: async (productId: string): Promise<BundleOption[]> => {
      if (!isSupabaseConfigured || !supabase) return localDb.bundles.listForProduct(productId);
      try {
        const { data, error } = await supabase
          .from('bundle_options')
          .select('*')
          .eq('product_id', productId)
          .order('quantity', { ascending: true });
        if (error) {
          console.warn('Supabase info/warning, falling back to local bundles:', error);
          return localDb.bundles.listForProduct(productId);
        }
        return data || [];
      } catch (err) {
        console.warn('Network exception while fetching bundles, falling back to local bundles:', err);
        return localDb.bundles.listForProduct(productId);
      }
    },
    saveAll: async (productId: string, bundles: BundleOption[]): Promise<BundleOption[]> => {
      if (!isSupabaseConfigured || !supabase) return localDb.bundles.saveAll(productId, bundles);
      
      // Delete existing
      await supabase.from('bundle_options').delete().eq('product_id', productId);
      
      if (bundles.length === 0) return [];
      
      const insertData = bundles.map(({ id, ...rest }) => ({
        ...rest,
        product_id: productId
      }));

      const { data, error } = await (supabase as any)
        .from('bundle_options')
        .insert(insertData)
        .select();
      
      if (error) throw error;
      return data || [];
    }
  },

  testimonies: {
    listForProduct: async (productId: string): Promise<Testimony[]> => {
      if (!isSupabaseConfigured || !supabase) return localDb.testimonies.listForProduct(productId);
      try {
        const { data, error } = await supabase
          .from('testimonies')
          .select('*')
          .eq('product_id', productId)
          .order('created_at', { ascending: false });
        if (error) {
          console.warn('Supabase info/warning, falling back to local reviews:', error);
          return localDb.testimonies.listForProduct(productId);
        }
        return data || [];
      } catch (err) {
        console.warn('Network exception while fetching reviews, falling back to local reviews:', err);
        return localDb.testimonies.listForProduct(productId);
      }
    },
    create: async (data: Omit<Testimony, 'id'>): Promise<Testimony> => {
      if (!isSupabaseConfigured || !supabase) return localDb.testimonies.create(data);
      const { data: inserted, error } = await (supabase as any)
        .from('testimonies')
        .insert([data])
        .select()
        .single();
      if (error) throw error;
      return inserted;
    },
    delete: async (id: string): Promise<void> => {
      if (!isSupabaseConfigured || !supabase) return localDb.testimonies.delete(id);
      const { error } = await supabase
        .from('testimonies')
        .delete()
        .eq('id', id);
      if (error) throw error;
    }
  },

  orders: {
    list: async (): Promise<(Order & { items?: OrderItem[] })[]> => {
      if (!isSupabaseConfigured || !supabase) {
        const orders = localDb.orders.list();
        return orders.map((o: Order) => ({
          ...o,
          items: localDb.orders.getItemsForOrder(o.id)
        }));
      }
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false });
        if (error) {
          console.warn('Supabase info/warning, falling back to local orders:', error);
          const orders = localDb.orders.list();
          return orders.map((o: Order) => ({
            ...o,
            items: localDb.orders.getItemsForOrder(o.id)
          }));
        }
        return (data || []).map(order => ({
          ...order,
          items: order.order_items
        }));
      } catch (err) {
        console.warn('Network exception while fetching orders, falling back to local orders:', err);
        const orders = localDb.orders.list();
        return orders.map((o: Order) => ({
          ...o,
          items: localDb.orders.getItemsForOrder(o.id)
        }));
      }
    },
    create: async (
      orderData: Omit<Order, 'id' | 'created_at'>,
      items: Omit<OrderItem, 'id' | 'order_id'>[]
    ): Promise<{ order: Order; items: OrderItem[] }> => {
      if (!isSupabaseConfigured || !supabase) return localDb.orders.create(orderData, items);
      
      const { data: insertedOrder, error: orderError } = await (supabase as any)
        .from('orders')
        .insert([orderData])
        .select()
        .single();

      if (orderError || !insertedOrder) throw orderError || new Error('Order insertion failed');

      const itemsWithOrderId = items.map(item => ({
        ...item,
        order_id: insertedOrder.id
      }));

      const { data: insertedItems, error: itemsError } = await (supabase as any)
        .from('order_items')
        .insert(itemsWithOrderId)
        .select();

      if (itemsError) throw itemsError;

      // Update product stock in supabase
      for (const item of items) {
        try {
          const { data: product } = await (supabase as any).from('products').select('stock').eq('id', item.product_id).single();
          if (product) {
            await (supabase as any).from('products').update({ stock: Math.max(0, (product as any).stock - item.quantity) }).eq('id', item.product_id);
          }
        } catch (e) {
          console.error('Stock decrement fail in Supabase:', e);
        }
      }

      return {
        order: insertedOrder,
        items: insertedItems || []
      };
    },
    updateStatus: async (id: string, status: Order['status']): Promise<Order> => {
      if (!isSupabaseConfigured || !supabase) return localDb.orders.updateStatus(id, status);
      const { data: updated, error } = await (supabase as any)
        .from('orders')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return updated;
    }
  }
};
