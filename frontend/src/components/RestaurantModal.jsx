import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, Clock, MapPin, Plus, Minus, ShoppingBag, Crown, Loader2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const RestaurantModal = ({ restaurant, isOpen, onClose, onLoginRequired }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [localCart, setLocalCart] = useState({});
  const { language, t, getLocalizedName } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { addToCart, cart } = useCart();

  useEffect(() => {
    if (isOpen && restaurant) {
      fetchMenu();
      setLocalCart({});
    }
  }, [isOpen, restaurant]);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/restaurants/${restaurant.id}/menu`);
      setMenuItems(response.data);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToLocal = (item) => {
    setLocalCart(prev => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
  };

  const handleRemoveFromLocal = (item) => {
    setLocalCart(prev => {
      const newCount = (prev[item.id] || 0) - 1;
      if (newCount <= 0) {
        const newCart = { ...prev };
        delete newCart[item.id];
        return newCart;
      }
      return { ...prev, [item.id]: newCount };
    });
  };

  const handleAddToServerCart = async () => {
    if (!isAuthenticated) {
      onLoginRequired?.();
      return;
    }

    // Add all local cart items to server
    for (const [itemId, quantity] of Object.entries(localCart)) {
      await addToCart(itemId, quantity);
    }
    setLocalCart({});
    onClose();
  };

  const getTotalItems = () => Object.values(localCart).reduce((a, b) => a + b, 0);
  const getTotalPrice = () => {
    return Object.entries(localCart).reduce((total, [itemId, count]) => {
      const item = menuItems.find(i => i.id === itemId);
      return total + (item?.price || 0) * count;
    }, 0);
  };

  const getName = () => {
    if (!restaurant) return '';
    if (language === 'ka' && restaurant.name_ka) return restaurant.name_ka;
    return restaurant.name;
  };

  const getCuisine = () => {
    if (!restaurant) return '';
    if (typeof restaurant.cuisine === 'string') return restaurant.cuisine;
    return restaurant.cuisine?.[language] || restaurant.cuisine?.['en'] || '';
  };

  const getItemName = (item) => {
    if (!item.name) return '';
    if (typeof item.name === 'string') return item.name;
    return item.name[language] || item.name.en || '';
  };

  if (!restaurant) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[90vh]">
        {/* Header image */}
        <div className="relative h-44">
          <img
            src={restaurant.image}
            alt={getName()}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          
          {restaurant.is_premium && (
            <div className="absolute top-4 left-4">
              <Badge className="bg-[#FFC244] hover:bg-[#FFC244] text-[#1D1D1D] font-semibold gap-1">
                <Crown className="w-3 h-3" />
                Motana Plus
              </Badge>
            </div>
          )}

          <div className="absolute bottom-4 left-6 right-6">
            <DialogHeader>
              <DialogTitle className="text-white text-2xl font-bold">
                {getName()}
              </DialogTitle>
            </DialogHeader>
            <p className="text-white/80 text-sm mt-1">{getCuisine()}</p>
          </div>
        </div>

        {/* Restaurant info */}
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-[#FFC244] text-[#FFC244]" />
              <span className="font-bold text-gray-800">{restaurant.rating}</span>
              <span className="text-gray-500">({(restaurant.review_count || 0).toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{restaurant.delivery_time} {t('min')}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>
                {restaurant.delivery_fee === 0 ? (
                  <span className="text-[#00A082] font-medium">{t('freeDelivery')}</span>
                ) : (
                  `€${restaurant.delivery_fee} ${t('delivery')}`
                )}
              </span>
            </div>
          </div>

          {restaurant.discount && (
            <Badge className="mt-3 bg-[#00A082] hover:bg-[#00A082] text-white">
              {restaurant.discount}
            </Badge>
          )}
        </div>

        {/* Menu */}
        <ScrollArea className="h-[280px] px-6 py-4">
          <h3 className="font-bold text-lg mb-4">{t('popularItems')}</h3>
          
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-[#00A082]" />
            </div>
          ) : menuItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No menu items available
            </div>
          ) : (
            <div className="space-y-3">
              {menuItems.map((item) => (
                <div key={item.id} className="flex gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <img
                    src={item.image}
                    alt={getItemName(item)}
                    className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900">{getItemName(item)}</h4>
                    <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                    <p className="font-bold text-[#00A082] mt-1">€{item.price?.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center flex-shrink-0">
                    {localCart[item.id] ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full"
                          onClick={() => handleRemoveFromLocal(item)}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="font-semibold w-5 text-center">{localCart[item.id]}</span>
                        <Button
                          size="icon"
                          className="h-8 w-8 rounded-full bg-[#00A082] hover:bg-[#008A6E]"
                          onClick={() => handleAddToLocal(item)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="icon"
                        className="h-10 w-10 rounded-full bg-[#00A082] hover:bg-[#008A6E]"
                        onClick={() => handleAddToLocal(item)}
                      >
                        <Plus className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Cart footer */}
        {getTotalItems() > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
            <Button 
              className="w-full bg-[#00A082] hover:bg-[#008A6E] text-white h-12 rounded-xl text-base font-semibold"
              onClick={handleAddToServerCart}
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              {t('addToCart')} ({getTotalItems()}) · €{getTotalPrice().toFixed(2)}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RestaurantModal;
