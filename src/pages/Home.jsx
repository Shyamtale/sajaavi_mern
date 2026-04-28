import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/product/ProductCard';
import { useProducts } from '../context/ProductContext';
import { ArrowRight, Truck, RefreshCcw, ShieldCheck } from 'lucide-react';

const Home = () => {
  const { products, loading } = useProducts();

  if (loading) return <div className="min-h-screen flex items-center justify-center font-headline uppercase tracking-widest text-[10px] text-primary">Loading Backend State...</div>;

  const featuredProducts = products.filter(p => p.isNewProduct).slice(0, 4);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-screen w-full bg-surface-container overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2670&auto=format&fit=crop" 
          alt="Fine Jewelry Collection" 
          className="absolute inset-0 w-full h-full object-cover object-top opacity-90 animate-fade-in"
        />
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 mt-16 text-white z-10">
          <span className="font-headline tracking-[0.2em] uppercase text-sm mb-4 animate-slide-up" style={{ animationDelay: '0.1s'}}>Handcrafted Fine Jewelry</span>
          <h2 className="font-headline font-extrabold text-5xl md:text-7xl lg:text-8xl tracking-tight uppercase leading-[0.9] mb-8 animate-slide-up" style={{ animationDelay: '0.2s'}}>
            Radiant <br /> Elegance
          </h2>
          <Link to="/shop" className="inline-flex items-center justify-center font-headline font-bold tracking-[0.1em] text-xs uppercase transition-all duration-300 active:scale-[0.98] py-4 px-8 bg-white text-primary hover:bg-white/90 animate-slide-up" style={{ animationDelay: '0.3s'}}>
            Shop the Collection
          </Link>
        </div>
      </section>

      {/* Trust Signals Value Bar */}
      <section className="bg-primary text-white py-4 border-b border-white/10">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-center items-center text-[10px] md:text-xs font-headline uppercase tracking-[0.15em] gap-6 md:gap-16">
          <div className="flex items-center gap-3"><Truck size={14} className="opacity-70" /> <span>Free insured shipping over ₹15,000</span></div>
          <div className="hidden md:flex items-center gap-3"><RefreshCcw size={14} className="opacity-70" /> <span>Lifetime Warranty</span></div>
          <div className="hidden md:flex items-center gap-3"><ShieldCheck size={14} className="opacity-70" /> <span>100% Conflict-Free</span></div>
        </div>
      </section>

      {/* Visual Category Navigation */}
      <section className="container mx-auto px-6 lg:px-12 pt-16 pb-16 md:pt-20 md:pb-24">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-border/80 pb-6 gap-4">
          <div>
            <span className="font-headline tracking-widest text-[10px] text-gray-500 uppercase mb-2 block">Collections</span>
            <h2 className="font-headline text-2xl md:text-3xl font-extrabold tracking-[0.15em] uppercase">Shop</h2>
          </div>
          <Link to="/shop" className="text-xs font-headline font-bold uppercase tracking-widest text-primary hover:text-gray-500 transition-colors mt-4 md:mt-0 underline underline-offset-[6px]">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[
            { name: "Necklaces", image: "/images/image1.png" },
            { name: "Earcuffs", image: "/images/image2.png" },
            { name: "Earrings", image: "/images/image3.png" },
            { name: "Sets", image: "/images/image4.png" }
          ].map((cat, idx) => (
            <Link to="/shop" key={idx} className="group relative aspect-[4/5] bg-gray-100 overflow-hidden rounded-sm block animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
              <img src={cat.image} alt={cat.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute bottom-8 left-8 flex w-[calc(100%-4rem)] items-center justify-between text-white border-b border-transparent group-hover:border-white/30 pb-2 transition-all">
                <span className="font-headline font-extrabold uppercase tracking-[0.15em] text-sm md:text-base">{cat.name}</span>
                <ArrowRight size={18} className="transform group-hover:translate-x-2 transition-transform duration-300" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Collection Grid */}
      <section className="container mx-auto px-6 lg:px-12 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 border-b border-border/80 pb-6 gap-4">
          <div>
            <span className="font-headline tracking-widest text-[10px] text-gray-500 uppercase mb-2 block">Curated</span>
            <h2 className="font-headline text-2xl md:text-3xl font-extrabold tracking-[0.15em] uppercase">New Arrivals</h2>
          </div>
          <Link to="/shop" className="text-xs font-headline font-bold uppercase tracking-widest text-primary hover:text-gray-500 transition-colors mt-4 md:mt-0 underline underline-offset-[6px]">
            View All
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Editorial / Lookbook Section */}
      <section className="w-full bg-white py-32 overflow-hidden border-t border-border/40 mt-16">
        <div className="container mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center gap-16 md:gap-24">
          <div className="flex-1 space-y-8 order-2 md:order-1">
            <span className="font-headline tracking-widest text-[10px] text-gray-400 border border-gray-200 px-3 py-1 uppercase rounded-sm">The Saajaviii Promise</span>
            <h2 className="font-headline font-extrabold text-4xl lg:text-5xl tracking-widest uppercase leading-[1.1] mt-6 text-primary">
              Crafted for<br/>Everyday<br/>Elegance.
            </h2>
            <p className="text-gray-500 leading-relaxed font-light max-w-md pt-4 text-sm md:text-base">
              Each piece in our collection is meticulously handcrafted using premium metals and ethically sourced stones. Designed to be stacked, layered, and worn every single day without losing their luster.
            </p>
            <div className="pt-4">
              <Link to="/shop" className="inline-flex items-center justify-center font-headline font-bold tracking-[0.1em] text-xs uppercase transition-all duration-300 py-4 px-8 border border-border text-primary hover:bg-gray-50 active:scale-[0.98]">
                Read Our Story
              </Link>
            </div>
          </div>
          <div className="flex-1 w-full relative order-1 md:order-2 h-[500px] md:h-[600px]">
            <div className="absolute top-0 right-0 w-[80%] h-[90%] bg-gray-100 overflow-hidden shadow-sm">
              <img src="/images/prod_6.png" alt="Jewelry Lookbook 1" className="w-full h-full object-cover object-top" />
            </div>
            <div className="absolute bottom-0 left-0 w-[55%] h-[60%] bg-white border-[8px] border-white overflow-hidden shadow-2xl">
              <img src="/images/prod_5.png" alt="Jewelry Lookbook 2" className="w-full h-full object-cover object-center" />
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / IG Grid */}
      <section className="container mx-auto px-6 lg:px-12 py-32 border-t border-border/40">
        <div className="text-center mb-16">
          <span className="font-headline tracking-[0.2em] text-[10px] text-gray-500 uppercase mb-3 block">Social Proof</span>
          <h2 className="font-headline text-2xl md:text-3xl font-extrabold tracking-widest uppercase text-primary">Spotted in Saajaviii</h2>
          <a href="#" className="inline-block text-sm text-gray-400 mt-4 hover:text-primary transition-colors hover:underline underline-offset-4">@saajaviii</a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[
            "/images/prod_1.png",
            "/images/prod_2.png",
            "/images/prod_3.png",
            "/images/prod_4.png"
          ].map((src, idx) => (
             <div key={idx} className="aspect-square bg-gray-100 overflow-hidden relative group cursor-pointer shadow-sm">
               <img src={src} alt={`Instagram ${idx}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1s]" />
               <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                 <span className="text-white font-headline uppercase text-[10px] tracking-[0.2em] font-bold border-b border-white pb-1">Shop Look</span>
               </div>
             </div>
          ))}
        </div>
      </section>

      {/* Newsletter Incentive Banner */}
      <div className="px-6 lg:px-12 pb-24">
        <section className="bg-primary text-white py-24 rounded-sm relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 -m-24 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -m-24 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative z-10 container mx-auto px-6 text-center max-w-2xl">
            <h2 className="font-headline font-extrabold text-3xl md:text-4xl uppercase tracking-[0.15em] mb-6 leading-tight">
              Join Saajaviii.<br/>Get 15% Off.
            </h2>
            <p className="text-white/70 text-sm md:text-base mb-10 leading-relaxed font-light">
              Sign up to receive an exclusive welcome discount, 
              early access to limited jewelry drops, and curated styling tips.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email address" 
                className="flex-1 bg-white/5 border border-white/20 px-6 py-4 text-sm focus:outline-none focus:border-white focus:bg-white/10 transition-colors rounded-sm text-center sm:text-left placeholder:text-white/40"
              />
              <button className="bg-white text-primary font-headline font-bold uppercase tracking-widest text-[11px] px-8 py-4 hover:bg-gray-100 transition-colors rounded-sm active:scale-[0.98]">
                Subscribe
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
