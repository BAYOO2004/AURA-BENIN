import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { db, supabase } from '../supabase';
import { Product, Order, OrderItem, BundleOption } from '../types';
import { 
  TrendingUp, ShoppingBag, Box, Activity, LogOut, Search, Filter, 
  ChevronRight, Edit, Trash2, Plus, X, Save, Check, RefreshCw, Eye, EyeOff, Tag,
  Settings, AlertTriangle, Users, Sparkles, Clock, Phone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Authentic WhatsApp icon
const WhatsAppIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.003 2c-5.522 0-9.997 4.477-9.997 10 0 1.774.463 3.5 1.343 5.025L2 22l5.12-1.344c1.474.808 3.125 1.234 4.88 1.234 5.522 0 10-4.477 10-10s-4.478-10-10-10zm5.66 14.28c-.244.686-1.237 1.258-1.748 1.344-.457.074-.954.091-2.454-.52-1.92-.782-3.14-2.73-3.237-2.86-.091-.122-.8-.122-.8-.122-.76-.091-.76-.091-.76-.091-.152-.183-.396-.549-.396-1.006s.213-.67.274-.762c.06-.091.213-.244.274-.244h.305c.091 0 .213.03.305.244.091.244.335.823.366.884.03.06.03.122 0 .183-.03.06-.06.122-.122.183l-.152.183c-.06.06-.122.152-.06.244.152.274.67 1.097 1.433 1.768.975.884 1.8 1.158 2.073 1.28.274.122.427.091.549-.06.122-.152.549-.64.67-.853.122-.213.244-.183.427-.122.183.06 1.158.549 1.34.64.183.091.305.152.366.244.06.091.06.518-.183 1.22z" />
  </svg>
);

export const AdminDashboard: React.FC = () => {
  const { 
    adminUser, setAdminUser, navigateTo, products, refreshProducts,
    settings, updateSettings, abandonedCarts, clearAbandonedCarts 
  } = useApp();

  // Redirect if not logged in
  useEffect(() => {
    if (!adminUser) {
      navigateTo('admin-login');
    }
  }, [adminUser]);

  // Tab State
  const [activeTab, setActiveTab] = useState<'stats' | 'orders' | 'products' | 'abandoned' | 'settings'>('stats');

  // Loading state
  const [loading, setLoading] = useState(true);

  // Settings editing state
  const [siteMainTitle, setSiteMainTitle] = useState(settings?.siteMainTitle || '');
  const [siteMainSubtitle, setSiteMainSubtitle] = useState(settings?.siteMainSubtitle || '');
  const [headerBannerText, setHeaderBannerText] = useState(settings?.headerBannerText || '');
  const [headerBannerEnabled, setHeaderBannerEnabled] = useState(settings?.headerBannerEnabled !== false);
  const [timerEnabled, setTimerEnabled] = useState(settings?.timerEnabled !== false);
  const [timerMinutes, setTimerMinutes] = useState(settings?.timerMinutes || 15);
  const [lowStockThreshold, setLowStockThreshold] = useState(settings?.lowStockThreshold || 5);
  const [beforeAfterEnabled, setBeforeAfterEnabled] = useState(settings?.beforeAfterEnabled !== false);
  const [beforeAfterItems, setBeforeAfterItems] = useState(settings?.beforeAfterItems || []);

  // Form for adding/editing Before/After item
  const [newBAItem, setNewBAItem] = useState({ title: '', description: '', beforeImage: '', afterImage: '' });
  const [showBAForm, setShowBAForm] = useState(false);

  // Sync settings local state with AppContext settings
  useEffect(() => {
    if (!settings) return;
    setSiteMainTitle(settings.siteMainTitle || '');
    setSiteMainSubtitle(settings.siteMainSubtitle || '');
    setHeaderBannerText(settings.headerBannerText || '');
    setHeaderBannerEnabled(settings.headerBannerEnabled !== false);
    setTimerEnabled(settings.timerEnabled !== false);
    setTimerMinutes(settings.timerMinutes || 15);
    setLowStockThreshold(settings.lowStockThreshold || 5);
    setBeforeAfterEnabled(settings.beforeAfterEnabled !== false);
    setBeforeAfterItems(settings.beforeAfterItems || []);
  }, [settings]);

  // Core Data
  const [orders, setOrders] = useState<(Order & { items?: OrderItem[] })[]>([]);
  
  // Filtering & Searching Orders
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState<string>('');

  // Selected Order for detail view
  const [selectedOrder, setSelectedOrder] = useState<(Order & { items?: OrderItem[] }) | null>(null);

  // CRUD Product Forms State
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productBundles, setProductBundles] = useState<Partial<BundleOption>[]>([]);

  // Refresh Dashboard Data
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await refreshProducts();
      const orderList = await db.orders.list();
      setOrders(orderList);
    } catch (e) {
      console.error('Error fetching admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminUser) {
      loadDashboardData();
    }
  }, [adminUser]);

  const handleLogout = async () => {
    localStorage.removeItem('aura_admin_session_is_local');
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Error signing out of Supabase:', err);
      }
    }
    setAdminUser(null);
    navigateTo('home');
  };

  // Stats Computations
  const safeOrders = orders || [];
  const safeProducts = products || [];
  const totalOrdersCount = safeOrders.length;
  const pendingOrdersCount = safeOrders.filter(o => o && o.status === 'en_attente').length;
  const confirmedOrdersCount = safeOrders.filter(o => o && o.status === 'confirmee').length;
  const deliveredOrdersCount = safeOrders.filter(o => o && o.status === 'livree').length;
  const cancelledOrdersCount = safeOrders.filter(o => o && o.status === 'annulee').length;

  const totalDeliveredRevenue = safeOrders
    .filter(o => o && o.status === 'livree')
    .reduce((acc, o) => acc + (o.total_amount || 0), 0);

  const activeProductsCount = safeProducts.filter(p => p && p.is_active).length;

  // Status Colors Helper
  const getStatusStyle = (status: Order['status']) => {
    switch (status) {
      case 'en_attente':
        return 'bg-amber-950/40 text-amber-400 border-amber-900/30';
      case 'confirmee':
        return 'bg-blue-950/40 text-blue-400 border-blue-900/30';
      case 'livree':
        return 'bg-turf-green-950/40 text-turf-green-400 border-turf-green-900/30';
      case 'annulee':
        return 'bg-red-950/40 text-red-400 border-red-900/30';
      default:
        return 'bg-dark-bg text-cream-400 border-dark-border';
    }
  };

  const getStatusLabel = (status: Order['status']) => {
    switch (status) {
      case 'en_attente': return 'En Attente';
      case 'confirmee': return 'Confirmée';
      case 'livree': return 'Livrée';
      case 'annulee': return 'Annulée';
    }
  };

  // Change Order Status
  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    try {
      const updated = await db.orders.updateStatus(orderId, newStatus);
      
      // Update local state
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (e) {
      console.error('Status change failed', e);
      alert('Échec de la modification du statut');
    }
  };

  // CRUD: Open Product Form (Create / Edit)
  const openProductForm = async (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      // Fetch bundles for product
      const bunds = await db.bundles.listForProduct(product.id);
      setProductBundles(bunds);
    } else {
      // Setup empty product form
      setEditingProduct({
        name: '',
        description: '',
        full_description: '',
        price: 6000,
        original_price: 12000,
        stock: 20,
        images: ['/src/assets/images/serum_glow_benin_1783681114840.jpg'],
        is_active: true,
        benefits: [
          "Effet anti-taches & anti-boutons puissant",
          "Éclat naturel et teint unifié en 7 jours",
          "Régulation du sébum & resserrement des pores",
          "Hydratation intense sans brillance grasse"
        ],
        usage_steps: [
          "Nettoyez soigneusement votre visage.",
          "Appliquez 3 à 4 gouttes de Sérum.",
          "Massez délicatement jusqu'à pénétration."
        ]
      });
      // Setup standard default 3 bundles
      setProductBundles([
        { name: "1 Flacon (Traitement d'attaque)", quantity: 1, total_price: 6000, badge: "", description: "Traitement d'attaque initial." },
        { name: "2 Flacons (Recommandé - Économisez 15%)", quantity: 2, total_price: 10200, badge: "Populaire", description: "Le choix parfait pour éliminer les taches tenaces." },
        { name: "3 Flacons (Cure Complète - Économisez 30%)", quantity: 3, total_price: 12600, badge: "Meilleure offre", description: "Cure complète régénérante longue durée." }
      ]);
    }
    setIsEditingProduct(true);
  };

  // CRUD: Save Product Form
  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct.description || !editingProduct.price) {
      alert('Veuillez remplir les champs obligatoires.');
      return;
    }

    try {
      let savedProduct: Product;

      if (editingProduct.id) {
        // Update Product
        savedProduct = await db.products.update(editingProduct.id, editingProduct as Product);
      } else {
        // Create Product
        savedProduct = await db.products.create(editingProduct as Omit<Product, 'id'>);
      }

      // Save Bundles
      const finalBundles = productBundles.map(b => ({
        ...b,
        product_id: savedProduct.id
      })) as BundleOption[];
      
      await db.bundles.saveAll(savedProduct.id, finalBundles);

      // Refresh products list
      await refreshProducts();
      setIsEditingProduct(false);
      setEditingProduct(null);
      setProductBundles([]);
      alert('Produit enregistré avec succès !');
    } catch (err) {
      console.error('Error saving product:', err);
      alert("Erreur lors de l'enregistrement du produit.");
    }
  };

  // CRUD: Delete Product
  const deleteProduct = async (productId: string) => {
    if (confirm('Voulez-vous vraiment supprimer définitivement ce produit, ses offres groupées et ses avis associés ?')) {
      try {
        await db.products.delete(productId);
        await refreshProducts();
        alert('Produit supprimé.');
      } catch (e) {
        console.error('Failed delete', e);
        alert('Erreur lors de la suppression.');
      }
    }
  };

  // Order Search & Filters Implementation
  const filteredOrders = (orders || []).filter(order => {
    if (!order) return false;
    const customerName = order.customer_name || '';
    const customerPhone = order.customer_phone || '';
    const orderId = order.id || '';
    const deliveryArea = order.delivery_area || '';
    
    const matchesSearch = 
      customerName.toLowerCase().includes((orderSearch || '').toLowerCase()) ||
      customerPhone.includes(orderSearch || '') ||
      orderId.toLowerCase().includes((orderSearch || '').toLowerCase()) ||
      deliveryArea.toLowerCase().includes((orderSearch || '').toLowerCase());

    const matchesStatus = orderFilter === 'all' || order.status === orderFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-dark-bg min-h-screen flex flex-col md:flex-row bg-grain">
      
      {/* SIDE BAR RAIL */}
      <aside className="w-full md:w-64 bg-dark-card border-b md:border-b-0 md:border-r border-dark-border flex-shrink-0 flex flex-col justify-between">
        <div className="p-6 space-y-8">
          
          {/* Admin Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-turf-green-950 text-turf-green-400 flex items-center justify-center font-bold">
              OP
            </div>
            <div>
              <p className="text-xs font-mono text-turf-green-400 tracking-wider">ADMINISTRATEUR</p>
              <p className="text-sm font-bold text-cream-100 truncate max-w-[140px]">{adminUser?.email}</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'stats'
                  ? 'bg-turf-green-950/40 text-turf-green-400 border border-turf-green-900/30'
                  : 'text-cream-300 hover:bg-dark-bg hover:text-turf-green-400'
              }`}
            >
              <Activity className="w-4 h-4" />
              Vue d'Ensemble
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-turf-green-950/40 text-turf-green-400 border border-turf-green-900/30'
                  : 'text-cream-300 hover:bg-dark-bg hover:text-turf-green-400'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Commandes ({orders.filter(o => o.status === 'en_attente').length})
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-turf-green-950/40 text-turf-green-400 border border-turf-green-900/30'
                  : 'text-cream-300 hover:bg-dark-bg hover:text-turf-green-400'
              }`}
            >
              <Box className="w-4 h-4" />
              Catalogue Produits
            </button>

            <button
              onClick={() => setActiveTab('abandoned')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'abandoned'
                  ? 'bg-turf-green-950/40 text-turf-green-400 border border-turf-green-900/30'
                  : 'text-cream-300 hover:bg-dark-bg hover:text-turf-green-400'
              }`}
            >
              <Users className="w-4 h-4" />
              Paniers Abandonnés ({abandonedCarts.filter(c => c.status === 'en_attente').length})
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-turf-green-950/40 text-turf-green-400 border border-turf-green-900/30'
                  : 'text-cream-300 hover:bg-dark-bg hover:text-turf-green-400'
              }`}
            >
              <Settings className="w-4 h-4" />
              Configuration Site
            </button>
          </nav>

        </div>

        {/* Bottom controls */}
        <div className="p-6 border-t border-dark-border/60 space-y-4">
          <button
            onClick={() => navigateTo('home')}
            className="w-full py-2.5 px-4 bg-dark-bg border border-dark-border rounded-xl text-xs font-bold text-cream-200 hover:text-turf-green-400 transition-colors text-center cursor-pointer"
          >
            Aller sur la boutique
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-red-950/20 border border-red-900/30 hover:bg-red-900 hover:text-cream-50 rounded-xl text-xs font-bold text-red-400 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* MAIN PANEL CONTENT */}
      <main className="flex-grow p-6 sm:p-8 lg:p-10 overflow-y-auto max-h-screen">
        
        {/* Loading overlay */}
        {loading && (
          <div className="flex items-center gap-2.5 py-3 text-xs text-turf-green-400 font-mono">
            <RefreshCw className="w-4 h-4 animate-spin" />
            Actualisation des données de l'application...
          </div>
        )}

        {/* TAB 1: OVERVIEW / STATS */}
        {activeTab === 'stats' && (
          <div className="space-y-10">
            <div>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-cream-100">Vue d'Ensemble de votre Activité</h1>
              <p className="text-xs text-cream-400 mt-1">Vos indicateurs de vente clés et les dernières commandes COD au Bénin.</p>
            </div>

            {/* KPI Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Revenue */}
              <div className="p-6 rounded-2xl bg-dark-card border border-dark-border space-y-3 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-medium text-cream-400">CHIFFRE D'AFFAIRES LIVRÉ</span>
                  <div className="p-2 bg-turf-green-950/40 text-turf-green-400 rounded-lg">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold font-display text-turf-green-400">
                  {totalDeliveredRevenue.toLocaleString('fr-FR')} <span className="text-sm font-black">FCFA</span>
                </p>
                <p className="text-[10px] text-cream-400 font-light">Calculé sur {deliveredOrdersCount} commandes livrées</p>
              </div>

              {/* Total Orders */}
              <div className="p-6 rounded-2xl bg-dark-card border border-dark-border space-y-3 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-medium text-cream-400">COMMANDES ENREGISTRÉES</span>
                  <div className="p-2 bg-cream-900/40 text-cream-100 rounded-lg">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold font-display text-cream-50">
                  {totalOrdersCount}
                </p>
                <p className="text-[10px] text-cream-400 font-light">En attente : {pendingOrdersCount} | Confirmées : {confirmedOrdersCount}</p>
              </div>

              {/* Pending Orders Alert */}
              <div className="p-6 rounded-2xl bg-dark-card border border-dark-border space-y-3 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-medium text-cream-400">COMMANDES EN ATTENTE</span>
                  <div className="p-2 bg-amber-950/40 text-amber-400 rounded-lg">
                    <Activity className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold font-display text-amber-400">
                  {pendingOrdersCount}
                </p>
                <p className="text-[10px] text-cream-400 font-light">À confirmer et livrer en urgence !</p>
              </div>

              {/* Active Products */}
              <div className="p-6 rounded-2xl bg-dark-card border border-dark-border space-y-3 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-medium text-cream-400">PRODUITS ACTIFS</span>
                  <div className="p-2 bg-blue-950/40 text-blue-400 rounded-lg">
                    <Box className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold font-display text-blue-400">
                  {activeProductsCount}
                </p>
                <p className="text-[10px] text-cream-400 font-light">Sur un total de {products.length} produits créés</p>
              </div>
            </div>

            {/* Quick overview of latest orders */}
            <div className="bg-dark-card border border-dark-border rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-lg font-bold text-cream-100">Commandes Récentes</h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-bold text-turf-green-400 hover:text-turf-green-300 flex items-center gap-1 cursor-pointer"
                >
                  Voir tout
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-dark-border/40 text-[10px] font-mono uppercase tracking-wider text-cream-400">
                      <th className="pb-3.5 pl-2 font-medium">ID</th>
                      <th className="pb-3.5 font-medium">Client</th>
                      <th className="pb-3.5 font-medium">Quartier</th>
                      <th className="pb-3.5 font-medium">Total</th>
                      <th className="pb-3.5 font-medium">Statut</th>
                      <th className="pb-3.5 pr-2 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-border/40 text-xs text-cream-200">
                    {orders.slice(0, 5).map((order) => (
                      <tr
                        key={order.id}
                        onClick={() => {
                          setSelectedOrder(order);
                          setActiveTab('orders');
                        }}
                        className="hover:bg-dark-bg/40 cursor-pointer transition-colors"
                      >
                        <td className="py-4 pl-2 font-mono font-medium text-turf-green-400">#{order.id}</td>
                        <td className="py-4 font-bold text-cream-100">{order.customer_name}</td>
                        <td className="py-4">{order.delivery_area}, {order.city}</td>
                        <td className="py-4 font-bold font-mono">{order.total_amount.toLocaleString('fr-FR')} FCFA</td>
                        <td className="py-4">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getStatusStyle(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                        <td className="py-4 pr-2 font-light text-cream-400">
                          {new Date(order.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-cream-400 font-light">
                          Aucune commande enregistrée pour le moment.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: DETAILED ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif-display text-2xl font-bold text-cream-100">Gestion des Commandes</h1>
                <p className="text-xs text-cream-400 mt-1">Gérez le statut des commandes Cash on Delivery, appelez vos clients et planifiez la livraison.</p>
              </div>

              {/* Order quick statistics strip */}
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded bg-amber-950/20 text-amber-400 border border-amber-900/30 text-[10px] font-mono font-bold">En Attente: {pendingOrdersCount}</span>
                <span className="px-2.5 py-1 rounded bg-blue-950/20 text-blue-400 border border-blue-900/30 text-[10px] font-mono font-bold">Confirmées: {confirmedOrdersCount}</span>
                <span className="px-2.5 py-1 rounded bg-turf-green-950/20 text-turf-green-400 border border-turf-green-900/30 text-[10px] font-mono font-bold">Livrées: {deliveredOrdersCount}</span>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Search input */}
              <div className="relative md:col-span-7">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-cream-800">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Rechercher par nom, téléphone, quartier, ID..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-dark-card border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-xs outline-none transition-colors"
                />
              </div>

              {/* Status filter selector */}
              <div className="relative md:col-span-5 flex items-center gap-2 bg-dark-card border border-dark-border px-3 rounded-xl">
                <Filter className="w-4 h-4 text-cream-800" />
                <select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                  className="w-full py-3 bg-transparent text-cream-100 text-xs outline-none cursor-pointer"
                >
                  <option value="all" className="bg-dark-card">Filtrer par Statut (Tout)</option>
                  <option value="en_attente" className="bg-dark-card">⏳ En attente</option>
                  <option value="confirmee" className="bg-dark-card">📞 Confirmées</option>
                  <option value="livree" className="bg-dark-card">✅ Livrées</option>
                  <option value="annulee" className="bg-dark-card">❌ Annulées</option>
                </select>
              </div>
            </div>

            {/* Master-Detail Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Master: Orders List */}
              <div className="lg:col-span-7 bg-dark-card border border-dark-border rounded-3xl p-5 shadow-xl space-y-4 max-h-[600px] overflow-y-auto">
                <h3 className="font-serif-display text-sm font-bold text-cream-100 uppercase tracking-widest font-mono">
                  Liste des commandes ({filteredOrders.length})
                </h3>

                <div className="space-y-2">
                  {filteredOrders.map((order) => {
                    const isSelected = selectedOrder?.id === order.id;
                    return (
                      <div
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                          isSelected
                            ? 'border-turf-green-500 bg-turf-green-950/15'
                            : 'border-dark-border/60 bg-dark-card/60 hover:border-dark-border'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-turf-green-400">#{order.id}</span>
                            <span className="text-[10px] text-cream-400 font-light">
                              {new Date(order.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <p className="text-sm font-bold text-cream-100 mt-1">{order.customer_name}</p>
                          <p className="text-xs text-cream-300 font-light mt-0.5 truncate max-w-[250px]">
                            📍 {order.delivery_area}, {order.city}
                          </p>
                        </div>

                        <div className="text-right flex flex-col items-end gap-1.5">
                          <p className="text-sm font-extrabold text-cream-100 font-mono">
                            {order.total_amount.toLocaleString('fr-FR')} FCFA
                          </p>
                          
                          <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${getStatusStyle(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {filteredOrders.length === 0 && (
                    <div className="text-center py-12 text-cream-400 font-light text-xs">
                      Aucune commande ne correspond aux critères de recherche.
                    </div>
                  )}
                </div>
              </div>

              {/* Detail: Order Selected View */}
              <div className="lg:col-span-5 bg-dark-card border border-dark-border rounded-3xl p-6 shadow-xl">
                {selectedOrder ? (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-start border-b border-dark-border pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-turf-green-400">Ref: #{selectedOrder.id}</span>
                          <span className="text-[10px] text-cream-400 font-light">
                            {new Date(selectedOrder.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <h3 className="font-serif-display text-lg font-bold text-cream-100 mt-1">Détails de l'Ordre</h3>
                      </div>
                      
                      <button
                        onClick={() => setSelectedOrder(null)}
                        className="p-1 hover:bg-dark-bg/80 text-cream-400 hover:text-cream-50 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Client info & phone trigger */}
                    <div className="space-y-3 p-4 bg-dark-bg/60 border border-dark-border/60 rounded-2xl">
                      <div>
                        <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono">Nom du Client :</p>
                        <p className="text-sm font-bold text-cream-50 mt-0.5">{selectedOrder.customer_name}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono">Téléphone :</p>
                          <a
                            href={`tel:${selectedOrder.customer_phone}`}
                            className="text-xs font-bold text-turf-green-400 hover:underline block mt-0.5"
                          >
                            📞 {selectedOrder.customer_phone}
                          </a>
                        </div>
                        <div>
                          <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono">Ville :</p>
                          <p className="text-xs font-bold text-cream-50 mt-0.5">{selectedOrder.city}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono font-medium">Adresse & Quartier :</p>
                        <p className="text-xs text-cream-200 font-light mt-0.5">
                          Quartier: <span className="font-semibold text-cream-100">{selectedOrder.delivery_area}</span><br />
                          {selectedOrder.delivery_address}
                        </p>
                      </div>

                      {selectedOrder.notes && (
                        <div>
                          <p className="text-[10px] text-amber-400 uppercase tracking-widest font-mono">Notes Client :</p>
                          <p className="text-xs text-amber-200/80 italic font-light mt-0.5">
                            "{selectedOrder.notes}"
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Items detail list */}
                    <div className="space-y-2.5">
                      <p className="text-[10px] text-cream-400 uppercase tracking-widest font-mono font-medium">Articles Commandés :</p>
                      <div className="divide-y divide-dark-border/40 p-4 bg-dark-bg/30 border border-dark-border/40 rounded-2xl">
                        {selectedOrder.items?.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center py-2 first:pt-0 last:pb-0">
                            <div>
                              <p className="text-xs font-bold text-cream-100">{item.product_name}</p>
                              <p className="text-[10px] text-cream-400 mt-0.5">Qté: {item.quantity} | {item.bundle_name}</p>
                            </div>
                            <span className="text-xs font-bold font-mono text-cream-200">
                              {item.price.toLocaleString('fr-FR')} FCFA
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Total summary */}
                    <div className="flex justify-between items-baseline p-4 bg-turf-green-950/10 border border-turf-green-900/30 rounded-2xl">
                      <span className="text-xs font-bold text-cream-200">Montant total COD :</span>
                      <span className="text-lg font-black text-turf-green-400 font-display">
                        {selectedOrder.total_amount.toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>

                    {/* Status Actions selection dropdown */}
                    <div className="space-y-2">
                      <label className="block text-[10px] text-cream-400 uppercase tracking-widest font-mono font-bold">
                        Modifier le Statut de la commande
                      </label>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleStatusChange(selectedOrder.id, 'en_attente')}
                          className={`py-2 px-3 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                            selectedOrder.status === 'en_attente'
                              ? 'bg-amber-950 text-amber-400 border-amber-500'
                              : 'bg-dark-bg border-dark-border text-cream-400 hover:border-amber-900/40'
                          }`}
                        >
                          En Attente
                        </button>
                        
                        <button
                          onClick={() => handleStatusChange(selectedOrder.id, 'confirmee')}
                          className={`py-2 px-3 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                            selectedOrder.status === 'confirmee'
                              ? 'bg-blue-950 text-blue-400 border-blue-500'
                              : 'bg-dark-bg border-dark-border text-cream-400 hover:border-blue-900/40'
                          }`}
                        >
                          Confirmée
                        </button>

                        <button
                          onClick={() => handleStatusChange(selectedOrder.id, 'livree')}
                          className={`py-2 px-3 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                            selectedOrder.status === 'livree'
                              ? 'bg-turf-green-950 text-turf-green-400 border-turf-green-500 shadow-md'
                              : 'bg-dark-bg border-dark-border text-cream-400 hover:border-turf-green-900/40'
                          }`}
                        >
                          Livrée
                        </button>

                        <button
                          onClick={() => handleStatusChange(selectedOrder.id, 'annulee')}
                          className={`py-2 px-3 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                            selectedOrder.status === 'annulee'
                              ? 'bg-red-950 text-red-400 border-red-500'
                              : 'bg-dark-bg border-dark-border text-cream-400 hover:border-red-900/40'
                          }`}
                        >
                          Annulée
                        </button>
                      </div>
                    </div>

                    {/* WhatsApp prefilled contact redirect backup client button */}
                    <a
                      href={`https://wa.me/${selectedOrder.customer_phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-dark-bg font-bold text-center rounded-xl text-xs uppercase tracking-wider transition-colors"
                    >
                      💬 Contacter le Client sur WhatsApp
                    </a>

                  </div>
                ) : (
                  <div className="text-center py-20 text-cream-400 font-light text-xs">
                    Sélectionnez une commande dans la liste pour afficher ses détails, planifier la livraison et mettre à jour son statut.
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: PRODUCTS CRUD */}
        {activeTab === 'products' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif-display text-2xl font-bold text-cream-100">Catalogue & Offres</h1>
                <p className="text-xs text-cream-400 mt-1">Créez des fiches produits optimisées conversion, modifiez les stocks et fixez les grilles de réductions d'offres groupées.</p>
              </div>

              <button
                onClick={() => openProductForm()}
                className="px-5 py-3 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-extrabold text-xs uppercase tracking-wider transition-colors shadow-lg flex items-center gap-2 cursor-pointer glow-green"
              >
                <Plus className="w-4 h-4" />
                Nouveau Produit
              </button>
            </div>

            {/* Editing Product Overlay Modal */}
            <AnimatePresence>
              {isEditingProduct && editingProduct && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center"
                >
                  <motion.div
                    initial={{ scale: 0.95, y: 15 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 15 }}
                    className="bg-dark-card border border-dark-border w-full max-w-3xl rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative"
                  >
                    {/* Close modal */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProduct(false);
                        setEditingProduct(null);
                        setProductBundles([]);
                      }}
                      className="absolute top-6 right-6 p-1 text-cream-400 hover:text-cream-50"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <div>
                      <h2 className="font-serif-display text-xl font-bold text-cream-100">
                        {editingProduct.id ? 'Modifier la Fiche Produit' : 'Créer une Fiche Produit'}
                      </h2>
                      <p className="text-xs text-cream-400 mt-1">Remplissez les détails et les tarifs du produit.</p>
                    </div>

                    <form onSubmit={saveProduct} className="space-y-6">
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">Nom du Produit</label>
                          <input
                            type="text"
                            required
                            value={editingProduct.name}
                            onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                            placeholder="Ex: Sérum Impérial Éclat Naturel"
                            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-cream-100 text-sm outline-none focus:border-turf-green-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">Stock disponible</label>
                          <input
                            type="number"
                            required
                            min={0}
                            value={editingProduct.stock}
                            onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                            placeholder="Ex: 20"
                            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-cream-100 text-sm outline-none focus:border-turf-green-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">Prix Unitaire (FCFA)</label>
                          <input
                            type="number"
                            required
                            min={0}
                            value={editingProduct.price}
                            onChange={(e) => setEditingProduct({ ...editingProduct, price: parseInt(e.target.value) || 0 })}
                            placeholder="Ex: 6000"
                            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-cream-100 text-sm outline-none focus:border-turf-green-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">Prix Barré / Initial (FCFA)</label>
                          <input
                            type="number"
                            min={0}
                            value={editingProduct.original_price || ''}
                            onChange={(e) => setEditingProduct({ ...editingProduct, original_price: parseInt(e.target.value) || undefined })}
                            placeholder="Ex: 12000"
                            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-cream-100 text-sm outline-none focus:border-turf-green-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">Image URL (Principale)</label>
                        <input
                          type="text"
                          required
                          value={editingProduct.images?.[0] || ''}
                          onChange={(e) => {
                            const newImgs = [...(editingProduct.images || [])];
                            newImgs[0] = e.target.value;
                            setEditingProduct({ ...editingProduct, images: newImgs });
                          }}
                          placeholder="Collez l'URL de l'image du produit"
                          className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-cream-100 text-sm outline-none focus:border-turf-green-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">Description courte (Accroche catalogue)</label>
                        <input
                          type="text"
                          required
                          value={editingProduct.description}
                          onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                          placeholder="Sérum bio anti-taches puissant pour peaux sensibles..."
                          className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-cream-100 text-sm outline-none focus:border-turf-green-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1">Description longue (Copywriting structuré)</label>
                        <textarea
                          rows={4}
                          value={editingProduct.full_description || ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, full_description: e.target.value })}
                          placeholder="Rédigez les arguments de vente clés pour l'affichage de la fiche produit..."
                          className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-cream-100 text-sm outline-none focus:border-turf-green-500 resize-none"
                        />
                      </div>

                      {/* BUNDLE PACKAGES CONFIG */}
                      <div className="space-y-3 pt-2">
                        <label className="block text-xs font-bold uppercase text-cream-300 font-mono flex items-center gap-1.5">
                          <Tag className="w-4 h-4 text-turf-green-400" />
                          Configuration des Offres Groupées (Bundles)
                        </label>
                        
                        <div className="space-y-3 bg-dark-bg/60 p-4 rounded-2xl border border-dark-border/60">
                          {productBundles.map((bundle, index) => (
                            <div key={index} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
                              <div className="sm:col-span-1.5 font-bold text-xs text-cream-100 font-mono">
                                Pack {index + 1} ({bundle.quantity} unité{bundle.quantity && bundle.quantity > 1 ? 's' : ''})
                              </div>
                              <div className="sm:col-span-1.5">
                                <input
                                  type="text"
                                  placeholder="Nom du pack"
                                  value={bundle.name || ''}
                                  onChange={(e) => {
                                    const updated = [...productBundles];
                                    updated[index].name = e.target.value;
                                    setProductBundles(updated);
                                  }}
                                  className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-cream-100 text-xs"
                                />
                              </div>
                              <div>
                                <input
                                  type="number"
                                  placeholder="Prix Total (FCFA)"
                                  value={bundle.total_price || ''}
                                  onChange={(e) => {
                                    const updated = [...productBundles];
                                    updated[index].total_price = parseInt(e.target.value) || 0;
                                    setProductBundles(updated);
                                  }}
                                  className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-cream-100 text-xs font-mono"
                                />
                              </div>
                              <div>
                                <input
                                  type="text"
                                  placeholder="Badge (ex: Populaire)"
                                  value={bundle.badge || ''}
                                  onChange={(e) => {
                                    const updated = [...productBundles];
                                    updated[index].badge = e.target.value;
                                    setProductBundles(updated);
                                  }}
                                  className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-cream-100 text-xs"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Active Status toggler */}
                      <div className="flex items-center justify-between p-4 bg-dark-bg/40 border border-dark-border/40 rounded-2xl">
                        <div>
                          <p className="text-xs font-bold text-cream-100">Statut de visibilité</p>
                          <p className="text-[10px] text-cream-400">Rendre le produit visible ou invisible dans le catalogue public.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingProduct({ ...editingProduct, is_active: !editingProduct.is_active })}
                          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                            editingProduct.is_active
                              ? 'bg-turf-green-950 text-turf-green-400 border border-turf-green-500/55'
                              : 'bg-red-950/20 text-red-400 border border-red-900/30'
                          }`}
                        >
                          {editingProduct.is_active ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              Actif (Visible)
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              Masqué (Invisible)
                            </>
                          )}
                        </button>
                      </div>

                      <div className="pt-4 flex justify-end gap-3 border-t border-dark-border/40">
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingProduct(false);
                            setEditingProduct(null);
                            setProductBundles([]);
                          }}
                          className="px-5 py-3 rounded-xl bg-dark-bg border border-dark-border text-xs font-bold text-cream-300 hover:text-cream-50"
                        >
                          Annuler
                        </button>
                        
                        <button
                          type="submit"
                          className="px-6 py-3 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-black uppercase tracking-wider text-xs shadow-lg flex items-center gap-2 cursor-pointer glow-green"
                        >
                          <Save className="w-4 h-4" />
                          Enregistrer
                        </button>
                      </div>

                    </form>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Products List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-dark-card border border-dark-border rounded-2xl p-5 flex items-start justify-between gap-5 shadow-lg relative"
                >
                  <div className="flex gap-4">
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 object-cover rounded-xl bg-dark-bg"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif-display text-sm font-bold text-cream-100">{prod.name}</h3>
                        <span className={`px-2 py-0.2 text-[9px] font-bold rounded ${
                          prod.is_active ? 'bg-turf-green-950 text-turf-green-400 border border-turf-green-800' : 'bg-red-950/20 text-red-400 border border-red-900/30'
                        }`}>
                          {prod.is_active ? 'Actif' : 'Masqué'}
                        </span>
                      </div>
                      
                      <p className="text-xs text-cream-400 font-light line-clamp-1">{prod.description}</p>
                      
                      <div className="flex gap-3 text-[11px] font-mono text-cream-300 pt-1">
                        <span className="font-bold text-turf-green-400">{prod.price.toLocaleString('fr-FR')} FCFA</span>
                        <span>•</span>
                        <span>Stock: <span className="font-bold text-cream-100">{prod.stock}</span></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openProductForm(prod)}
                      className="p-2 hover:bg-dark-bg/60 text-cream-400 hover:text-turf-green-400 rounded-xl transition-colors cursor-pointer"
                      title="Modifier"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => deleteProduct(prod.id)}
                      className="p-2 hover:bg-dark-bg/60 text-cream-400 hover:text-red-400 rounded-xl transition-colors cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB 4: ABANDONED CARTS */}
        {activeTab === 'abandoned' && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-cream-100">Suivi des Paniers Abandonnés</h1>
                <p className="text-xs text-cream-400 mt-1">
                  Retrouvez les clientes qui ont commencé à remplir le formulaire de livraison mais n'ont pas cliqué sur le bouton de commande final.
                </p>
              </div>

              {abandonedCarts.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm('Voulez-vous vraiment vider tout l\'historique des paniers abandonnés ?')) {
                      clearAbandonedCarts();
                    }
                  }}
                  className="px-4 py-2 bg-red-950/20 border border-red-900/30 hover:bg-red-900 text-red-400 hover:text-cream-50 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Vider l'historique
                </button>
              )}
            </div>

            {abandonedCarts.length === 0 ? (
              <div className="p-12 text-center border border-dark-border/40 rounded-3xl bg-dark-card/20 space-y-3">
                <AlertTriangle className="w-10 h-10 text-amber-500/60 mx-auto" />
                <h3 className="text-sm font-bold text-cream-100">Aucun panier abandonné pour le moment</h3>
                <p className="text-xs text-cream-400 max-w-sm mx-auto font-light">
                  Dès qu'un client commencera à remplir ses coordonnées de livraison sans finaliser, ses coordonnées s'afficheront ici en temps réel pour vous permettre de le relancer.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {abandonedCarts
                  .slice()
                  .reverse()
                  .map((cart) => {
                    const isPending = cart.status === 'en_attente';
                    const item = cart.items?.[0];
                    
                    const handleWhatsAppRelance = () => {
                      const cleanPhone = cart.customer_phone.replace(/\D/g, '');
                      const finalPhone = cleanPhone.startsWith('229') ? cleanPhone : '229' + cleanPhone;
                      const prodName = item?.product_name || 'Sérum Impérial';
                      const messageText = `Bonjour ${cart.customer_name} ! 😊 Nous avons remarqué que vous étiez sur le point de commander notre ${prodName} sur Aura Bénin, mais la commande n'a pas pu être finalisée.\n\nSouhaitez-vous que nous validions votre livraison pour vous ? Nous livrons gratuitement à Cotonou et Calavi avec paiement à la livraison. Faites-nous savoir si vous avez des questions. Merci !`;
                      window.open(`https://wa.me/${finalPhone}?text=${encodeURIComponent(messageText)}`, '_blank');
                    };

                    return (
                      <div
                        key={cart.id}
                        className={`p-6 rounded-2xl bg-dark-card border transition-all ${
                          isPending ? 'border-amber-500/20 shadow-amber-950/5' : 'border-dark-border'
                        } flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6`}
                      >
                        <div className="space-y-4 w-full lg:max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-[10px] font-mono text-cream-400">
                              {new Date(cart.date).toLocaleDateString('fr-FR')} à {new Date(cart.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            
                            {isPending ? (
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase bg-amber-950/40 text-amber-500 border border-amber-900/30 animate-pulse">
                                Prospect Suspendu (À Relancer)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase bg-turf-green-950/40 text-turf-green-400 border border-turf-green-900/30">
                                Commande Validée avec Succès
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <h3 className="text-sm font-bold text-cream-100 flex items-center gap-1.5">
                                {cart.customer_name || 'Client Anonyme'}
                              </h3>
                              <p className="text-xs text-cream-300 font-mono">
                                Tél: <a href={`tel:${cart.customer_phone}`} className="hover:underline text-turf-green-400">{cart.customer_phone || 'Non renseigné'}</a>
                              </p>
                              <p className="text-xs text-cream-400 font-light leading-relaxed">
                                Ville: <span className="text-cream-200 font-medium">{cart.city}</span> • Quartier: <span className="text-cream-200 font-medium">{cart.delivery_area || 'Non renseigné'}</span>
                              </p>
                              {cart.delivery_address && (
                                <p className="text-xs text-cream-400 italic">
                                  Adresse: {cart.delivery_address}
                                </p>
                              )}
                              {cart.notes && (
                                <p className="text-xs text-red-400 bg-red-950/20 border border-red-900/30 px-3 py-1 rounded-lg">
                                  Note: {cart.notes}
                                </p>
                              )}
                            </div>

                            <div className="p-3 bg-dark-bg/60 border border-dark-border/40 rounded-xl space-y-1">
                              <p className="text-[10px] font-mono text-cream-400 uppercase tracking-wider">PRODUIT SÉLECTIONNÉ :</p>
                              <p className="text-xs font-bold text-cream-100">{item?.product_name || 'Sérum Aura'}</p>
                              <p className="text-xs text-turf-green-400 font-mono font-medium">{item?.price.toLocaleString('fr-FR')} FCFA ({item?.bundle_name || 'Unitaire'})</p>
                              <p className="text-[10px] text-cream-400">Quantité : {item?.quantity || 1}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex lg:flex-col gap-2 w-full lg:w-auto flex-shrink-0">
                          {isPending && (
                            <button
                              onClick={handleWhatsAppRelance}
                              className="flex-grow lg:flex-grow-0 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer shadow-lg shadow-emerald-950/20"
                            >
                              <WhatsAppIcon className="w-4.5 h-4.5" />
                              Relancer sur WhatsApp
                            </button>
                          )}
                          
                          <a
                            href={`tel:${cart.customer_phone}`}
                            className="flex-grow lg:flex-grow-0 flex items-center justify-center gap-2 px-4 py-3 bg-dark-bg border border-dark-border hover:border-turf-green-500/30 text-cream-300 hover:text-turf-green-400 rounded-xl text-xs font-bold transition-all cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            Appeler Directement
                          </a>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SITE CONFIGURATION */}
        {activeTab === 'settings' && (
          <div className="space-y-10 max-w-4xl">
            <div>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-cream-100">Configuration Générale du Site</h1>
              <p className="text-xs text-cream-400 mt-1">
                Gérez en direct les textes officiels du site, les bandeaux de livraison, le stock psychologique d'urgence et les photos Avant / Après.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateSettings({
                  siteMainTitle,
                  siteMainSubtitle,
                  headerBannerText,
                  headerBannerEnabled,
                  timerEnabled,
                  timerMinutes,
                  lowStockThreshold,
                  beforeAfterEnabled,
                  beforeAfterItems
                });
                alert('Toutes les modifications du site ont été enregistrées avec succès !');
              }}
              className="space-y-8"
            >
              {/* SECTION: TEXTES DE BASE */}
              <div className="p-6.5 rounded-2xl bg-dark-card border border-dark-border space-y-6">
                <h3 className="text-sm font-bold text-cream-100 border-b border-dark-border/40 pb-3 flex items-center gap-2 font-mono uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-turf-green-400" />
                  Identité de la Boutique
                </h3>

                <div className="grid grid-cols-1 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1.5">
                      Titre Principal du Site
                    </label>
                    <input
                      type="text"
                      value={siteMainTitle}
                      onChange={(e) => setSiteMainTitle(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1.5">
                      Sous-titre / Slogan de la Boutique
                    </label>
                    <textarea
                      rows={2}
                      value={siteMainSubtitle}
                      onChange={(e) => setSiteMainSubtitle(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: LIVRAISON BANNER */}
              <div className="p-6.5 rounded-2xl bg-dark-card border border-dark-border space-y-6">
                <div className="flex items-center justify-between border-b border-dark-border/40 pb-3">
                  <h3 className="text-sm font-bold text-cream-100 flex items-center gap-2 font-mono uppercase tracking-wider">
                    <TrendingUp className="w-4 h-4 text-turf-green-400" />
                    Bandeau de Livraison Défilant (Header)
                  </h3>
                  
                  <button
                    type="button"
                    onClick={() => setHeaderBannerEnabled(!headerBannerEnabled)}
                    className={`px-3 py-1 rounded text-[10px] font-bold font-mono transition-all ${
                      headerBannerEnabled 
                        ? 'bg-turf-green-950 text-turf-green-400 border border-turf-green-800' 
                        : 'bg-red-950/20 text-red-400 border border-red-900/30'
                    }`}
                  >
                    {headerBannerEnabled ? 'AFFICHÉ' : 'MASQUÉ'}
                  </button>
                </div>

                {headerBannerEnabled && (
                  <div>
                    <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1.5">
                      Texte du Bandeau de Livraison (ex: Livraison gratuite à Cotonou...)
                    </label>
                    <input
                      type="text"
                      value={headerBannerText}
                      onChange={(e) => setHeaderBannerText(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 placeholder-cream-800 text-sm transition-colors outline-none"
                    />
                  </div>
                )}
              </div>

              {/* SECTION: SCARCITY AND URGENCY */}
              <div className="p-6.5 rounded-2xl bg-dark-card border border-dark-border space-y-6">
                <h3 className="text-sm font-bold text-cream-100 border-b border-dark-border/40 pb-3 flex items-center gap-2 font-mono uppercase tracking-wider">
                  <Clock className="w-4 h-4 text-amber-500" />
                  Urgence & Rareté Psychologique
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Countdown Timer configurations */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold uppercase text-cream-300 font-mono">
                        Compte à rebours de l'offre
                      </label>
                      <button
                        type="button"
                        onClick={() => setTimerEnabled(!timerEnabled)}
                        className={`px-2.5 py-0.5 rounded text-[9px] font-bold font-mono transition-all ${
                          timerEnabled 
                            ? 'bg-amber-950 text-amber-500 border border-amber-800/40' 
                            : 'bg-dark-bg text-cream-400 border border-dark-border'
                        }`}
                      >
                        {timerEnabled ? 'ACTIVÉ' : 'DÉSACTIVÉ'}
                      </button>
                    </div>

                    {timerEnabled && (
                      <div>
                        <span className="block text-[11px] text-cream-400 mb-1.5">Durée en minutes avant expiration :</span>
                        <input
                          type="number"
                          min={1}
                          value={timerMinutes}
                          onChange={(e) => setTimerMinutes(parseInt(e.target.value, 10) || 15)}
                          className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 text-sm transition-colors outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Stock scare Threshold */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-cream-300 font-mono mb-1.5">
                        Alerte de Stock Faible (Seuil)
                      </label>
                      <span className="block text-[11px] text-cream-400 mb-1.5">
                        Seuil en dessous duquel s'affiche l'alerte clignotante "Stock ultra rare : seulement X restants !" :
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={lowStockThreshold}
                        onChange={(e) => setLowStockThreshold(parseInt(e.target.value, 10) || 5)}
                        className="w-full px-4 py-3 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-xl text-cream-100 text-sm transition-colors outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION: BEFORE / AFTER SECTION */}
              <div className="p-6.5 rounded-2xl bg-dark-card border border-dark-border space-y-6">
                <div className="flex items-center justify-between border-b border-dark-border/40 pb-3">
                  <h3 className="text-sm font-bold text-cream-100 flex items-center gap-2 font-mono uppercase tracking-wider">
                    <Eye className="w-4 h-4 text-turf-green-400" />
                    Comparaisons Avant / Après (Page Produit)
                  </h3>

                  <button
                    type="button"
                    onClick={() => setBeforeAfterEnabled(!beforeAfterEnabled)}
                    className={`px-3 py-1 rounded text-[10px] font-bold font-mono transition-all ${
                      beforeAfterEnabled 
                        ? 'bg-turf-green-950 text-turf-green-400 border border-turf-green-800' 
                        : 'bg-red-950/20 text-red-400 border border-red-900/30'
                    }`}
                  >
                    {beforeAfterEnabled ? 'ACTIVÉ' : 'DÉSACTIVÉ'}
                  </button>
                </div>

                {beforeAfterEnabled && (
                  <div className="space-y-6">
                    {/* Items List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {beforeAfterItems.map((item) => (
                        <div key={item.id} className="p-4 rounded-xl bg-dark-bg border border-dark-border space-y-3 flex flex-col justify-between">
                          <div className="flex items-center gap-3">
                            <img src={item.beforeImage} alt="Avant" className="w-12 h-12 object-cover rounded-lg border border-dark-border" referrerPolicy="no-referrer" />
                            <img src={item.afterImage} alt="Après" className="w-12 h-12 object-cover rounded-lg border border-dark-border" referrerPolicy="no-referrer" />
                            <div className="space-y-0.5">
                              <h4 className="text-xs font-bold text-cream-100">{item.title}</h4>
                              <p className="text-[10px] text-cream-400 line-clamp-1">{item.description}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setBeforeAfterItems(prev => prev.filter(p => p.id !== item.id));
                            }}
                            className="text-left text-[10px] font-bold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer pt-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Supprimer ce comparatif
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Item form toggler */}
                    {!showBAForm ? (
                      <button
                        type="button"
                        onClick={() => setShowBAForm(true)}
                        className="px-4 py-2 bg-dark-bg border border-dark-border hover:border-turf-green-500/30 rounded-xl text-xs font-bold text-cream-200 hover:text-turf-green-400 transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Ajouter une transformation Avant/Après
                      </button>
                    ) : (
                      <div className="p-5 border border-dark-border/80 rounded-xl bg-dark-bg/60 space-y-4">
                        <h4 className="text-xs font-bold text-cream-100 font-mono uppercase tracking-wide">Nouveau comparatif</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-mono text-cream-400 uppercase mb-1">Titre de la transformation</label>
                            <input
                              type="text"
                              placeholder="Ex: Taches effacées en 10 jours"
                              value={newBAItem.title}
                              onChange={(e) => setNewBAItem(prev => ({ ...prev, title: e.target.value }))}
                              className="w-full px-3.5 py-2.5 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-lg text-cream-100 placeholder-cream-800 text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono text-cream-400 uppercase mb-1">Description courte</label>
                            <input
                              type="text"
                              placeholder="Ex: Teint unifié, disparition totale des boutons et cicatrices."
                              value={newBAItem.description}
                              onChange={(e) => setNewBAItem(prev => ({ ...prev, description: e.target.value }))}
                              className="w-full px-3.5 py-2.5 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-lg text-cream-100 placeholder-cream-800 text-xs outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-mono text-cream-400 uppercase mb-1">Image "Avant" (URL)</label>
                            <input
                              type="text"
                              placeholder="Ex: https://images.unsplash.com/..."
                              value={newBAItem.beforeImage}
                              onChange={(e) => setNewBAItem(prev => ({ ...prev, beforeImage: e.target.value }))}
                              className="w-full px-3.5 py-2.5 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-lg text-cream-100 placeholder-cream-800 text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono text-cream-400 uppercase mb-1">Image "Après" (URL)</label>
                            <input
                              type="text"
                              placeholder="Ex: https://images.unsplash.com/..."
                              value={newBAItem.afterImage}
                              onChange={(e) => setNewBAItem(prev => ({ ...prev, afterImage: e.target.value }))}
                              className="w-full px-3.5 py-2.5 bg-dark-bg border border-dark-border focus:border-turf-green-500 rounded-lg text-cream-100 placeholder-cream-800 text-xs outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 justify-end pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowBAForm(false);
                              setNewBAItem({ title: '', description: '', beforeImage: '', afterImage: '' });
                            }}
                            className="px-3.5 py-2 bg-dark-bg border border-dark-border text-xs text-cream-300 rounded-lg"
                          >
                            Annuler
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!newBAItem.title || !newBAItem.beforeImage || !newBAItem.afterImage) {
                                alert('Veuillez remplir au moins le titre, l\'image avant et après.');
                                return;
                              }
                              const itemToAdd = {
                                id: Date.now().toString(),
                                title: newBAItem.title,
                                description: newBAItem.description || 'Transformation vérifiée.',
                                beforeImage: newBAItem.beforeImage,
                                afterImage: newBAItem.afterImage
                              };
                              setBeforeAfterItems(prev => [...prev, itemToAdd]);
                              setNewBAItem({ title: '', description: '', beforeImage: '', afterImage: '' });
                              setShowBAForm(false);
                            }}
                            className="px-4 py-2 bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-bold rounded-lg text-xs"
                          >
                            Ajouter
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* SAVE SETTINGS SUBMIT BUTTON */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-4 bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-black uppercase tracking-wider text-sm rounded-2xl shadow-xl flex items-center justify-center gap-3 cursor-pointer glow-green"
                >
                  <Save className="w-5 h-5" />
                  Enregistrer toute la configuration du site
                </button>
              </div>

            </form>
          </div>
        )}

      </main>
    </div>
  );
};
