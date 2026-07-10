-- ==========================================
-- SUPABASE SQL SETUP FOR AURA BÉNIN COD STORE
-- Execute this entire script in the SQL Editor of your Supabase Dashboard
-- ==========================================

-- 1. CLEANUP (Wipes everything clean so you can restart fresh with no errors)
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS testimonies;
DROP TABLE IF EXISTS bundle_options;
DROP TABLE IF EXISTS products;

-- Also clean up old storage policies if they exist to prevent "policy already exists" errors
DROP POLICY IF EXISTS "Public Read Access for product-images bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admin Upload/Modify Access for product-images bucket" ON storage.objects;

-- 2. CREATE PRODUCTS TABLE
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  full_description TEXT,
  price INT NOT NULL CHECK (price >= 0),
  original_price INT CHECK (original_price >= price),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  images TEXT[] NOT NULL DEFAULT '{}',
  video_url TEXT,
  is_active BOOLEAN DEFAULT true,
  benefits TEXT[] DEFAULT '{}',
  usage_steps TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. CREATE BUNDLE OPTIONS TABLE
CREATE TABLE bundle_options (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  total_price INT NOT NULL CHECK (total_price >= 0),
  badge VARCHAR(100),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. CREATE TESTIMONIES / REVIEWS TABLE
CREATE TABLE testimonies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  verified BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. CREATE ORDERS TABLE
CREATE TABLE orders (
  id VARCHAR(50) PRIMARY KEY, -- Random human readable string e.g., order-823456
  customer_name VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(50) NOT NULL,
  city VARCHAR(100) NOT NULL,
  delivery_area VARCHAR(100) NOT NULL,
  delivery_address TEXT NOT NULL,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'en_attente' CHECK (status IN ('en_attente', 'confirmee', 'livree', 'annulee')) NOT NULL,
  total_amount INT NOT NULL CHECK (total_amount >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. CREATE ORDER ITEMS TABLE
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id VARCHAR(50) REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name VARCHAR(255) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  price INT NOT NULL CHECK (price >= 0),
  bundle_name VARCHAR(255)
);

-- ==========================================
-- 7. ENABLE ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE bundle_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonies ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 8. SECURITY POLICIES (ADMIN vs PUBLIC)
-- ==========================================

-- PRODUCTS POLICIES
CREATE POLICY "Allow public read for active products"
ON products FOR SELECT
USING (is_active = true);

CREATE POLICY "Allow admin full access to products"
ON products TO authenticated
USING (true)
WITH CHECK (true);

-- BUNDLE OPTIONS POLICIES
CREATE POLICY "Allow public read for bundle options"
ON bundle_options FOR SELECT
USING (true);

CREATE POLICY "Allow admin full access to bundle options"
ON bundle_options TO authenticated
USING (true)
WITH CHECK (true);

-- TESTIMONIES POLICIES
CREATE POLICY "Allow public read for testimonies"
ON testimonies FOR SELECT
USING (true);

CREATE POLICY "Allow public insert for testimonies"
ON testimonies FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow admin full access to testimonies"
ON testimonies TO authenticated
USING (true)
WITH CHECK (true);

-- ORDERS POLICIES
CREATE POLICY "Allow public insert for orders"
ON orders FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow admin full access to orders"
ON orders TO authenticated
USING (true)
WITH CHECK (true);

-- ORDER ITEMS POLICIES
CREATE POLICY "Allow public insert for order items"
ON order_items FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow admin full access to order items"
ON order_items TO authenticated
USING (true)
WITH CHECK (true);

-- ==========================================
-- 9. IMAGES STORAGE BUCKET CONFIGURATION
-- ==========================================
-- Create 'product-images' storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage security policies
CREATE POLICY "Public Read Access for product-images bucket"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Admin Upload/Modify Access for product-images bucket"
ON storage.objects TO authenticated
USING (bucket_id = 'product-images')
WITH CHECK (bucket_id = 'product-images');

-- ==========================================
-- 10. SEED INITIAL PRODUCTS & OFFERS
-- ==========================================

-- Insert our default Serum product
INSERT INTO products (id, name, description, full_description, price, original_price, stock, images, is_active, benefits, usage_steps)
VALUES (
  'a44b1c73-f9c3-4ee9-b1d7-2f63ee146ba3', -- hardcoded UUID for reference
  'Sérum Impérial Éclat Naturel',
  'Sérum anti-imperfections ultra-concentré à l''huile d''argan bio et aux extraits de plantes locales du Bénin. Élimine les taches, unifie le teint et redonne de l''éclat dès 7 jours.',
  'Formulé spécialement pour les peaux sujettes aux imperfections et à l''hyperpigmentation en milieu tropical, notre Sérum Impérial allie la richesse de l''Argan bio de première pression à des extraits botaniques locaux du Bénin rigoureusement sélectionnés. Sa texture légère pénètre instantanément sans laisser de film gras, régulant l''excès de sébum tout en hydratant en profondeur.\n\nPourquoi choisir notre sérum ?\n\n• Élimination efficace des taches sombres, cicatrices d''acné et rougeurs\n• Teint naturellement unifié, éclatant et purifié\n• Formule 100% naturelle, respectueuse des peaux sensibles, sans agents décapants\n• Conçu spécialement pour faire face à la chaleur et à l''humidité tropicale du Bénin\n\nCommandez en toute confiance : Livraison rapide et paiement sécurisé à la livraison (Cash on Delivery) partout au Bénin !',
  6000,
  12000,
  14,
  ARRAY['https://your-supabase-url.co/storage/v1/object/public/product-images/serum_glow_benin.jpg'], -- placeholder URL updated via admin
  true,
  ARRAY['Effet anti-taches & anti-boutons puissant', 'Éclat naturel et teint unifié en 7 jours', 'Régulation du sébum & resserrement des pores', 'Hydratation intense sans brillance grasse'],
  ARRAY['Nettoyez soigneusement votre visage (avec notre savon recommandé de préférence).', 'Appliquez 3 à 4 gouttes du Sérum Impérial sur le visage et le cou.', 'Massez délicatement en mouvements circulaires de bas en haut jusqu''à pénétration.', 'Utilisez matin et soir de façon régulière pour des résultats optimaux.']
)
ON CONFLICT (id) DO NOTHING;

-- Insert offers associated with the product
INSERT INTO bundle_options (product_id, name, quantity, total_price, badge, description)
VALUES 
  ('a44b1c73-f9c3-4ee9-b1d7-2f63ee146ba3', '1 Flacon (Traitement d''attaque)', 1, 6000, '', 'Parfait pour essayer et tester l''efficacité sur les taches récentes.'),
  ('a44b1c73-f9c3-4ee9-b1d7-2f63ee146ba3', '2 Flacons (Traitement Recommandé - Économisez 15%)', 2, 10200, 'Populaire', 'Le choix idéal pour éliminer durablement les imperfections rebelles.'),
  ('a44b1c73-f9c3-4ee9-b1d7-2f63ee146ba3', '3 Flacons (Cure Complète - Économisez 30%)', 3, 12600, 'Meilleure offre', 'Cure complète pour une régénération totale et un teint parfait.')
ON CONFLICT DO NOTHING;
