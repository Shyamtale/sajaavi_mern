import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#1c1b1b] dark:bg-[#141313] text-white pt-20 pb-10 border-t border-border/10">
      <div className="container mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-white/10 pb-12">
        <div className="md:col-span-2">
          <h2 className="font-headline font-extrabold text-2xl tracking-[0.2em] uppercase mb-6 text-white">Saajaviii</h2>
          <p className="text-white/60 text-sm max-w-sm leading-relaxed">
            Minimalist essentials for the modern wardrobe. Designed with purpose, crafted with uncompromising quality.
          </p>
        </div>
        
        <div>
          <h3 className="font-headline font-bold text-xs uppercase tracking-widest mb-6 text-white/50">Shop</h3>
          <ul className="space-y-4 text-sm text-white/80">
            <li><Link to="/shop" className="hover:text-white transition-colors">New Arrivals</Link></li>
            <li><Link to="/shop" className="hover:text-white transition-colors">Best Sellers</Link></li>
            <li><Link to="/shop" className="hover:text-white transition-colors">Collections</Link></li>
          </ul>
        </div>
        
        <div>
          <h3 className="font-headline font-bold text-xs uppercase tracking-widest mb-6 text-white/50">Support</h3>
          <ul className="space-y-4 text-sm text-white/80">
            <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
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
