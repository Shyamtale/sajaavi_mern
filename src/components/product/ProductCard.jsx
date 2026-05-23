import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';

const ProductCard = ({ product }) => {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isSaved = isInWishlist(product.id);

  const handleWishlist = (e) => {
    e.preventDefault(); // Prevent navigating to product detail
    toggleWishlist(product.id);
  };

  return (
    <Link href={`/product/${product.id}`} className="group flex flex-col block w-full animate-fade-in">
      <div className="bg-surface relative w-full aspect-[3/4] overflow-hidden mb-4 rounded-sm border border-border/40">
        <Image 
          src={product.image} 
          alt={product.name} 
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
        />
        {(product.isNewProduct || product.isNew) && (
          <span className="absolute top-4 left-4 bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 z-10 shadow-sm animate-fade-in">
            New
          </span>
        )}
        <button 
          onClick={handleWishlist}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 hover:bg-white"
        >
          <Heart size={16} className={isSaved ? "fill-error text-error" : "text-gray-600"} strokeWidth={isSaved ? 0 : 2} />
        </button>
      </div>
      <div className="flex justify-between items-start gap-4">
        <div>
          <h3 className="font-headline text-xs font-bold tracking-wider uppercase text-primary group-hover:text-gray-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1">₹{product.price.toLocaleString('en-IN')}</p>
          {(product.stockCount > 0 || product.stockCount === undefined) && (
            <p className={`text-[9px] font-bold uppercase tracking-widest mt-2 ${(product.stockCount || 5) <= 3 ? 'text-orange-500 animate-pulse' : 'text-gray-400'}`}>
              {(product.stockCount || 5) <= 3 ? `Hurry! Only ${product.stockCount || 5} left` : `Only ${product.stockCount || 5} pieces left`}
            </p>
          )}
          {product.stockCount === 0 && (
            <p className="text-[9px] font-bold text-red-500 uppercase tracking-widest mt-2">Sold Out</p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
