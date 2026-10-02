import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, X, Search, User, LayoutDashboard, Sun, Moon } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useProducts } from '../../context/ProductContext';
import { useTheme } from '../../context/ThemeContext';
import CartDrawer from '../cart/CartDrawer';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { state, dispatch, cartCount } = useCart();
  const { user, logout } = useAuth();
  const { products } = useProducts();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchResults = searchQuery.length > 1 
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleSearchResultClick = (id) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    navigate(`/product/${id}`);
  };

  const menuLinks = [
    { name: 'Home', path: '/' },
    { name: 'Necklaces', path: '/shop?category=Necklaces' },
    { name: 'Earcuffs', path: '/shop?category=Earcuffs' },
    { name: 'Earrings', path: '/shop?category=Earrings' },
    { name: 'Sets', path: '/shop?category=Sets' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full ${
          (isHome && !isScrolled) 
            ? 'bg-transparent py-6 text-white' 
            : 'bg-white dark:bg-[#1a1919] border-b border-border py-4 text-primary dark:text-[#faf8f6] shadow-sm'
        }`}
      >
        <div className="container mx-auto px-6 lg:px-12 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 -ml-2 hover:opacity-70 transition-opacity"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} strokeWidth={1.5} />
            </button>
            <nav className="hidden md:flex gap-8 md:ml-2 items-center">
              <Link to="/" className="text-xl font-headline font-extrabold tracking-[0.2em] uppercase hover:opacity-70 transition-opacity">Saajaviii</Link>
            </nav>
          </div>

          <Link to="/" className="md:hidden absolute left-1/2 -translate-x-1/2">
            <h1 className="font-headline font-extrabold text-xl tracking-[0.2em] uppercase">Saajaviii</h1>
          </Link>

          <div className="flex items-center gap-3 md:gap-5">
            {/* Theme Toggle Button */}
            <button 
              onClick={toggleTheme}
              className="p-2 hover:opacity-70 transition-opacity"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? (
                <Sun size={20} strokeWidth={1.5} className="text-amber-400" />
              ) : (
                <Moon size={20} strokeWidth={1.5} />
              )}
            </button>

            <button 
              className="p-2 hover:opacity-70 transition-opacity"
              onClick={() => setIsSearchOpen(true)}
            >
              <Search size={22} strokeWidth={1.5} />
            </button>
            <Link to={user ? "/account" : "/login"} className="hidden md:flex p-2 hover:opacity-70 transition-opacity items-center gap-2">
              <User size={22} strokeWidth={1.5} />
              {user ? (
                <span className="hidden lg:block font-headline text-[10px] font-bold uppercase tracking-widest">{user?.name?.split(' ')[0] || 'User'}</span>
              ) : (
                <span className="hidden lg:block font-headline text-[10px] font-bold uppercase tracking-widest">Sign In</span>
              )}
            </Link>
            {user && user.email && ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'].includes(user.email.toLowerCase()) && (
              <Link to="/admin" className="hidden md:flex p-2 hover:opacity-70 transition-opacity items-center gap-2" title="Admin Dashboard">
                <LayoutDashboard size={22} strokeWidth={1.5} />
                <span className="hidden lg:block font-headline text-[10px] font-bold uppercase tracking-widest">Dashboard</span>
              </Link>
            )}
            <button 
              className="hidden md:block relative p-2 hover:opacity-70 transition-opacity"
              onClick={() => dispatch({ type: 'TOGGLE_CART' })}
            >
              <ShoppingBag size={22} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <div className={`fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
        isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`} onClick={() => setIsMobileMenuOpen(false)}>
        <div 
          className={`absolute top-0 left-0 bottom-0 w-[280px] bg-white dark:bg-[#1e1d1d] shadow-2xl transition-transform duration-300 ease-out p-8 flex flex-col ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-8">
            <span className="font-headline font-extrabold text-xl tracking-[0.2em] uppercase">Menu</span>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              <X size={24} strokeWidth={1.5} />
            </button>
          </div>

          <button 
            onClick={toggleTheme}
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#262525] rounded-sm mb-6 font-headline text-xs font-bold uppercase tracking-widest"
          >
            <span>Appearance</span>
            <span className="flex items-center gap-1.5 text-primary">
              {theme === 'dark' ? <><Sun size={14} className="text-amber-400" /> Dark Mode</> : <><Moon size={14} /> Light Mode</>}
            </span>
          </button>

          <nav className="flex flex-col gap-5 mb-8">
            {user && user.email && ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'].includes(user.email.toLowerCase()) && (
              <Link 
                to="/admin" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="font-headline text-sm font-bold uppercase tracking-[0.2em] text-primary hover:opacity-70 transition-colors border-b border-gray-100 dark:border-gray-800 pb-2"
              >
                Dashboard
              </Link>
            )}
            {menuLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="font-headline text-sm font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-5">
            <Link 
              to={user ? "/account" : "/login"} 
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-4 group"
            >
              <div className="w-10 h-10 rounded-full bg-gray-50 dark:bg-[#262525] flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                <User size={20} strokeWidth={1.5} />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-[10px] font-bold uppercase tracking-widest text-gray-400">Account</span>
                <span className="font-headline text-xs font-bold uppercase tracking-[0.1em]">{user ? (user?.name?.split(' ')[0] || 'User') : 'Sign In'}</span>
              </div>
            </Link>

            <button 
              onClick={() => {
                setIsMobileMenuOpen(false);
                dispatch({ type: 'TOGGLE_CART' });
              }}
              className="flex items-center gap-4 group text-left"
            >
              <div className="w-10 h-10 rounded-full bg-gray-50 dark:bg-[#262525] flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors relative">
                <ShoppingBag size={20} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-white border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-[10px] font-bold uppercase tracking-widest text-gray-400">Shopping Bag</span>
                <span className="font-headline text-xs font-bold uppercase tracking-[0.1em]">Items ({cartCount})</span>
              </div>
            </button>
            
            {user && (
              <button 
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                  navigate('/');
                }}
                className="mt-2 text-[10px] font-headline font-bold uppercase tracking-widest text-red-400 hover:text-red-600 transition-colors text-left"
              >
                Logout Account
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="absolute inset-0" onClick={() => setIsSearchOpen(false)}></div>
          
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#1e1d1d] shadow-2xl rounded-sm overflow-hidden animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center border-b border-gray-100 dark:border-gray-800 px-6 py-4 bg-white dark:bg-[#1e1d1d] sticky top-0 z-10">
              <Search className="text-gray-400" size={20} strokeWidth={1.5} />
              <input 
                type="text" 
                autoFocus
                placeholder="Search for elegant jewelry..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-sm font-body text-primary placeholder:text-gray-400"
              />
              <button onClick={() => setIsSearchOpen(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-primary rounded-full transition-colors hidden sm:block">
                <span className="text-[10px] font-headline font-bold uppercase tracking-widest px-2">ESC</span>
              </button>
              <button onClick={() => setIsSearchOpen(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-primary rounded-full transition-colors sm:hidden">
                 <X size={18} />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto">
              {searchQuery.length > 1 && searchResults.length === 0 && (
                <p className="text-gray-400 text-center py-12 font-headline uppercase tracking-widest text-[11px]">No results found for "{searchQuery}"</p>
              )}

              {searchResults.length > 0 && (
                <div className="p-2 pb-4">
                  <div className="px-4 py-3">
                    <span className="font-headline text-[10px] uppercase font-bold tracking-[0.2em] text-gray-400">Products</span>
                  </div>
                  {searchResults.map(product => (
                    <div 
                      key={product.id || product._id} 
                      onClick={() => handleSearchResultClick(product.id || product._id)}
                      className="flex items-center gap-4 group cursor-pointer p-3 mx-2 hover:bg-gray-50 dark:hover:bg-[#262525] rounded-sm transition-colors border border-transparent hover:border-border/30"
                    >
                      <div className="relative w-12 h-16 rounded-sm border border-gray-100 dark:border-gray-800 overflow-hidden shrink-0">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col flex-1">
                        <span className="font-headline text-[9px] uppercase tracking-[0.15em] text-gray-400 mb-0.5">{product.category}</span>
                        <h3 className="font-headline font-bold text-xs uppercase tracking-widest group-hover:text-primary transition-colors truncate">{product.name}</h3>
                      </div>
                      <p className="text-xs text-gray-500 font-medium">₹{product.price.toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={state.isOpen} onClose={() => dispatch({ type: 'TOGGLE_CART' })} />
    </>
  );
};

export default Navbar;
