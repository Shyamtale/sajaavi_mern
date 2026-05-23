import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { X, Minus, Plus, Trash2, Loader2, CheckCircle, Navigation, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import Button from '../ui/Button';

const CartDrawer = ({ isOpen, onClose }) => {
  const { state, dispatch, cartTotal } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [checkoutStatus, setCheckoutStatus] = useState('idle');
  const [addressMode, setAddressMode] = useState(user?.address ? 'saved' : 'manual');
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [addressError, setAddressError] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  const handleCheckout = async () => {
    if (state.items.length === 0) return;
    setAddressError('');
    
    if (!shippingAddress.trim() || isLocating) {
      setAddressError('Please provide a valid shipping destination before proceeding.');
      return;
    }

    setCheckoutStatus('loading');

    try {
      // 1. Tell Backend to Generate a Secure Razorpay Order Intent
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ totalAmount: cartTotal }),
        credentials: 'include'
      });
      
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error('Failed to secure payment intent');

      // 2. Open Razorpay Window Native Popup
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Loaded from local .env
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Saajaviii",
        description: "Premium Jewelry Checkout",
        order_id: orderData.id,
        handler: async function (response) {
          // 3. Payment Succeeded on Frontend -> Send Cryptographic Proof to Backend for Verification
          try {
            setCheckoutStatus('loading');
            const verifyPayload = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              customerName: user ? user.name : 'Guest Customer',
              customerEmail: user ? user.email : 'guest@saajaviii.com',
              shippingAddress: shippingAddress,
              products: state.items.map(item => ({
                productId: item._id || item.id,
                quantity: item.quantity
              })),
              totalAmount: cartTotal
            };

            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(verifyPayload),
              credentials: 'include'
            });

            if (!verifyRes.ok) throw new Error('Payment Signature Fake or Declined');
            
            // 4. Fully Verified and Inserted into MongoDB securely
            setCheckoutStatus('success');
            setTimeout(() => {
              state.items.forEach(item => dispatch({ type: 'REMOVE_ITEM', payload: item }));
              setCheckoutStatus('idle');
              onClose();
            }, 2500);

          } catch (verificationError) {
             console.error(verificationError);
             setCheckoutStatus('error');
             setTimeout(() => setCheckoutStatus('idle'), 2000);
          }
        },
        prefill: {
          name: user ? user.name : "",
          email: user ? user.email : "",
        },
        theme: {
          color: "#1c1b1b"
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', function (response){
        console.error(response.error);
        setCheckoutStatus('error');
        setTimeout(() => setCheckoutStatus('idle'), 2000);
      });
      
      razorpayInstance.open();
      
    } catch (err) {
      console.error(err);
      setCheckoutStatus('error');
      setTimeout(() => setCheckoutStatus('idle'), 2000);
    }
  };

  const handleUpdate = (item, quantity) => {
    if (quantity < 1) return;
    dispatch({ type: 'UPDATE_QUANTITY', payload: { ...item, quantity } });
  };

  const handleRemove = (item) => {
    dispatch({ type: 'REMOVE_ITEM', payload: item });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setAddressError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setAddressError('');
    setAddressMode('gps');
    setShippingAddress('Locating...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          
          if (data && data.display_name) {
            setShippingAddress(data.display_name);
          } else {
            setAddressError('Could not resolve address from coordinates.');
            setShippingAddress('');
          }
        } catch (error) {
          setAddressError('Error contacting location service.');
          setShippingAddress('');
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        setAddressError('Please allow location permissions in your browser.');
        setShippingAddress('');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-primary/20 backdrop-blur-sm z-[60] transition-opacity"
          onClick={onClose}
        />
      )}
      
      {/* Drawer */}
      <div 
        className={cn(
          "fixed top-0 right-0 bottom-0 w-full md:w-[480px] bg-background z-[70] transform transition-transform duration-500 ease-in-out shadow-[-10px_0_30px_rgba(0,0,0,0.05)] flex flex-col",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-6 border-b border-border/50 bg-white">
          <h2 className="font-headline font-bold text-lg uppercase tracking-widest">Shopping Bag</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {state.items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 space-y-4">
              <span className="text-4xl text-gray-300">🛍️</span>
              <p className="font-headline tracking-wider uppercase text-sm">Your bag is empty</p>
            </div>
          ) : (
            state.items.map((item, idx) => (
              <div key={`${item.id}-${item.size}-${idx}`} className="flex gap-4 p-4 bg-white rounded-sm border border-border/50 shadow-sm animate-fade-in">
                <div className="w-24 aspect-[3/4] bg-gray-100 rounded-sm overflow-hidden shrink-0 relative">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-headline font-bold text-xs uppercase tracking-wider pr-4">{item.name}</h3>
                      <button onClick={() => handleRemove(item)} className="text-gray-400 hover:text-error transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-sm font-medium mt-1">₹{item.price.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-500 mt-1 uppercase">Size: {item.size}</p>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center border border-border rounded-sm">
                      <button 
                        onClick={() => handleUpdate(item, item.quantity - 1)}
                        className="px-3 py-1 hover:bg-gray-50 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-2 text-sm font-medium min-w-[32px] text-center">{item.quantity}</span>
                      <button 
                        onClick={() => handleUpdate(item, item.quantity + 1)}
                        className="px-3 py-1 hover:bg-gray-50 transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {state.items.length > 0 && (
          <div className="p-6 bg-white border-t border-border/50 shadow-[0_-10px_30px_rgba(0,0,0,0.02)] flex flex-col gap-4">
            
            {user && (
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                   <label className="text-[10px] font-headline font-bold uppercase tracking-widest text-gray-500">Shipping Destination</label>
                   {addressError && <span className="text-[9px] font-bold text-red-500 uppercase tracking-widest animate-pulse">{addressError}</span>}
                </div>

              {/* Address Mode Selector */}
              <div className="flex flex-wrap gap-2 p-1 bg-gray-100 rounded-sm w-fit mb-1">
                {user?.address && (
                  <button 
                    onClick={() => { setAddressMode('saved'); setShippingAddress(user.address); setAddressError(''); }}
                    className={`px-3 py-1.5 text-[9px] uppercase font-bold tracking-widest rounded-sm transition-all ${addressMode === 'saved' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    Saved Profile
                  </button>
                )}
                <button 
                  onClick={handleGetLocation}
                  className={`px-3 py-1.5 text-[9px] uppercase font-bold tracking-widest rounded-sm transition-all flex items-center gap-1 ${addressMode === 'gps' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Navigation size={10} className={isLocating ? "animate-pulse" : ""} /> {isLocating ? 'Locating...' : 'Current Location'}
                </button>
                <button 
                  onClick={() => { setAddressMode('manual'); setShippingAddress(''); setAddressError(''); }}
                  className={`px-3 py-1.5 text-[9px] uppercase font-bold tracking-widest rounded-sm transition-all ${addressMode === 'manual' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  Type Manually
                </button>
              </div>

              {addressMode === 'saved' ? (
                <div className="p-3 bg-gray-50 border border-border text-[11px] text-gray-700 leading-relaxed font-medium rounded-sm">
                  {user.address}
                </div>
              ) : (
                <textarea 
                  rows={2}
                  value={shippingAddress === 'Locating...' ? '' : shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  disabled={isLocating}
                  className={`text-xs border p-3 outline-none rounded-sm resize-none transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${addressError ? 'border-red-500 bg-red-50/50' : 'border-border focus:border-primary'}`}
                  placeholder={isLocating ? "Waiting for GPS data..." : "123 Street, City, ZIP, Country..."}
                />
              )}
            </div>
            )}

            <div className="flex justify-between items-center my-2">
              <span className="font-headline uppercase tracking-widest text-sm text-gray-500">Subtotal</span>
              <span className="font-headline font-bold text-lg">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            {checkoutStatus === 'success' ? (
              <div className="w-full bg-green-50 text-green-700 font-headline font-bold uppercase tracking-widest text-xs py-4 flex justify-center items-center gap-2 rounded-sm shadow-sm transition-all duration-300">
                <CheckCircle size={16} /> Order Live in Admin Panel!
              </div>
            ) : !user ? (
              <Button className="w-full" onClick={() => { onClose(); router.push('/login'); }}>
                Login to Checkout
              </Button>
            ) : (
              <Button className="w-full" onClick={handleCheckout} disabled={checkoutStatus === 'loading'}>
                {checkoutStatus === 'loading' ? <span className="flex items-center gap-2 justify-center"><Loader2 className="animate-spin" size={16} /> Processing Sequence...</span> : 'Confirm & Buy'}
              </Button>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
