import React from 'react';
import Script from 'next/script';
import Navbar from '../src/components/layout/Navbar';
import Footer from '../src/components/layout/Footer';
import { Providers } from './providers';
import '../src/index.css';
import '../src/smooth-scroll.css';

export const metadata = {
  title: 'Saajavii Store | Premium E-Commerce',
  description: 'Handcrafted premium jewelry and lifestyle essentials.',
  referrer: 'no-referrer-when-downgrade',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col bg-background font-body text-primary">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
        {/* External scripts */}
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="beforeInteractive"
        />
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
