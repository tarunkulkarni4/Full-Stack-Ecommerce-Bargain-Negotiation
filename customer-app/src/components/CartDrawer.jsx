import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, removeFromCart, cartSubtotal, cartCount } = useCart();
  const navigate = useNavigate();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`fixed right-0 top-0 h-full w-80 bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">Cart ({cartCount})</h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-sm hover:bg-gray-200 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cartItems.length > 0 ? (
            cartItems.map((item) => (
              <div key={item.product._id} className="flex gap-3 pb-3 border-b border-gray-50">
                <img 
                  src={item.product.images?.[0] ? `http://localhost:5000${item.product.images[0]}` : 'https://via.placeholder.com/100'} 
                  alt={item.product.title} 
                  className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-medium text-gray-800 line-clamp-2">{item.product.title}</h4>
                  <p className="text-xs font-semibold text-gray-900 mt-0.5">
                    ₹{item.product.actualPrice.toLocaleString()} × {item.quantity}
                  </p>
                  <button 
                    onClick={() => removeFromCart(item.product._id)}
                    className="text-[10px] text-red-400 hover:text-red-600 mt-0.5 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center">
              <div className="text-3xl mb-2">🛒</div>
              <p className="text-sm text-gray-400">Your cart is empty</p>
              <button 
                onClick={() => { navigate('/products'); onClose(); }}
                className="mt-3 px-4 py-2 text-xs font-semibold bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
              >
                Start Shopping
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-4 border-t border-gray-100">
            <div className="flex justify-between text-sm font-semibold text-gray-900 mb-3">
              <span>Total</span>
              <span>₹{cartSubtotal.toLocaleString()}</span>
            </div>
            <button 
              onClick={() => { navigate('/cart'); onClose(); }}
              className="w-full py-2.5 text-sm font-semibold bg-violet-600 text-white rounded-xl text-center hover:bg-violet-700 transition-colors"
            >
              View Cart
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
