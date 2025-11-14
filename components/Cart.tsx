import React from 'react';
import type { CartItem, RestaurantProfile } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { ShoppingCartIcon } from './icons/ShoppingCartIcon';
import { PlusIcon } from './icons/PlusIcon';
import { MinusIcon } from './icons/MinusIcon';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateCart: (cart: CartItem[]) => void;
  profile: RestaurantProfile;
}

export const Cart: React.FC<CartProps> = ({ isOpen, onClose, cartItems, onUpdateCart, profile }) => {
  const handleQuantityChange = (id: string, delta: number) => {
    const updatedCart = cartItems.map(item =>
      item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
    );
    onUpdateCart(updatedCart);
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
        const price = parseFloat(item.price.replace(/[^0-9.-]+/g,""));
        return total + (isNaN(price) ? 0 : price * item.quantity);
    }, 0).toFixed(2);
  };

  const handlePlaceOrder = () => {
    if (!profile.whatsappNumber) {
        alert("The restaurant's WhatsApp number is not configured. Please set it in the settings.");
        return;
    }
    
    let message = `Hello ${profile.name}! I'd like to place an order:\n\n`;
    cartItems.forEach(item => {
        message += `${item.quantity}x ${item.name} - ${item.price}\n`;
    });
    message += `\n*Total: $${calculateTotal()}*\n\n`;
    message += "Please provide your Name and Delivery Address.\n\n";
    message += "Payment can be made via UPI or Cash on Delivery. We will confirm the order shortly.";

    const whatsappUrl = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-heading"
      >
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center p-6 border-b">
            <h2 id="cart-heading" className="text-2xl font-bold font-serif">Your Order</h2>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200" aria-label="Close cart">
              <CloseIcon className="h-6 w-6" />
            </button>
          </div>
          
          {cartItems.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-6">
                <ShoppingCartIcon className="h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700">Your cart is empty</h3>
                <p className="text-gray-500 mt-2">Add items from the menu to get started.</p>
            </div>
          ) : (
            <div className="flex-grow overflow-y-auto p-6 space-y-4">
                {cartItems.map(item => (
                    <div key={item.id} className="flex items-center gap-4">
                        <div className="flex-grow">
                            <p className="font-semibold">{item.name}</p>
                            <p className="text-sm text-gray-600">{item.price}</p>
                        </div>
                        <div className="flex items-center border border-gray-300 rounded-md">
                            <button onClick={() => handleQuantityChange(item.id, -1)} className="p-2 text-gray-600 hover:bg-gray-100" aria-label={`Decrease quantity of ${item.name}`}>
                                <MinusIcon className="h-4 w-4" />
                            </button>
                            <span className="px-3 text-center w-10">{item.quantity}</span>
                            <button onClick={() => handleQuantityChange(item.id, 1)} className="p-2 text-gray-600 hover:bg-gray-100" aria-label={`Increase quantity of ${item.name}`}>
                                <PlusIcon className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
          )}

          {cartItems.length > 0 && (
            <div className="p-6 border-t bg-gray-50">
              <div className="flex justify-between items-center text-xl font-bold mb-4">
                <span>Total</span>
                <span>${calculateTotal()}</span>
              </div>
              <button
                onClick={handlePlaceOrder}
                disabled={!profile.whatsappNumber}
                className="w-full px-6 py-3 bg-green-500 text-white text-lg font-semibold rounded-lg shadow-md hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
              >
                Place Order on WhatsApp
              </button>
               {!profile.whatsappNumber && <p className="text-xs text-red-600 text-center mt-2">Please set a WhatsApp number in settings to enable ordering.</p>}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
