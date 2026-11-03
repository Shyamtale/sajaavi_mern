import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/product/ProductCard';
import { useProducts } from '../context/ProductContext';
import { ArrowRight, Truck, RefreshCcw, ShieldCheck, Star, Heart, MessageCircle, Send, Bookmark, Volume2, VolumeX, Music } from 'lucide-react';

const InstagramReel = () => {
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [isMuted, setIsMuted] = React.useState(true);
  const [isLiked, setIsLiked] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(false);
  const [likesCount, setLikesCount] = React.useState(124);
  const videoRef = React.useRef(null);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(err => console.log(err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleLike = (e) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
  };

  const handleSave = (e) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
  };

  return (
    <div className="w-full max-w-[280px] aspect-[9/16] bg-black relative rounded-sm overflow-hidden shadow-2xl mx-auto lg:mx-0 group border border-border/10">
      {/* Video Element */}
      <video
        ref={videoRef}
        src="/saajaviii_reel.mp4"
        autoPlay
        loop
        muted={isMuted}
        playsInline
        onClick={togglePlay}
        className="w-full h-full object-cover cursor-pointer"
      />

      {/* Top Header Overlay */}
      <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-black/60 to-transparent flex items-center justify-between text-white pointer-events-none z-10">
        <div className="flex items-center gap-1.5">
          {/* Circular Avatar */}
          <div className="w-6 h-6 rounded-full border border-white/20 bg-amber-950 flex items-center justify-center font-headline text-[9px] font-bold text-white overflow-hidden">
            <span>S</span>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-headline text-[10px] font-bold tracking-wider leading-none">saajaviii</span>
            <span className="text-[7px] opacity-80 mt-0.5 tracking-wide line-clamp-1">Adharsh Arjun · Violin</span>
          </div>
        </div>
        <a
          href="https://instagram.com/saajaviii"
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto px-2.5 py-0.5 bg-white/20 hover:bg-white/35 active:scale-95 transition-all rounded-full text-[8px] font-headline uppercase font-bold tracking-widest backdrop-blur-md"
        >
          View profile
        </a>
      </div>

      {/* Center Play/Pause Indicator */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/25 cursor-pointer z-10"
        >
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-sm text-white scale-110">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 5V19L19 12L8 5Z" />
            </svg>
          </div>
        </div>
      )}

      {/* Mute Button Overlay */}
      <button
        onClick={toggleMute}
        className="absolute bottom-16 right-3 p-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors z-10"
      >
        {isMuted ? (
          <VolumeX size={12} />
        ) : (
          <Volume2 size={12} />
        )}
      </button>

      {/* Bottom info and metadata overlay */}
      <div className="absolute bottom-12 left-0 right-0 pb-3 pt-6 px-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white pointer-events-none text-left z-10">
        <div className="flex items-center gap-1 text-[8px] opacity-95 tracking-wide mb-0.5">
          <Music size={8} />
          <span className="truncate max-w-[150px]">Adharsh Arjun · Kanmani Anbodu</span>
        </div>
        <p className="text-[9px] font-light opacity-90 line-clamp-1">
          Uniquely Crafted, Authentically Yours ✨
        </p>
      </div>

      {/* Interaction Icons bar at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 py-2.5 px-3.5 bg-black/95 flex items-center justify-between border-t border-white/10 text-white z-10">
        <div className="flex items-center gap-3.5">
          <button
            onClick={handleLike}
            className="hover:scale-105 active:scale-95 transition-all text-white flex items-center gap-1"
            aria-label="Like post"
          >
            <Heart
              size={16}
              fill={isLiked ? "#FF3040" : "none"}
              stroke={isLiked ? "#FF3040" : "currentColor"}
              className={isLiked ? "scale-105 transition-transform" : ""}
            />
            <span className="text-[8px] font-mono text-gray-400">{likesCount}</span>
          </button>

          <a
            href="https://instagram.com/saajaviii"
            target="_blank"
            rel="noreferrer"
            className="hover:scale-105 active:scale-95 transition-all text-white"
            aria-label="Comment on post"
          >
            <MessageCircle size={16} />
          </a>

          <a
            href="https://www.instagram.com/p/DW_jcY_Dfyc/"
            target="_blank"
            rel="noreferrer"
            className="hover:scale-105 active:scale-95 transition-all text-white"
            aria-label="Share post"
          >
            <Send size={16} />
          </a>
        </div>

        <button
          onClick={handleSave}
          className="hover:scale-105 active:scale-95 transition-all text-white"
          aria-label="Save post"
        >
          <Bookmark
            size={16}
            fill={isSaved ? "white" : "none"}
            stroke="currentColor"
          />
        </button>
      </div>
    </div>
  );
};

const HeroSection = () => {
  const [mousePos, setMousePos] = React.useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = React.useState(false);
  const heroRef = React.useRef(null);

  const handleMouseMove = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative h-screen w-full bg-black overflow-hidden group"
    >
      {/* Dark & Faint Background Image */}
      <img
        src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2670&auto=format&fit=crop"
        alt="Fine Jewelry Collection"
        className="w-full h-full object-cover object-top opacity-60 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-75"
      />

      {/* Dark Faint Base Overlay */}
      <div className="absolute inset-0 bg-black/70 transition-opacity duration-500"></div>

      {/* Pure Black Soft Faint Cursor Effect (3cm Radius) */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ease-out ${isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        style={{
          background: `radial-gradient(circle 115px at ${mousePos.x}% ${mousePos.y}%, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.08) 55%, transparent 85%)`
        }}
      />

      {/* Hero Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 mt-16 text-white z-10 pointer-events-none">
        <span className="font-headline tracking-[0.2em] uppercase text-sm mb-4 animate-slide-up pointer-events-auto" style={{ animationDelay: '0.1s' }}>
          Handcrafted Fine Jewelry
        </span>
        <h2 className="font-headline font-extrabold text-5xl md:text-7xl lg:text-8xl tracking-tight uppercase leading-[0.9] mb-8 animate-slide-up pointer-events-auto" style={{ animationDelay: '0.2s' }}>
          Radiant <br /> Elegance
        </h2>
        <Link to="/shop" className="pointer-events-auto inline-flex items-center justify-center font-headline font-bold tracking-[0.1em] text-xs uppercase transition-all duration-300 active:scale-[0.98] py-4 px-8 bg-white text-primary hover:bg-white/90 shadow-2xl animate-slide-up" style={{ animationDelay: '0.3s' }}>
          Shop the Collection
        </Link>
      </div>
    </section>
  );
};

const HomePage = () => {
  const { products, loading } = useProducts();

  if (loading) return <div className="min-h-screen flex items-center justify-center font-headline uppercase tracking-widest text-xs text-gray-400">Loading Jewelry Collection...</div>;

  const featuredProducts = products.filter(p => p.isNewProduct).slice(0, 4);

  return (
    <div className="w-full">
      {/* Hero Section with Light Beam Effect */}
      <HeroSection />

      {/* Trust Signals Value Bar */}
      <section className="bg-[#1c1b1b] dark:bg-[#141313] text-white py-4 border-y border-white/10 shadow-inner">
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
            <h2 className="font-headline text-xl md:text-3xl font-extrabold tracking-[0.15em] uppercase">Explore Shop</h2>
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
            <Link to={`/shop?category=${cat.name}`} key={idx} className="group relative aspect-[4/5] bg-gray-100 overflow-hidden rounded-sm block animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
              <img
                src={cat.image}
                alt={cat.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop";
                }}
                className="w-full h-full object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-110"
              />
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
            <h2 className="font-headline text-xl md:text-3xl font-extrabold tracking-[0.15em] uppercase">New Arrivals</h2>
          </div>
          <Link to="/shop" className="text-xs font-headline font-bold uppercase tracking-widest text-primary hover:text-gray-500 transition-colors mt-4 md:mt-0 underline underline-offset-[6px]">
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-8 md:gap-y-16">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id || product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Editorial / Lookbook Section */}
      <section className="w-full bg-white py-16 md:py-24 overflow-hidden border-t border-border/40 mt-8">
        <div className="container mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center gap-12 md:gap-24">
          <div className="flex-1 space-y-6 order-2 md:order-1">
            {/* Trust Signal / Guarantee Badge */}
            <div className="flex items-center gap-3 pb-2 animate-fade-in">
              <div className="relative flex items-center justify-center w-14 h-14">
                {/* Decorative Ribbon Tails */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex w-10 justify-between z-0">
                  <div className="w-3 h-6 bg-yellow-600/30 skew-y-[20deg] rounded-sm"></div>
                  <div className="w-3 h-6 bg-yellow-600/30 -skew-y-[20deg] rounded-sm"></div>
                </div>
                {/* Star Seal */}
                <div className="relative z-10 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-100">
                  <Star size={26} strokeWidth={1} className="fill-yellow-400 text-yellow-500 drop-shadow-sm" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xs md:text-sm text-primary uppercase tracking-[0.2em] font-headline font-extrabold">Premium Quality</span>
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-headline font-bold">100% Authentic Guarantee</span>
              </div>
            </div>

            <span className="font-headline tracking-widest text-[10px] text-gray-400 border border-gray-200 px-3 py-1 uppercase rounded-sm inline-block">The Saajaviii Promise</span>
            <h2 className="font-headline font-extrabold text-4xl lg:text-5xl tracking-widest uppercase leading-[1.1] mt-6 text-primary">
              Crafted for<br />Everyday<br />Elegance.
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
              <img src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2670&auto=format&fit=crop" alt="Jewelry Lookbook 1" className="w-full h-full object-cover object-top" />
            </div>
            <div className="absolute bottom-0 left-0 w-[55%] h-[60%] bg-white border-[8px] border-white overflow-hidden shadow-2xl z-10">
              <img src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2670&auto=format&fit=crop" alt="Jewelry Lookbook 2" className="w-full h-full object-cover object-center" />
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / IG Grid */}
      <section className="container mx-auto px-6 lg:px-12 py-32 border-t border-border/40">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-12">

          {/* Instagram Account Info & Reel */}
          <div className="w-full lg:w-1/3 flex flex-col items-center lg:items-start text-center lg:text-left">
            <span className="font-headline tracking-[0.2em] text-[10px] text-gray-500 uppercase mb-3 block">Join The Community</span>
            <h2 className="font-headline text-3xl md:text-4xl font-extrabold tracking-widest uppercase text-primary mb-6">@saajaviii</h2>
            <a href="https://instagram.com/saajaviii" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center font-headline font-bold tracking-[0.1em] text-xs uppercase py-3 px-8 border border-border text-primary hover:bg-gray-50 transition-colors mb-12 w-full md:w-auto">
              Follow Us
            </a>

            {/* Reel Video */}
            <InstagramReel />
          </div>

          {/* Static Image Grid */}
          <div className="w-full lg:w-2/3 grid grid-cols-2 gap-4 md:gap-6 h-fit">
            {[
              "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1000&auto=format&fit=crop",
              "/images/beautiful_earcuff.png",
              "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1000&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1000&auto=format&fit=crop"
            ].map((src, idx) => (
              <div key={idx} className="aspect-square bg-gray-100 overflow-hidden relative group cursor-pointer shadow-sm">
                <img src={src} alt={`Instagram ${idx}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1s]" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 z-10">
                  <span className="text-white font-headline uppercase text-[10px] tracking-[0.2em] font-bold border-b border-white pb-1">Shop Look</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* WhatsApp Assistance & Direct Order Banner */}
      <div className="px-6 lg:px-12 pb-24">
        <section className="bg-[#1c1b1b] dark:bg-[#181717] text-white py-20 px-6 rounded-sm relative overflow-hidden shadow-2xl border border-white/10">
          <div className="absolute top-0 right-0 -m-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -m-24 w-64 h-64 bg-amber-500/5 rounded-full blur-2xl"></div>

          <div className="relative z-10 container mx-auto text-center max-w-3xl">
            {/* Live Indicator Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-headline font-bold uppercase tracking-widest mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Assistance • Direct Support
            </div>

            <h2 className="font-headline font-extrabold text-2xl md:text-4xl uppercase tracking-[0.12em] mb-4 leading-tight text-white">
              Prefer Ordering or Inquiring on WhatsApp?
            </h2>

            <p className="text-white/70 text-sm md:text-base mb-10 max-w-xl mx-auto leading-relaxed font-light">
              Have questions about a piece, want to see a live video clip in natural light, or prefer placing an order directly? Our team is just a message away.
            </p>

            {/* Feature Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 text-left max-w-xl mx-auto">
              <div className="bg-white/5 border border-white/10 p-4 rounded-sm flex items-start gap-3">
                <div className="text-emerald-400 text-base mt-0.5">🎥</div>
                <div>
                  <h4 className="font-headline text-xs font-bold uppercase tracking-wider text-white">Live Video Clips</h4>
                  <p className="text-[11px] text-white/50 mt-1">See real shine & stones before placing your order</p>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 p-4 rounded-sm flex items-start gap-3">
                <div className="text-blue-400 text-base mt-0.5">📦</div>
                <div>
                  <h4 className="font-headline text-xs font-bold uppercase tracking-wider text-white">Pincode & Shipping</h4>
                  <p className="text-[11px] text-white/50 mt-1">Instant delivery estimates & express dispatch</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a
                href="https://wa.me/?text=Hi%20Saajaviii%2C%20I%20have%20a%20question%20about%20your%20handcrafted%20jewelry%20collection!"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#20ba59] text-white font-headline font-bold uppercase tracking-widest text-xs px-8 py-4 rounded-sm transition-all shadow-lg shadow-emerald-950/40 hover:scale-[1.02] active:scale-[0.98]"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564c.173.087.289.129.332.202.043.073.043.419-.101.824z" />
                </svg>
                Chat on WhatsApp
              </a>

              <Link
                to="/shop"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-headline font-bold uppercase tracking-widest text-xs px-8 py-4 rounded-sm transition-all border border-white/20 hover:border-white/40 active:scale-[0.98]"
              >
                Browse All 40 Pieces
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
