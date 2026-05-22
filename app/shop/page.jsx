'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import ProductCard from '../../src/components/product/ProductCard';
import { useProducts } from '../../src/context/ProductContext';

const ShopContent = () => {
  const { products, loading } = useProducts();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  
  const [filter, setFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedMaterials, setSelectedMaterials] = useState([]);

  useEffect(() => {
    if (categoryParam) {
      setFilter(categoryParam);
    } else {
      setFilter('All');
    }
  }, [categoryParam]);

  const categories = ['All', 'Necklaces', 'Earcuffs', 'Earrings', 'Sets'];
  const materials = ['Gold Plated', 'Gold Finish', 'Silver', 'Standard'];

  const handleMaterialToggle = (material) => {
    setSelectedMaterials(prev => 
      prev.includes(material) 
        ? prev.filter(m => m !== material)
        : [...prev, material]
    );
  };

  const filteredAndSortedProducts = useMemo(() => {
    // 1. Filter by Category
    let result = filter === 'All' 
      ? products 
      : products.filter(p => p.category === filter);

    // 2. Filter by Material
    if (selectedMaterials.length > 0) {
      result = result.filter(p => p.sizes.some(size => selectedMaterials.includes(size)));
    }

    // 3. Sort
    result = [...result].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      // Default newest: just check isNewProduct flag
      if (sortBy === 'newest') {
        if (a.isNewProduct && !b.isNewProduct) return -1;
        if (!a.isNewProduct && b.isNewProduct) return 1;
        return 0;
      }
      return 0;
    });

    return result;
  }, [filter, sortBy, selectedMaterials, products]);

  if (loading) return <div className="min-h-screen pt-24 pb-24 flex items-center justify-center font-headline uppercase tracking-widest text-sm text-gray-500">Syncing with Backend Inventory...</div>;

  return (
    <div className="min-h-screen pt-24 pb-24 container mx-auto px-6 lg:px-12 relative">
      {/* Desktop Home Button (Absolute to avoid pushing title down) */}
      <Link 
        href="/" 
        className="absolute top-24 left-6 lg:left-12 hidden md:flex items-center text-[10px] font-headline font-bold uppercase tracking-widest text-gray-400 hover:text-primary transition-colors"
      >
        <ArrowLeft size={14} className="mr-2" /> Home
      </Link>
      
      <div className="mb-12 md:mb-20 flex flex-col items-center text-center">
        {/* Mobile Home Button */}
        <div className="w-full flex justify-start md:hidden mb-6">
          <Link href="/" className="flex items-center text-[10px] font-headline font-bold uppercase tracking-widest text-gray-400 hover:text-primary transition-colors">
            <ArrowLeft size={14} className="mr-2" /> Home
          </Link>
        </div>

        <h1 className="font-headline font-extrabold text-4xl md:text-5xl tracking-widest uppercase mb-4">Shop</h1>
        <p className="text-gray-500 max-w-xl text-sm md:text-base mb-12">
          Explore our complete collection of handcrafted fine jewelry.
        </p>

        {/* Categories (Beautiful Tabs) */}
        <div className="flex overflow-x-auto w-full max-w-[100vw] md:w-auto md:flex-wrap justify-start md:justify-center gap-6 md:gap-12 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`flex-shrink-0 whitespace-nowrap font-headline text-xs md:text-sm uppercase tracking-[0.2em] transition-all duration-300 pb-2 border-b-2 ${
                filter === cat 
                  ? 'border-primary text-primary font-bold' 
                  : 'border-transparent text-gray-400 hover:text-gray-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-8">
        {/* Subtle Filter Row */}
        <div className="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-8 border-b border-gray-100 pb-4">
          {/* Materials Filter */}
          <div className="flex flex-col md:flex-row md:items-center gap-4 overflow-hidden w-full md:w-auto">
            <span className="font-headline font-bold text-[10px] uppercase tracking-widest text-gray-400 flex-shrink-0">Materials:</span>
            <div className="flex overflow-x-auto md:flex-wrap gap-6 md:gap-4 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full md:w-auto">
              {materials.map(material => (
                <label key={material} className="flex items-center gap-2 cursor-pointer group flex-shrink-0 whitespace-nowrap">
                  <div className={`w-3 h-3 rounded-full border transition-colors ${selectedMaterials.includes(material) ? 'bg-primary border-primary' : 'border-gray-300 group-hover:border-primary'}`} />
                  <span className={`font-headline text-[10px] uppercase tracking-widest transition-colors ${selectedMaterials.includes(material) ? 'text-primary font-bold' : 'text-gray-500 group-hover:text-gray-800'}`}>{material}</span>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={selectedMaterials.includes(material)}
                    onChange={() => handleMaterialToggle(material)} 
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-3">
            <span className="font-headline font-bold text-[10px] uppercase tracking-widest text-gray-400">Sort By:</span>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-headline text-[10px] uppercase tracking-widest text-primary focus:outline-none cursor-pointer appearance-none border-b border-transparent hover:border-gray-200 pb-1 transition-colors"
            >
              <option value="newest">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <div className="w-full">
          {filteredAndSortedProducts.length === 0 ? (
            <div className="py-24 text-center border border-dashed border-gray-200 rounded-sm bg-gray-50/50">
              <p className="font-headline text-gray-500 uppercase tracking-widest text-sm mb-4">No products match your filters.</p>
              <button 
                onClick={() => { setFilter('All'); setSelectedMaterials([]); }} 
                className="text-xs font-headline font-bold uppercase tracking-[0.15em] underline underline-offset-4 text-primary"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-8 md:gap-y-16">
              {filteredAndSortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Shop() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-24 pb-24 flex items-center justify-center font-headline uppercase tracking-widest text-sm text-gray-500">Syncing with Backend Inventory...</div>}>
      <ShopContent />
    </Suspense>
  );
}
