import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import Button from '../components/ui/Button';

const DEFAULT_JEWELRY_IMAGE = "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dispatch } = useCart();
  const { getProductById, loading } = useProducts();
  
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (!loading && id) {
      const p = getProductById(id);
      if (p) {
        setProduct(p);
        if (p.sizes && p.sizes.length > 0) {
          setSelectedSize(p.sizes[0]);
        }
      }
    }
  }, [id, loading, getProductById]);

  if (loading || !product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="font-headline tracking-widest uppercase text-gray-500 text-sm">{loading ? 'Fetching Product Details...' : 'Product Not Found'}</p>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes && product.sizes.length > 0) {
      alert("Please select an option first");
      return;
    }
    
    dispatch({ 
      type: 'ADD_ITEM', 
      payload: { ...product, size: selectedSize || 'Standard' } 
    });
    dispatch({ type: 'TOGGLE_CART' });
  };

  const imageSrc = product.image && product.image.trim() ? product.image : DEFAULT_JEWELRY_IMAGE;

  return (
    <div className="pt-24 pb-32 animate-fade-in">
      <div className="container mx-auto px-6 lg:px-12 mb-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-xs font-headline font-bold uppercase tracking-widest text-gray-500 hover:text-primary transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back
        </button>
      </div>

      <div className="container mx-auto px-4 md:px-6 lg:px-12 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        <div className="w-full md:col-span-5 md:sticky md:top-32 md:self-start">
          <div className="w-full max-w-[400px] mx-auto md:max-w-none aspect-square md:aspect-[4/5] bg-[#f9f9f9] overflow-hidden rounded-sm border border-gray-100 relative">
            <img 
              src={imageSrc} 
              alt={product.name} 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = DEFAULT_JEWELRY_IMAGE;
              }}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        <div className="flex flex-col pt-2 md:pt-4 md:col-span-7 lg:pl-8">
          <div className="flex items-center gap-2 text-[10px] font-headline font-bold uppercase tracking-widest text-gray-400 mb-4">
            <span>Shop</span>
            <ChevronRight size={12} />
            <span className="text-primary">{product.category}</span>
          </div>

          <h1 className="font-headline font-extrabold text-3xl lg:text-4xl uppercase tracking-widest mb-3">
            {product.name}
          </h1>
          
          <div className="flex items-end gap-4 mb-8">
            <p className="text-xl font-light">₹{product.price.toLocaleString('en-IN')}</p>
            {(product.stockCount > 0 || product.stockCount === undefined) && (
              <span className={`px-2 py-0.5 border text-[9px] font-bold uppercase tracking-widest rounded-sm shadow-sm ${(product.stockCount || 5) <= 3 ? 'bg-orange-50 text-orange-600 border-orange-200 animate-pulse' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                {(product.stockCount || 5) <= 3 ? `Hurry! Only ${product.stockCount || 5} left` : `Only ${product.stockCount || 5} available`}
              </span>
            )}
            {product.stockCount === 0 && (
              <span className="px-2 py-0.5 bg-red-50 text-red-600 border border-red-200 text-[9px] font-bold uppercase tracking-widest rounded-sm shadow-sm">
                Sold Out
              </span>
            )}
          </div>

          {product.sizes && product.sizes.length > 0 && (
            <div className="w-full border-t border-border/60 py-6 mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-headline font-bold text-[11px] uppercase tracking-widest text-gray-500">Select Option</h3>
                <button className="text-[9px] uppercase font-bold tracking-widest underline underline-offset-4 text-gray-400 hover:text-primary transition-colors">
                  Care Guide
                </button>
              </div>
              
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-3 flex items-center justify-center font-headline font-bold text-xs transition-all border ${
                      selectedSize === size 
                        ? 'border-primary bg-primary text-white dark:bg-[#2a2828] dark:text-white dark:border-white/40 shadow-md' 
                        : 'border-border text-primary hover:border-gray-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button 
            className={`w-full py-4 text-sm mb-8 shadow-lg shadow-primary/5 ${product.stockCount === 0 ? 'opacity-50 cursor-not-allowed bg-gray-400' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stockCount === 0}
          >
            {product.stockCount === 0 ? 'Out of Stock' : 'Add to Bag'}
          </Button>

          <div className="space-y-6">
            <div>
              <h4 className="font-headline font-bold text-[11px] uppercase tracking-widest mb-2">Description</h4>
              <p className="text-sm text-gray-600 leading-relaxed font-light">
                {product.description}
              </p>
            </div>
            
            <div className="border-t border-border/60 pt-6">
              <h4 className="font-headline font-bold text-[11px] uppercase tracking-widest mb-2">Shipping & Returns</h4>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                Complimentary standard shipping on all orders. Free returns within 30 days of delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
