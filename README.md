# 🛍️ Aura Bénin - Site E-Commerce Premium COD & Dashboard Admin

Bienvenue dans le code source d'**Aura Bénin**, un site e-commerce moderne et ultra-performant, spécialement conçu pour la vente de produits physiques en **Cash on Delivery (COD)** au Bénin, avec un panneau d'administration privé complet.

---

## 🎨 Design & Spécificités Techniques

- **Aesthetic 2026** : Interface sombre haut de gamme, avec un grain de fond subtil, des typographies distinctives (**Outfit** pour les titres et **Plus Jakarta Sans** pour le corps de texte) et des accents verts éclatants (**Turf-Green**).
- **Framer Motion** : Micro-interactions fluides, accordéons FAQ animés, animations d'entrée décalées (staggers) et barre d'achat sticky optimisée pour mobile.
- **Conversion-Oriented** : Fiche produit construite sur la structure marketing **Problème ➔ Agitation ➔ Solution (PAS)**, sélecteur d'offres groupées dynamique (1, 2, 3 unités) pour maximiser le panier moyen (AOV), formulaire de commande intégré sans redirection, et bouton WhatsApp de secours.
- **Tracking Facebook Ads** : Intégration complète du **Pixel Meta** (SDK officiel `fbevents.js`) avec envoi ciblé d'événements : `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Contact` et `Purchase` (déclenché uniquement après validation de la commande en base de données).

---

## 🚀 Étape 1 : Création et Configuration du Projet Supabase

1. Créez un compte gratuit et un nouveau projet sur [Supabase](https://supabase.com).
2. Rendez-vous dans l'onglet **SQL Editor** de votre tableau de bord Supabase.
3. Cliquez sur **New query**, puis copiez-collez l'intégralité du script contenu dans le fichier `/SUPABASE_SETUP.sql` de ce projet.
4. Cliquez sur **Run** pour exécuter le script. Cela va créer automatiquement :
   - Les tables : `products`, `bundle_options`, `testimonies`, `orders`, et `order_items`.
   - Les règles de sécurité **Row Level Security (RLS)** pour protéger vos données d'administration tout en permettant les commandes publiques.
   - Le compartiment de stockage (Bucket) `product-images` pour vos images produits.
   - Les données de départ (Seed) de votre premier produit star (Sérum Impérial Éclat Naturel).

---

## 👤 Étape 2 : Création du Compte Admin

Puisque le site n'autorise pas d'inscription publique (pour que vous soyez le seul admin), vous devez créer votre compte de la manière suivante :

1. Sur votre tableau de bord Supabase, allez dans l'onglet **Authentication** ➔ **Users**.
2. Cliquez sur **Add User** ➔ **Create User**.
3. Saisissez l'adresse email et le mot de passe que vous souhaitez utiliser pour gérer votre boutique.
4. Décochez la case *« Send email confirmation »* pour que le compte soit actif instantanément, puis validez.
5. Vous pourrez désormais vous connecter sur la page admin de votre site : `#/admin-login`.

---

## 📁 Étape 3 : Gestion et Stockage des Images Produits

1. Dans Supabase, allez dans l'onglet **Storage** ➔ Bucket `product-images`.
2. Cliquez sur **Upload** pour mettre en ligne vos photos produits (les images locales générées par l'IA se trouvent dans `/src/assets/images/`).
3. Une fois l'image téléversée, cliquez sur les trois petits points à côté du fichier et sélectionnez **Get URL**.
4. Copiez cette URL publique et utilisez-la lors de la création ou modification du produit dans votre panneau d'administration `#/admin`.

---

## ⚙️ Étape 4 : Configuration des Variables d'Environnement

Créez un fichier `.env` à la racine du projet (en copiant le modèle de `.env.example`) et renseignez vos clés réelles :

```env
# URL et Clé publique anonyme Supabase (récupérables dans Settings ➔ API de votre projet Supabase)
VITE_SUPABASE_URL="https://votredomaine.supabase.co"
VITE_SUPABASE_ANON_KEY="votre_anon_key_supabase"

# ID de votre Pixel Meta pour le suivi des publicités Facebook Ads
VITE_META_PIXEL_ID="votre_pixel_id"

# Numéro WhatsApp qui recevra les notifications automatiques à chaque vente
# Important : Utilisez l'indicatif pays sans le signe '+' (ex: 229XXXXXXXX pour le Bénin)
VITE_WHATSAPP_NUMBER="22997000000"
```

*Note : Si ces variables ne sont pas configurées ou conservent leurs valeurs par défaut, l'application fonctionnera en **Mode Démo** à l'aide de LocalStorage pour vous permettre d'explorer et de tester toutes les fonctionnalités (y compris le checkout complet et le panneau admin) sans aucune configuration préalable.*

---

## 💻 Étape 5 : Lancement Local et Test de l'Application

Pour tester l'application localement dans votre environnement de développement :

1. Installez toutes les dépendances si ce n'est pas déjà fait :
   ```bash
   npm install
   ```
2. Démarrez le serveur de développement :
   ```bash
   npm run dev
   ```
3. Ouvrez votre navigateur sur `http://localhost:3000`.
4. Pour accéder à l'interface d'administration en Mode Démo, allez à l'adresse `http://localhost:3000/#/admin-login` et utilisez les identifiants :
   - **Email** : `admin@aura.bj`
   - **Mot de passe** : `adminpassword`

---

## 🚀 Étape 6 : Déploiement sur Vercel

Ce projet est prêt pour un déploiement instantané et optimal sur **Vercel** :

1. Installez l'outil en ligne de commande Vercel (`npm install -g vercel`) ou connectez votre dépôt GitHub à l'interface web de Vercel.
2. Créez un nouveau projet et liez-le à ce répertoire de code.
3. Le fichier `vercel.json` inclus à la racine gère automatiquement les réécritures d'URL de type Single Page Application (SPA) pour éviter les erreurs 404 lors des rafraîchissements de page.
4. Dans l'onglet **Environment Variables** de Vercel, ajoutez les variables définies à l'étape 4 (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_META_PIXEL_ID`, `VITE_WHATSAPP_NUMBER`).
5. Cliquez sur **Deploy**. Votre site est en ligne en moins d'une minute !
