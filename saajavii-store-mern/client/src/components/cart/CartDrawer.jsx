import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';

const CartDrawer = ({ isOpen, onClose }) => {
  const { state, dispatch, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleProceedToCheckout = () => {
    onClose();
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  const handleUpdate = (item, quantity) => {
    if (quantity < 1) return;
    dispatch({ type: 'UPDATE_QUANTITY', payload: { ...item, quantity } });
  };

  const handleRemove = (item) => {
    dispatch({ type: 'REMOVE_ITEM', payload: item });
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-primary/20 backdrop-blur-sm z-[60] transition-opacity"
          onClick={onClose}
        />
      )}
      
      <div 
        className={`fixed top-0 right-0 bottom-0 w-full md:w-[460px] bg-background z-[70] transform transition-transform duration-500 ease-in-out shadow-[-10px_0_30px_rgba(0,0,0,0.05)] flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50 bg-white">
          <h2 className="font-headline font-bold text-lg uppercase tracking-widest flex items-center gap-2">
            Shopping Bag <span className="text-xs text-gray-400 font-normal">({state.items.length})</span>
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Drawer Body: Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {state.items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 space-y-4">
              <span className="text-4xl text-gray-300">🛍️</span>
              <p className="font-headline tracking-wider uppercase text-sm">Your bag is empty</p>
              <button 
                onClick={() => { onClose(); navigate('/shop'); }}
                className="text-xs font-headline font-bold uppercase tracking-widest text-primary underline underline-offset-4"
              >
                Explore Jewelry Collection
              </button>
            </div>
          ) : (
            state.items.map((item, idx) => (
              <div key={`${item.id || item._id}-${item.size}-${idx}`} className="flex gap-4 p-4 bg-white rounded-sm border border-border/50 shadow-sm animate-fade-in">
                <div className="w-20 aspect-[3/4] bg-gray-100 rounded-sm overflow-hidden shrink-0 relative">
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
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-headline font-bold text-xs uppercase tracking-wider pr-2 truncate">{item.name}</h3>
                      <button onClick={() => handleRemove(item)} className="text-gray-400 hover:text-error transition-colors p-1">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <p className="text-xs font-medium text-gray-600 mt-1">₹{item.price.toLocaleString('en-IN')}</p>
                    {item.size && <p className="text-[10px] text-gray-400 mt-0.5 uppercase">Size: {item.size}</p>}
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-border rounded-sm">
                      <button 
                        onClick={() => handleUpdate(item, item.quantity - 1)}
                        className="px-2.5 py-0.5 hover:bg-gray-50 transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2 text-xs font-medium min-w-[28px] text-center">{item.quantity}</span>
                      <button 
                        onClick={() => handleUpdate(item, item.quantity + 1)}
                        className="px-2.5 py-0.5 hover:bg-gray-50 transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="font-bold text-xs">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer: Subtotal & Primary CTA */}
        {state.items.length > 0 && (
          <div className="p-6 bg-white border-t border-border/50 shadow-[0_-10px_30px_rgba(0,0,0,0.02)] flex flex-col gap-4">
            <div className="flex items-center justify-between text-xs text-gray-500 uppercase font-headline tracking-wider">
              <span className="flex items-center gap-1.5"><Truck size={14} /> Insured Shipping</span>
              <span className="text-green-600 font-bold">FREE</span>
            </div>
            
            <div className="flex justify-between items-center my-1 border-t border-border/40 pt-3">
              <span className="font-headline font-extrabold uppercase tracking-widest text-sm text-primary">Subtotal</span>
              <span className="font-headline font-extrabold text-xl text-primary">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>

            <Button className="w-full py-4 flex items-center justify-center gap-2 group" onClick={handleProceedToCheckout}>
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[9px] text-gray-400 uppercase tracking-widest font-headline">
              <ShieldCheck size={13} className="text-green-600" />
              <span>Complimentary Insured Delivery & Lifetime Guarantee</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
