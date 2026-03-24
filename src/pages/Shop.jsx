import React, { useState, useMemo } from 'react';
import ProductCard from '../components/product/ProductCard';
import { useProducts } from '../context/ProductContext';

const Shop = () => {
  const { products, loading } = useProducts();
  const [filter, setFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedMaterials, setSelectedMaterials] = useState([]);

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
  }, [filter, sortBy, selectedMaterials]);

  if (loading) return <div className="min-h-screen pt-32 pb-24 flex items-center justify-center font-headline uppercase tracking-widest text-sm text-gray-500">Syncing with Backend Inventory...</div>;

  return (
    <div className="min-h-screen pt-32 pb-24 container mx-auto px-6 lg:px-12">
      <div className="mb-16">
        <h1 className="font-headline font-extrabold text-4xl md:text-5xl tracking-widest uppercase mb-4">Shop</h1>
        <p className="text-gray-500 max-w-xl text-sm md:text-base">
          Explore our complete collection of handcrafted fine jewelry. 
          Use the filters to refine your view by material, price, and category.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0 space-y-10 md:sticky md:top-32">
          
          {/* Categories */}
          <div>
            <h3 className="font-headline font-bold text-[10px] uppercase tracking-widest text-gray-400 mb-6 pb-2 border-b border-gray-100">Category</h3>
            <ul className="flex flex-row md:flex-col gap-4 md:gap-3 overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
              {categories.map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => setFilter(cat)}
                    className={`font-headline text-[11px] md:text-xs uppercase tracking-[0.15em] transition-colors whitespace-nowrap ${
                      filter === cat ? 'font-bold text-primary' : 'text-gray-500 hover:text-primary'
                    }`}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Sort By */}
          <div>
            <h3 className="font-headline font-bold text-[10px] uppercase tracking-widest text-gray-400 mb-6 pb-2 border-b border-gray-100">Sort By</h3>
            <div className="relative">
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-transparent font-headline text-[11px] uppercase tracking-widest border border-border/60 py-3 px-4 focus:outline-none focus:border-primary cursor-pointer appearance-none rounded-sm"
              >
                <option value="newest">New Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Filter by Material */}
          <div className="hidden md:block">
            <h3 className="font-headline font-bold text-[10px] uppercase tracking-widest text-gray-400 mb-6 pb-2 border-b border-gray-100">Material</h3>
            <div className="space-y-4">
              {materials.map(material => (
                <label key={material} className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-4 h-4 border flex items-center justify-center rounded-sm transition-colors ${selectedMaterials.includes(material) ? 'bg-primary border-primary text-white' : 'border-gray-300 group-hover:border-primary'}`}>
                    {selectedMaterials.includes(material) && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="font-headline text-[11px] uppercase tracking-widest text-gray-600 select-none">{material}</span>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={selectedMaterials.includes(material)}
                    onChange={() => handleMaterialToggle(material)} 
                  />
                </label>
              ))}
            </div>
            {selectedMaterials.length > 0 && (
              <button 
                onClick={() => setSelectedMaterials([])}
                className="mt-6 text-[10px] uppercase font-headline font-bold tracking-widest text-gray-400 underline underline-offset-4 hover:text-primary transition-colors block"
              >
                Clear Filters
              </button>
            )}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 w-full">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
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

export default Shop;
