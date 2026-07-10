export interface Product {
  id: string;
  name: string;
  description: string;
  full_description?: string;
  price: number; // in FCFA
  original_price?: number; // price barré (optional)
  stock: number;
  images: string[];
  video_url?: string;
  is_active: boolean;
  benefits?: string[]; // Problème -> Solution bullet points
  usage_steps?: string[];
  created_at?: string;
}

export interface BundleOption {
  id: string;
  product_id: string;
  name: string;
  quantity: number;
  total_price: number;
  badge?: string; // "Populaire", "Meilleure offre", etc.
  description?: string;
}

export interface Testimony {
  id: string;
  product_id?: string;
  name: string;
  avatar_url?: string;
  rating: number; // 1 to 5
  text: string;
  city: string; // e.g. "Cotonou", "Porto-Novo", "Abomey-Calavi"
  date: string;
  verified: boolean;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  city: string; // "Cotonou", "Abomey-Calavi", "Porto-Novo", "Ouidah", etc.
  delivery_area: string; // Quartier
  delivery_address: string; // Adresse détaillée
  notes?: string;
  status: 'en_attente' | 'confirmee' | 'livree' | 'annulee';
  total_amount: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
  bundle_name?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface BeforeAfterItem {
  id: string;
  title: string;
  description: string;
  before_image: string;
  after_image: string;
}

export interface SiteSettings {
  headerBannerText: string;
  headerBannerEnabled: boolean;
  whatsappNumber: string;
  timerEnabled: boolean;
  timerMinutes: number;
  lowStockThreshold: number;
  lowStockText: string;
  beforeAfterTitle: string;
  beforeAfterDescription: string;
  beforeAfterEnabled: boolean;
  beforeAfterItems: BeforeAfterItem[];
  siteMainTitle: string;
  siteMainSubtitle: string;
  siteContactTitle: string;
  siteContactDescription: string;
}

export interface AbandonedCartItem {
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
  image_url?: string;
  bundle_name?: string;
}

export interface AbandonedCart {
  id: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  delivery_area: string;
  delivery_address: string;
  notes?: string;
  items: AbandonedCartItem[];
  total_amount: number;
  last_active: string;
  status: 'en_cours' | 'abandonne' | 'complete';
}

