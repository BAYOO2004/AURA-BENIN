// Meta Pixel Tracking Utility
// Integrates the Facebook Pixel (fbevents.js) dynamically.

const pixelId = import.meta.env.VITE_META_PIXEL_ID;

declare global {
  interface Window {
    fbq: any;
    _fbq: any;
  }
}

/**
 * Initializes the Meta Pixel in the DOM.
 */
export const initPixel = () => {
  if (typeof window === 'undefined') return;

  if (!pixelId || pixelId === 'your-meta-pixel-id' || pixelId.trim() === '') {
    console.log('📝 Meta Pixel ID not configured or is placeholder. Event triggers will log to console in dev mode.');
    return;
  }

  // Prevent double initialization
  if (window.fbq) {
    console.log('📝 Meta Pixel already initialized.');
    return;
  }

  /* eslint-disable */
  (function(f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function() {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
  console.log(`🚀 Meta Pixel Initialized with ID: ${pixelId}`);
};

/**
 * Tracks a custom or standard event.
 */
export const trackEvent = (eventName: string, params: Record<string, any> = {}) => {
  if (typeof window === 'undefined') return;

  // Always log for debugging and verification
  console.log(`[Meta Pixel Event]: ${eventName}`, params);

  if (window.fbq) {
    window.fbq('track', eventName, params);
  }
};

export const pixel = {
  pageView: () => {
    trackEvent('PageView');
  },
  
  viewContent: (product: { id: string; name: string; price: number }) => {
    trackEvent('ViewContent', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      value: product.price,
      currency: 'XOF' // West African CFA Franc
    });
  },

  addToCart: (product: { id: string; name: string; price: number; quantity: number }) => {
    trackEvent('AddToCart', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      value: product.price * product.quantity,
      currency: 'XOF',
      quantity: product.quantity
    });
  },

  initiateCheckout: (totalValue: number, itemsCount: number) => {
    trackEvent('InitiateCheckout', {
      value: totalValue,
      currency: 'XOF',
      num_items: itemsCount
    });
  },

  contact: (method: string = 'WhatsApp') => {
    trackEvent('Contact', {
      method: method
    });
  },

  purchase: (order: { id: string; total_amount: number; items: any[] }) => {
    trackEvent('Purchase', {
      content_ids: order.items.map(i => i.product_id),
      content_type: 'product',
      value: order.total_amount,
      currency: 'XOF',
      order_id: order.id
    });
  }
};
