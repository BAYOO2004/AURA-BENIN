/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetail } from './components/ProductDetail';
import { Cart } from './components/Cart';
import { Checkout } from './components/Checkout';
import { Contact } from './components/Contact';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { initPixel } from './utils/pixel';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

function AppContent() {
  const { currentRoute, adminUser, navigateTo } = useApp();

  // Redirect unauthorized admin access to login
  useEffect(() => {
    if (currentRoute === 'admin' && !adminUser) {
      navigateTo('admin-login');
    }
  }, [currentRoute, adminUser, navigateTo]);

  // Initialize Facebook Ads Pixel on mount
  useEffect(() => {
    initPixel();
  }, []);

  // Router switcher
  const renderRoute = () => {
    switch (currentRoute) {
      case 'home':
        return (
          <>
            <Navbar />
            <main>
              <Hero />
              <ProductGrid />
            </main>
            <Footer />
          </>
        );
      case 'catalog':
        return (
          <>
            <Navbar />
            <main>
              <ProductGrid />
            </main>
            <Footer />
          </>
        );
      case 'product':
        return (
          <>
            <Navbar />
            <main>
              <ProductDetail />
            </main>
            <Footer />
          </>
        );
      case 'cart':
        return (
          <>
            <Navbar />
            <main>
              <Cart />
            </main>
            <Footer />
          </>
        );
      case 'checkout':
        return (
          <>
            <Navbar />
            <main>
              <Checkout />
            </main>
            <Footer />
          </>
        );
      case 'contact':
        return (
          <>
            <Navbar />
            <main>
              <Contact />
            </main>
            <Footer />
          </>
        );
      case 'admin-login':
        return (
          <>
            <Navbar />
            <main>
              <AdminLogin />
            </main>
            <Footer />
          </>
        );
      case 'admin':
        // Admin has its own custom full-page layout including navigation rails
        if (!adminUser) {
          return (
            <>
              <Navbar />
              <main>
                <AdminLogin />
              </main>
              <Footer />
            </>
          );
        }
        return (
          <main>
            <AdminDashboard />
          </main>
        );
      default:
        return (
          <>
            <Navbar />
            <main className="py-24 text-center">
              <h1 className="text-3xl font-serif-display font-bold text-cream-100">Page Introuvable</h1>
              <p className="text-xs text-cream-400 mt-2">La page que vous recherchez n'existe pas.</p>
            </main>
            <Footer />
          </>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen text-cream-100 bg-dark-bg selection:bg-turf-green-500 selection:text-dark-bg">
      {renderRoute()}
      <FloatingWhatsApp />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
