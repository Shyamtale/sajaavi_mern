import React from 'react';
import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="bg-primary text-white pt-20 pb-10">
      <div className="container mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-white/10 pb-12">
        <div className="md:col-span-2">
          <h2 className="font-headline font-extrabold text-2xl tracking-[0.2em] uppercase mb-6">Saajaviii</h2>
          <p className="text-white/60 text-sm max-w-sm leading-relaxed">
            Minimalist essentials for the modern wardrobe. Designed with purpose, crafted with uncompromising quality.
          </p>
        </div>
        
        <div>
          <h3 className="font-headline font-bold text-xs uppercase tracking-widest mb-6 text-white/50">Shop</h3>
          <ul className="space-y-4 text-sm">
            <li><Link href="/shop" className="hover:text-white/70 transition-colors">New Arrivals</Link></li>
            <li><Link href="/shop" className="hover:text-white/70 transition-colors">Best Sellers</Link></li>
            <li><Link href="/shop" className="hover:text-white/70 transition-colors">Collections</Link></li>
          </ul>
        </div>
        
        <div>
          <h3 className="font-headline font-bold text-xs uppercase tracking-widest mb-6 text-white/50">Support</h3>
          <ul className="space-y-4 text-sm">
            <li><Link href="#" className="hover:text-white/70 transition-colors">FAQ</Link></li>
            <li><Link href="#" className="hover:text-white/70 transition-colors">Shipping & Returns</Link></li>
            <li><Link href="#" className="hover:text-white/70 transition-colors">Contact Us</Link></li>
          </ul>
        </div>
      </div>
      
      <div className="container mx-auto px-6 lg:px-12 mt-8 flex flex-col md:flex-row justify-between items-center text-xs text-white/40">
        <p>&copy; {new Date().getFullYear()} SAAJAVIII. All rights reserved.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
