import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/product/ProductCard';
import { Package, MapPin, Heart, User as UserIcon, LogOut, CheckCircle, Navigation, AlertCircle } from 'lucide-react';
import AddressForm from '../components/ui/AddressForm';

const AccountPage = () => {
  const { user, loading: authLoading, logout, updateProfile } = useAuth();
  const { products } = useProducts();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  
  const [myOrders, setMyOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [addressInput, setAddressInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    if (user) {
      setAddressInput(user.address || '');
      setPhoneInput(user.phone || '');
      setNameInput(user.name || '');
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (activeTab === 'orders' && user) {
      const fetchMyOrders = async () => {
        try {
          setOrdersLoading(true);
          const res = await fetch('/api/orders/my-orders', { credentials: 'include' });
          if (res.ok) {
            const data = await res.json();
            setMyOrders(data);
          }
        } catch (error) {
          console.error("Error fetching orders:", error);
        } finally {
          setOrdersLoading(false);
        }
      };
      fetchMyOrders();
    }
  }, [activeTab, user]);

  if (authLoading) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-background px-6">
        <div className="font-headline tracking-widest uppercase text-gray-500 text-sm">Verifying Session...</div>
      </div>
    );
  }

  if (!user) return null;

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setSubmitMsg('');

    const cleanedPhone = phoneInput.replace(/\D/g, '').slice(0, 10);
    if (cleanedPhone && !/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setSubmitMsg('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
      setIsUpdating(false);
      return;
    }

    try {
      await updateProfile(nameInput, addressInput, cleanedPhone);
      setSubmitMsg('Profile updated successfully.');
      setTimeout(() => setSubmitMsg(''), 3000);
    } catch (err) {
      setSubmitMsg('Unable to save changes. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          
          if (data && data.display_name) {
            setAddressInput(data.display_name);
          } else {
            setLocationError('Could not resolve address from coordinates.');
          }
        } catch (error) {
          setLocationError('Error contacting location service.');
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        setLocationError('Please allow location permissions in your browser.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const wishlistProducts = products.filter(p => wishlist.includes(p.id || p._id));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen pt-32 pb-24 container mx-auto px-6 lg:px-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-border/60 pb-8 gap-4">
        <div>
          <h1 className="font-headline font-extrabold text-4xl tracking-widest uppercase mb-2">My Account</h1>
          <p className="text-gray-500 text-sm md:text-base">Welcome back, <span className="text-primary font-bold">{user.name}</span>.</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-[10px] md:text-xs font-headline font-bold uppercase tracking-widest text-gray-400 hover:text-error transition-colors">
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto scrollbar-hide">
            {[
              { id: 'orders', label: 'Order History', icon: Package },
              { id: 'wishlist', label: 'Wishlist', icon: Heart },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
              { id: 'profile', label: 'Profile Details', icon: UserIcon },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-4 text-left font-headline text-[11px] uppercase tracking-widest whitespace-nowrap transition-colors rounded-sm ${
                  activeTab === tab.id ? 'bg-primary text-white font-bold' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                <tab.icon size={16} /> {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex-1 w-full bg-white p-6 md:p-10 border border-border/40 rounded-sm">
          {activeTab === 'orders' && (
            <div>
              <h2 className="font-headline font-bold text-lg uppercase tracking-widest mb-6">Order History</h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="font-headline text-[10px] uppercase tracking-widest text-gray-500 p-4">Order Number</th>
                      <th className="font-headline text-[10px] uppercase tracking-widest text-gray-500 p-4">Date</th>
                      <th className="font-headline text-[10px] uppercase tracking-widest text-gray-500 p-4">Total</th>
                      <th className="font-headline text-[10px] uppercase tracking-widest text-gray-500 p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersLoading ? (
                      <tr><td colSpan="4" className="py-12 text-center text-sm text-gray-400 font-headline uppercase tracking-widest">Locating Orders...</td></tr>
                    ) : myOrders.length === 0 ? (
                      <tr><td colSpan="4" className="py-12 text-center text-sm text-gray-400 font-headline uppercase tracking-widest">No order history found.</td></tr>
                    ) : (
                      myOrders.map(order => (
                        <tr key={order._id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                          <td className="p-4 text-sm font-medium">#{order._id.substring(order._id.length - 6).toUpperCase()}</td>
                          <td className="p-4 text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td className="p-4 text-sm text-gray-500 font-bold">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                          <td className="p-4 text-sm">
                            <span className={`px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-full ${
                              order.status === 'Processing' ? 'bg-yellow-50 text-yellow-700' :
                              order.status === 'Shipped' ? 'bg-blue-50 text-blue-700' :
                              'bg-green-50 text-green-700'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <h2 className="font-headline font-bold text-lg uppercase tracking-widest mb-6">Your Wishlist</h2>
              {wishlistProducts.length === 0 ? (
                <div className="py-12 text-center text-gray-400">
                  <Heart size={48} className="mx-auto mb-4 opacity-20" strokeWidth={1} />
                  <p className="font-headline uppercase tracking-widest text-sm">Your wishlist is currently empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {wishlistProducts.map(product => (
                    <ProductCard key={product.id || product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6 max-w-md">
              <h2 className="font-headline font-bold text-lg uppercase tracking-widest mb-6">Saved Address</h2>
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                {submitMsg && (
                  <div className="p-4 bg-green-50 text-green-700 font-headline uppercase tracking-widest text-[10px] flex items-center gap-3">
                    <CheckCircle size={16} /> {submitMsg}
                  </div>
                )}
                
                <AddressForm 
                  value={addressInput} 
                  onChange={(formattedAddress) => setAddressInput(formattedAddress)} 
                />

                <div>
                  <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                    Delivery Contact Mobile
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 border border-r-0 border-border/60 bg-gray-50 text-gray-600 text-xs font-semibold rounded-l-sm select-none">
                      🇮🇳 +91
                    </span>
                    <input 
                      type="tel" 
                      maxLength={10}
                      value={phoneInput.replace(/\D/g, '').slice(0, 10)} 
                      onChange={e => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))} 
                      className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-r-sm font-mono tracking-wider" 
                      placeholder="9876543210"
                    />
                  </div>
                </div>
                <button type="submit" disabled={isUpdating} className="w-full bg-primary text-white font-headline font-bold uppercase tracking-widest text-xs py-4 hover:bg-primary/90 transition-colors rounded-sm active:scale-[0.98]">
                  {isUpdating ? 'Saving...' : 'Save Default Address'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="max-w-md">
              <h2 className="font-headline font-bold text-lg uppercase tracking-widest mb-6">Profile Details</h2>
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                {submitMsg && (
                  <div className="p-4 bg-green-50 text-green-700 font-headline uppercase tracking-widest text-[10px] flex items-center gap-3">
                    <CheckCircle size={16} /> {submitMsg}
                  </div>
                )}
                <div>
                  <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Full Name</label>
                  <input 
                    type="text" 
                    value={nameInput} 
                    onChange={e => setNameInput(e.target.value)}
                    className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-sm" 
                  />
                </div>
                <div>
                  <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Email Address</label>
                  <input type="email" defaultValue={user.email} disabled className="w-full border border-gray-100 bg-gray-50 py-3 px-4 text-gray-500 text-sm rounded-sm cursor-not-allowed opacity-70" />
                </div>
                <div>
                  <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                    Mobile Number
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 border border-r-0 border-border/60 bg-gray-50 text-gray-600 text-xs font-semibold rounded-l-sm select-none">
                      🇮🇳 +91
                    </span>
                    <input 
                      type="tel" 
                      maxLength={10}
                      value={phoneInput.replace(/\D/g, '').slice(0, 10)} 
                      onChange={e => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))} 
                      className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-r-sm font-mono tracking-wider" 
                      placeholder="9876543210"
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  disabled={isUpdating}
                  className="w-full sm:w-auto bg-primary text-white font-headline font-bold uppercase tracking-widest text-xs py-4 px-8 hover:bg-primary/90 transition-colors rounded-sm active:scale-[0.98]"
                >
                  {isUpdating ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
