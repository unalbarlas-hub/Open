import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, Clock, MapPin, Plus, Minus, ShoppingBag, Crown } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { useLanguage } from '../context/LanguageContext';

const menuItems = [
  { id: 1, name: { en: "Döner Wrap", tr: "Döner Dürüm", ka: "დონერი ლავაში", ru: "Донер в лаваше" }, description: "Fresh döner meat, vegetables, sauce", price: 8.99, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=200&h=150&fit=crop" },
  { id: 2, name: { en: "Cheese Pizza", tr: "Peynirli Pizza", ka: "ყველიანი პიცა", ru: "Сырная пицца" }, description: "Mozzarella, tomato sauce, basil", price: 12.99, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=150&fit=crop" },
  { id: 3, name: { en: "Classic Burger", tr: "Klasik Burger", ka: "კლასიკური ბურგერი", ru: "Классический бургер" }, description: "Beef patty, lettuce, tomato, cheese", price: 10.99, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=150&fit=crop" },
  { id: 4, name: { en: "Adana Kebab", tr: "Adana Kebap", ka: "ადანა კებაბი", ru: "Адана кебаб" }, description: "Spicy minced meat kebab", price: 14.99, image: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=200&h=150&fit=crop" },
  { id: 5, name: { en: "Pide", tr: "Pide", ka: "პიდე", ru: "Пиде" }, description: "Turkish flatbread with cheese", price: 9.99, image: "https://images.unsplash.com/photo-1579888944880-d98341245702?w=200&h=150&fit=crop" },
  { id: 6, name: { en: "Ayran", tr: "Ayran", ka: "აირანი", ru: "Айран" }, description: "Traditional yogurt drink", price: 2.49, image: "https://images.unsplash.com/photo-1544252890-c3e95e463348?w=200&h=150&fit=crop" },
];

const RestaurantModal = ({ restaurant, isOpen, onClose }) => {
  const [cart, setCart] = useState({});
  const { language, t, getLocalizedName } = useLanguage();

  const addToCart = (item) => {
    setCart(prev => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
  };

  const removeFromCart = (item) => {
    setCart(prev => {
      const newCount = (prev[item.id] || 0) - 1;
      if (newCount <= 0) {
        const newCart = { ...prev };
        delete newCart[item.id];
        return newCart;
      }
      return { ...prev, [item.id]: newCount };
    });
  };

  const getTotalItems = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const getTotalPrice = () => {
    return Object.entries(cart).reduce((total, [itemId, count]) => {
      const item = menuItems.find(i => i.id === parseInt(itemId));
      return total + (item?.price || 0) * count;
    }, 0);
  };

  const getName = () => {
    if (!restaurant) return '';
    if (language === 'ka' && restaurant.nameKa) return restaurant.nameKa;
    return restaurant.name;
  };

  const getCuisine = () => {
    if (!restaurant) return '';
    if (typeof restaurant.cuisine === 'string') return restaurant.cuisine;
    return restaurant.cuisine[language] || restaurant.cuisine['en'] || '';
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
          
          {restaurant.isPremium && (
            <div className="absolute top-4 left-4">
              <Badge className="bg-[#FF6B35] hover:bg-[#FF6B35] text-white font-semibold gap-1">
                <Crown className="w-3 h-3" />
                Pizza Mozza Premium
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
              <Star className="w-4 h-4 fill-[#FF6B35] text-[#FF6B35]" />
              <span className="font-bold text-gray-800">{restaurant.rating}</span>
              <span className="text-gray-500">({restaurant.reviewCount.toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{restaurant.deliveryTime} {t('min')}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>
                {restaurant.deliveryFee === 0 ? (
                  <span className="text-[#00A082] font-medium">{t('freeDelivery')}</span>
                ) : (
                  `€${restaurant.deliveryFee} ${t('delivery')}`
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
          <div className="space-y-3">
            {menuItems.map((item) => (
              <div key={item.id} className="flex gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <img
                  src={item.image}
                  alt={getLocalizedName(item.name)}
                  className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900">{getLocalizedName(item.name)}</h4>
                  <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                  <p className="font-bold text-[#FF6B35] mt-1">€{item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center flex-shrink-0">
                  {cart[item.id] ? (
                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 rounded-full"
                        onClick={() => removeFromCart(item)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="font-semibold w-5 text-center">{cart[item.id]}</span>
                      <Button
                        size="icon"
                        className="h-8 w-8 rounded-full bg-[#FF6B35] hover:bg-[#E55A2B]"
                        onClick={() => addToCart(item)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="icon"
                      className="h-10 w-10 rounded-full bg-[#FF6B35] hover:bg-[#E55A2B]"
                      onClick={() => addToCart(item)}
                    >
                      <Plus className="w-5 h-5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Cart footer */}
        {getTotalItems() > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
            <Button className="w-full bg-[#FF6B35] hover:bg-[#E55A2B] text-white h-12 rounded-xl text-base font-semibold">
              <ShoppingBag className="w-5 h-5 mr-2" />
              {t('viewCart')} ({getTotalItems()}) · €{getTotalPrice().toFixed(2)}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RestaurantModal;
