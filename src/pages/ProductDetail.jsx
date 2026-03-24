import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import Button from '../components/ui/Button';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dispatch } = useCart();
  const { getProductById, loading } = useProducts();
  
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (!loading) {
      const p = getProductById(id);
      if (p) setProduct(p);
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
    if (!selectedSize) {
      alert("Please select an option first");
      return;
    }
    
    dispatch({ 
      type: 'ADD_ITEM', 
      payload: { ...product, size: selectedSize } 
    });
    dispatch({ type: 'TOGGLE_CART' }); // Open drawer automatically
  };

  return (
    <div className="pt-24 pb-32 animate-fade-in">
      <div className="container mx-auto px-6 lg:px-12 mb-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-xs font-headline font-bold uppercase tracking-widest text-gray-500 hover:text-primary transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back
        </button>
      </div>

      <div className="container mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24">
        {/* Product Images */}
        <div className="md:sticky md:top-24 md:self-start">
          <div className="aspect-[3/4] bg-surface-container overflow-hidden rounded-sm border border-border">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover animate-fade-in"
            />
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col pt-4 md:pt-12">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-[10px] font-headline font-bold uppercase tracking-widest text-gray-400 mb-6">
            <span>Shop</span>
            <ChevronRight size={12} />
            <span className="text-primary">{product.category}</span>
          </div>

          <h1 className="font-headline font-extrabold text-4xl lg:text-5xl uppercase tracking-widest mb-4">
            {product.name}
          </h1>
          
          <div className="flex items-end gap-6 mb-12">
            <p className="text-2xl font-light">₹{product.price.toLocaleString('en-IN')}</p>
            {(product.stockCount > 0 || product.stockCount === undefined) && (
              <span className={`px-3 py-1 border text-[10px] font-bold uppercase tracking-widest rounded-sm shadow-sm ${(product.stockCount || 5) <= 3 ? 'bg-orange-50 text-orange-600 border-orange-200 animate-pulse' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                {(product.stockCount || 5) <= 3 ? `Hurry! Only ${product.stockCount || 5} left in stock` : `Only ${product.stockCount || 5} pieces available`}
              </span>
            )}
            {product.stockCount === 0 && (
              <span className="px-3 py-1 bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold uppercase tracking-widest rounded-sm shadow-sm">
                Sold Out
              </span>
            )}
          </div>

          <div className="w-full border-t border-border/60 py-8 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-headline font-bold text-xs uppercase tracking-widest text-gray-500">Select Option</h3>
              <button className="text-[10px] uppercase font-bold tracking-widest underline underline-offset-4 text-gray-400 hover:text-primary transition-colors">
                Care Guide
              </button>
            </div>
            
            <div className="flex flex-wrap gap-4">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-14 h-14 flex items-center justify-center font-headline font-bold text-sm transition-all border ${
                    selectedSize === size 
                      ? 'border-primary bg-primary text-white shadow-lg' 
                      : 'border-border text-primary hover:border-gray-400'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            
            {/* Added error feedback directly in UX instead of alert if wanted, but alert works for now */}
          </div>

          <Button 
            className={`w-full py-6 text-sm mb-12 shadow-xl shadow-primary/5 ${product.stockCount === 0 ? 'opacity-50 cursor-not-allowed bg-gray-400' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stockCount === 0}
          >
            {product.stockCount === 0 ? 'Out of Stock' : 'Add to Bag'}
          </Button>

          <div className="space-y-8">
            <div>
              <h4 className="font-headline font-bold text-xs uppercase tracking-widest mb-4">Description</h4>
              <p className="text-gray-600 leading-relaxed font-light">
                {product.description}
              </p>
            </div>
            
            <div className="border-t border-border/60 pt-8">
              <h4 className="font-headline font-bold text-xs uppercase tracking-widest mb-4">Shipping & Returns</h4>
              <p className="text-sm text-gray-600 leading-relaxed font-light">
                Complimentary standard shipping on all orders. Free returns within 30 days of delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
