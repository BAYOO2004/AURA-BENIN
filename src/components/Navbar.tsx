import React from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Menu, X, MessageSquare, Sun, Moon, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const { currentRoute, navigateTo, cart, theme, toggleTheme, settings } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [logoClicks, setLogoClicks] = React.useState(0);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { label: 'Accueil', route: 'home' },
    { label: 'Catalogue', route: 'catalog' },
    { label: 'Contact', route: 'contact' },
  ];

  const handleSecretAdmin = () => {
    setLogoClicks(prev => {
      const next = prev + 1;
      if (next >= 5) {
        navigateTo('admin-login');
        return 0;
      }
      return next;
    });
  };

  return (
    <div className="w-full flex flex-col">
      {/* Top Header Banner */}
      {settings.headerBannerEnabled && (
        <div className="bg-turf-green-600 text-dark-bg text-center py-2 px-4 text-xs font-bold tracking-wide flex items-center justify-center gap-2 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>{settings.headerBannerText}</span>
        </div>
      )}

      <header className="sticky top-0 z-50 bg-dark-bg/80 backdrop-blur-md border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div className="flex-shrink-0 cursor-pointer flex items-center" onClick={() => navigateTo('home')}>
              <span className="font-display font-extrabold text-2xl tracking-wider text-gradient">
                AURA
              </span>
              <span 
                onClick={(e) => {
                  e.stopPropagation();
                  handleSecretAdmin();
                }}
                className="text-xs font-mono tracking-widest text-turf-green-400 ml-1.5 uppercase select-none cursor-pointer"
                title="Bénin"
              >
                Bénin
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-10">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => navigateTo(link.route)}
                  className={`text-sm font-medium tracking-wide transition-colors duration-200 cursor-pointer ${
                    currentRoute === link.route
                      ? 'text-turf-green-400 font-semibold'
                      : 'text-cream-300 hover:text-turf-green-300'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </nav>

            {/* Right Side Controls */}
            <div className="flex items-center space-x-4">
              
              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2.5 text-cream-300 hover:text-turf-green-400 rounded-full hover:bg-dark-card border border-transparent hover:border-dark-border transition-all duration-300 cursor-pointer"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
              </button>

              {/* Shopping Cart Button */}
              <button
                onClick={() => navigateTo('cart')}
                className="relative p-2.5 bg-dark-card border border-dark-border hover:border-turf-green-500/30 rounded-full text-cream-100 hover:text-turf-green-400 transition-all duration-300"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-turf-green-500 text-[10px] font-bold text-dark-bg glow-green animate-pulse">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-cream-200 hover:text-turf-green-400"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden bg-dark-card border-b border-dark-border overflow-hidden"
            >
              <div className="px-4 pt-3 pb-6 space-y-3">
                {navLinks.map((link) => (
                  <button
                    key={link.label}
                    onClick={() => {
                      navigateTo(link.route);
                      setMobileMenuOpen(false);
                    }}
                    className={`block w-full text-left py-3 px-4 rounded-xl text-base font-medium transition-colors ${
                      currentRoute === link.route
                        ? 'bg-turf-green-950/40 text-turf-green-400 border border-turf-green-900/30'
                        : 'text-cream-200 hover:bg-dark-bg hover:text-turf-green-300'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
                <div className="pt-4 border-t border-dark-border/60">
                  <button
                    onClick={() => {
                      navigateTo('contact');
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-turf-green-600 hover:bg-turf-green-500 text-dark-bg font-bold transition-all text-sm shadow-md cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Assistance WhatsApp
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
};
