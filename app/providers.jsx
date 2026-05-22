'use client';

import React from 'react';
import { ReactLenis } from 'lenis/react';
import { AuthProvider } from '../src/context/AuthContext';
import { WishlistProvider } from '../src/context/WishlistContext';
import { ProductProvider } from '../src/context/ProductContext';
import { CartProvider } from '../src/context/CartContext';

export function Providers({ children }) {
  return (
    <ReactLenis root>
      <AuthProvider>
        <WishlistProvider>
          <ProductProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </ProductProvider>
        </WishlistProvider>
      </AuthProvider>
    </ReactLenis>
  );
}
