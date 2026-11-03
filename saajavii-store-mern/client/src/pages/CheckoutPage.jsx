import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, ShieldCheck, CheckCircle, Loader2, MapPin, User, Truck, CreditCard, Phone, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import AddressForm from '../components/ui/AddressForm';

const CheckoutPage = () => {
  const { state, dispatch, cartTotal } = useCart();
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const phoneInputRef = useRef(null);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [saveToProfile, setSaveToProfile] = useState(false);

  const [phoneError, setPhoneError] = useState('');
  const [checkoutStatus, setCheckoutStatus] = useState('idle'); // idle, loading, success, error
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      if (!customerName) setCustomerName(user.name || '');
      if (!customerEmail) setCustomerEmail(user.email || '');
      if (!phone) setPhone(user.phone || '');
      if (!shippingAddress) setShippingAddress(user.address || '');
    }
  }, [user]);

  // Redirect if cart is empty and not in success state
  useEffect(() => {
    if (state.items.length === 0 && checkoutStatus !== 'success') {
      navigate('/shop');
    }
  }, [state.items, checkoutStatus, navigate]);

  const safeParseJSON = async (res) => {
    const text = await res.text();
    if (!text || !text.trim()) return {};
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error('Invalid JSON response:', text);
      return { error: text || 'Server returned invalid response' };
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setPhoneError('');

    if (!customerName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!customerEmail.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    const cleanedPhone = phone.replace(/\D/g, '').slice(0, 10);
    if (!cleanedPhone) {
      setPhoneError('Mobile number is required before proceeding to payment.');
      setErrorMsg('Please enter your 10-digit mobile number for delivery updates before proceeding to payment.');
      phoneInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      phoneInputRef.current?.focus();
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setPhoneError('Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9).');
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      phoneInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      phoneInputRef.current?.focus();
      return;
    }

    if (!shippingAddress.trim()) {
      setErrorMsg('Please provide a complete shipping address.');
      return;
    }

    setCheckoutStatus('loading');

    try {
      // 1. Create Payment Order Intent from Backend
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: cartTotal }),
        credentials: 'include'
      });

      const orderData = await safeParseJSON(orderRes);
      if (!orderRes.ok) throw new Error(orderData.error || 'Failed to initialize payment');

      // Helper function to create order record in MongoDB
      const finalizeOrder = async (paymentId = `pay_mock_${Date.now()}`) => {
        const createOrderRes = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            customerPhone: cleanedPhone,
            shippingAddress: shippingAddress.trim(),
            products: state.items.map(item => ({
              productId: item._id || item.id,
              quantity: item.quantity
            })),
            totalAmount: cartTotal
          }),
          credentials: 'include'
        });

        const dbOrderData = await safeParseJSON(createOrderRes);
        if (!createOrderRes.ok) throw new Error(dbOrderData.error || 'Failed to record order');

        if (user) {
          try {
            // Automatically remember phone number for the user's future checkouts
            const newAddress = saveToProfile ? shippingAddress.trim() : (user.address || shippingAddress.trim());
            await updateProfile(customerName.trim(), newAddress, cleanedPhone);
          } catch (err) {
            console.error('Non-critical profile save error:', err);
          }
        }

        setCheckoutStatus('success');
        setTimeout(() => {
          dispatch({ type: 'CLEAR_CART' });
          navigate(user ? '/account' : '/shop');
        }, 2000);
      };

      // 2. Open Razorpay Window Native Popup Modal
      if (window.Razorpay) {
        const options = {
          key: orderData.key || 'rzp_test_TS4mrxA9M1Ds7f',
          amount: orderData.amount || Math.round(cartTotal * 100),
          currency: orderData.currency || 'INR',
          name: "Saajaviii Store",
          description: "Fine Jewelry Order Payment",
          order_id: orderData.id,
          handler: async function (response) {
            try {
              setCheckoutStatus('loading');
              
              if (response.razorpay_order_id && response.razorpay_payment_id && response.razorpay_signature) {
                const verifyRes = await fetch('/api/payments/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature
                  }),
                  credentials: 'include'
                });
                const verifyData = await safeParseJSON(verifyRes);
                if (!verifyRes.ok) throw new Error(verifyData.message || verifyData.error || 'Payment verification failed');
              }

              await finalizeOrder(response.razorpay_payment_id || `pay_${Date.now()}`);
            } catch (err) {
              setErrorMsg(err.message);
              setCheckoutStatus('error');
            }
          },
          prefill: {
            name: customerName.trim(),
            email: customerEmail.trim(),
            contact: cleanedPhone
          },
          theme: {
            color: "#1c1b1b"
          },
          modal: {
            ondismiss: function() {
              setCheckoutStatus('idle');
            }
          }
        };

        const razorpayInstance = new window.Razorpay(options);
        razorpayInstance.on('payment.failed', function (response) {
          console.error(response.error);
          setErrorMsg(response.error.description || 'Payment failed or cancelled.');
          setCheckoutStatus('idle');
        });

        razorpayInstance.open();
      } else {
        await finalizeOrder();
      }

    } catch (err) {
      console.error('Order checkout error:', err);
      setErrorMsg(err.message || 'There was an issue processing your order. Please try again.');
      setCheckoutStatus('error');
    }
  };

  if (checkoutStatus === 'success') {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-background px-6">
        <div className="max-w-md w-full bg-white p-8 rounded-sm shadow-xl text-center space-y-6 animate-slide-up border border-border/60">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={36} />
          </div>
          <div>
            <h1 className="font-headline font-extrabold text-2xl uppercase tracking-widest text-primary mb-2">Order Confirmed!</h1>
            <p className="text-gray-500 text-sm">Thank you for your purchase, {customerName}. Your order is being processed.</p>
          </div>
          <div className="p-4 bg-gray-50 text-left text-xs font-mono rounded-sm border border-gray-100 space-y-2">
            <div>
              <p className="text-gray-400 uppercase tracking-widest mb-0.5">Delivering to:</p>
              <p className="text-gray-800">{shippingAddress}</p>
            </div>
            {phone && (
              <div>
                <p className="text-gray-400 uppercase tracking-widest mb-0.5">Contact Mobile:</p>
                <p className="text-gray-800 font-bold">+91 {phone.replace(/\D/g, '').slice(0, 10)}</p>
              </div>
            )}
          </div>
          <p className="text-xs text-gray-400 font-headline uppercase tracking-widest animate-pulse">Redirecting to your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24 bg-background">
      <div className="container mx-auto px-6 lg:px-12 max-w-6xl">
        {/* Header Breadcrumb */}
        <div className="flex items-center justify-between mb-8 border-b border-border/60 pb-6">
          <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-headline font-bold uppercase tracking-widest text-gray-500 hover:text-primary transition-colors">
            <ArrowLeft size={16} /> Back to Shop
          </Link>
          <div className="flex items-center gap-2 text-xs font-headline uppercase tracking-widest text-gray-400">
            <ShieldCheck size={16} className="text-green-600" />
            <span>256-Bit Encrypted Checkout</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Form Details */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white p-6 md:p-8 rounded-sm border border-border/60 shadow-sm space-y-6">
              <h2 className="font-headline font-bold text-lg uppercase tracking-widest text-primary flex items-center gap-2">
                <User size={18} /> Contact & Delivery Details
              </h2>

              {errorMsg && (
                <div className="p-4 bg-red-50 text-red-700 text-xs font-headline uppercase tracking-widest rounded-sm border border-red-200">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handlePlaceOrder} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full border border-border/80 px-4 py-3 text-sm focus:outline-none focus:border-primary rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full border border-border/80 px-4 py-3 text-sm focus:outline-none focus:border-primary rounded-sm"
                    />
                  </div>
                </div>

                <div className={`p-3.5 rounded-sm transition-all border ${phoneError ? 'bg-red-50/50 border-red-400 shadow-sm' : 'bg-gray-50/40 border-border/60'}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10px] font-headline font-bold uppercase tracking-widest text-gray-700 flex items-center gap-1.5">
                      <span>Mobile Number</span>
                      <span className="text-red-500 font-bold">*</span>
                      <span className="text-[9px] font-normal text-gray-400 lowercase">(required for payment)</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {user?.phone && phone === user.phone && (
                        <span className="text-[9px] text-green-700 bg-green-100/70 border border-green-200 px-2 py-0.5 rounded-xs font-headline font-bold uppercase tracking-wider">
                          ✓ Saved Profile
                        </span>
                      )}
                      <span className={`text-[10px] font-mono ${phone.replace(/\D/g, '').length === 10 ? 'text-green-600 font-bold' : 'text-gray-400'}`}>
                        {phone.replace(/\D/g, '').slice(0, 10).length}/10 digits
                      </span>
                    </div>
                  </div>
                  <div className="flex">
                    <span className="inline-flex items-center px-3.5 border border-r-0 border-border/80 bg-white text-gray-700 text-xs font-semibold rounded-l-sm select-none">
                      🇮🇳 +91
                    </span>
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      required
                      maxLength={10}
                      value={phone.replace(/\D/g, '').slice(0, 10)}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setPhone(val);
                        if (phoneError) setPhoneError('');
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="9876543210"
                      className={`w-full bg-white border px-4 py-3 text-sm focus:outline-none rounded-r-sm font-mono tracking-wider transition-colors ${
                        phoneError 
                          ? 'border-red-500 focus:border-red-600 bg-red-50/20' 
                          : 'border-border/80 focus:border-primary'
                      }`}
                    />
                  </div>
                  {phoneError ? (
                    <p className="text-[11px] text-red-600 font-medium mt-1.5 flex items-center gap-1 animate-pulse">
                      <span>⚠️</span> {phoneError}
                    </p>
                  ) : (
                    <p className="text-[10px] text-gray-500 mt-1.5">
                      Couriers require this for dispatch, real-time shipment SMS & OTP delivery verification
                    </p>
                  )}
                </div>

                {/* Delivery Address Form */}
                <div className="pt-2">
                  <AddressForm
                    value={shippingAddress}
                    onChange={(formattedAddress) => {
                      setShippingAddress(formattedAddress);
                      if (errorMsg) setErrorMsg('');
                    }}
                  />
                </div>

                {user && (
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="saveProfile"
                      checked={saveToProfile}
                      onChange={(e) => setSaveToProfile(e.target.checked)}
                      className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                    />
                    <label htmlFor="saveProfile" className="text-xs text-gray-600 cursor-pointer font-headline uppercase tracking-wider">
                      Save this address to my profile for future orders
                    </label>
                  </div>
                )}
              </form>
            </div>

            {/* Payment Method Badge */}
            <div className="bg-white p-6 rounded-sm border border-border/60 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CreditCard size={24} className="text-gray-400" />
                <div>
                  <h3 className="font-headline font-bold text-xs uppercase tracking-widest">Razorpay Payment Gateway</h3>
                  <p className="text-xs text-gray-500 mt-0.5">UPI (Google Pay/PhonePe/Paytm), Cards, NetBanking, Wallets</p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest bg-green-50 text-green-700 px-3 py-1 rounded-full">
                Active
              </span>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 md:p-8 rounded-sm border border-border/60 shadow-sm space-y-6 sticky top-28">
              <h2 className="font-headline font-bold text-lg uppercase tracking-widest text-primary flex items-center justify-between border-b border-border/60 pb-4">
                <span>Order Summary</span>
                <span className="text-xs text-gray-500 font-normal">({state.items.length} items)</span>
              </h2>

              {/* Items List */}
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {state.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-center">
                    <div className="w-14 aspect-[3/4] bg-gray-100 rounded-sm overflow-hidden shrink-0 border border-gray-100">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop";
                        }}
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-headline font-bold text-xs uppercase tracking-wider truncate">{item.name}</h4>
                      <p className="text-[10px] text-gray-400 uppercase mt-0.5">Qty: {item.quantity} · Size: {item.size}</p>
                    </div>
                    <p className="text-xs font-bold text-primary">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-border/60 pt-4 space-y-3">
                <div className="flex justify-between text-xs text-gray-500 font-headline uppercase tracking-wider">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 font-headline uppercase tracking-wider">
                  <span className="flex items-center gap-1.5"><Truck size={14} /> Insured Shipping</span>
                  <span className="text-green-600 font-bold">FREE</span>
                </div>
                <div className="border-t border-border/60 pt-3 flex justify-between items-center">
                  <span className="font-headline font-extrabold text-sm uppercase tracking-widest text-primary">Total</span>
                  <span className="font-headline font-extrabold text-xl text-primary">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Place Order CTA */}
              <button
                onClick={handlePlaceOrder}
                disabled={checkoutStatus === 'loading'}
                className="w-full bg-primary text-white font-headline font-bold uppercase tracking-widest text-xs py-4 px-8 hover:bg-primary/90 transition-all rounded-sm shadow-md active:scale-[0.98] disabled:opacity-50"
              >
                {checkoutStatus === 'loading' ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 size={16} className="animate-spin" /> Launching Razorpay...
                  </span>
                ) : (
                  `Pay & Place Order · ₹${cartTotal.toLocaleString('en-IN')}`
                )}
              </button>

              {phone.replace(/\D/g, '').length !== 10 && (
                <div className="p-2.5 bg-amber-50 border border-amber-200/80 rounded-sm text-center">
                  <p className="text-[10px] text-amber-800 font-headline uppercase tracking-wider font-bold">
                    ⚠️ Mobile Number Required
                  </p>
                  <p className="text-[10px] text-amber-700 mt-0.5">
                    Please provide your 10-digit mobile number to proceed to payment.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
