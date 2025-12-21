import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';

const CartDrawer = ({ isOpen, onClose, onCheckout }) => {
  const { t, language } = useLanguage();
  const { cart, loading, updateCartItem, removeFromCart, clearCart } = useCart();

  if (!isOpen) return null;

  const getItemName = (item) => {
    if (item.menu_item?.name) {
      return typeof item.menu_item.name === 'object' 
        ? item.menu_item.name[language] || item.menu_item.name.en 
        : item.menu_item.name;
    }
    return 'Item';
  };

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      await removeFromCart(itemId);
    } else {
      await updateCartItem(itemId, newQuantity);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#00A082]" />
            {t('cart')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {!cart || cart.items?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Your cart is empty
              </h3>
              <p className="text-gray-500">
                Add some items to get started
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {/* Restaurant Info */}
              {cart.restaurant && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <img
                    src={cart.restaurant.image}
                    alt={cart.restaurant.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{cart.restaurant.name}</p>
                    <p className="text-sm text-gray-500">
                      {cart.items.length} item{cart.items.length > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              )}

              {/* Cart Items */}
              <div className="space-y-3">
                {cart.items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl">
                    {item.menu_item?.image && (
                      <img
                        src={item.menu_item.image}
                        alt={getItemName(item)}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{getItemName(item)}</p>
                      <p className="text-[#00A082] font-semibold">
                        €{(item.menu_item?.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={loading}
                        className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                      >
                        {item.quantity === 1 ? (
                          <Trash2 className="w-4 h-4 text-red-500" />
                        ) : (
                          <Minus className="w-4 h-4" />
                        )}
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={loading}
                        className="w-8 h-8 rounded-full bg-[#00A082] text-white flex items-center justify-center hover:bg-[#008c6f] transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Clear Cart */}
              <button
                onClick={clearCart}
                disabled={loading}
                className="w-full py-2 text-red-500 hover:text-red-600 font-medium"
              >
                Clear Cart
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {cart && cart.items?.length > 0 && (
          <div className="border-t p-4 space-y-4">
            {/* Summary */}
            <div className="space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>{t('subtotal')}</span>
                <span>€{cart.subtotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t('deliveryFee')}</span>
                <span>{cart.delivery_fee === 0 ? 'Free' : `€${cart.delivery_fee?.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                <span>{t('total')}</span>
                <span>€{cart.total?.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Button
              onClick={onCheckout}
              disabled={loading}
              className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white py-3 rounded-xl font-semibold"
            >
              {t('checkout')} • €{cart.total?.toFixed(2)}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
