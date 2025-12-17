import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, Clock, MapPin, Plus, Minus, ShoppingBag, Crown, X } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

const menuItems = [
  { id: 1, name: "Classic Burger", description: "Juicy beef patty, lettuce, tomato, pickles, special sauce", price: 9.99, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=150&fit=crop" },
  { id: 2, name: "Cheese Burger", description: "Double cheddar, caramelized onions, bacon", price: 11.99, image: "https://images.unsplash.com/photo-1550317138-10000687a72b?w=200&h=150&fit=crop" },
  { id: 3, name: "Chicken Wings", description: "8 pieces with your choice of sauce", price: 8.99, image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=200&h=150&fit=crop" },
  { id: 4, name: "French Fries", description: "Crispy golden fries with sea salt", price: 3.99, image: "https://images.unsplash.com/photo-1630384060421-cb20aed08bf8?w=200&h=150&fit=crop" },
  { id: 5, name: "Caesar Salad", description: "Romaine lettuce, parmesan, croutons, caesar dressing", price: 7.99, image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=200&h=150&fit=crop" },
  { id: 6, name: "Coca Cola", description: "330ml can", price: 2.49, image: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=200&h=150&fit=crop" },
];

const RestaurantModal = ({ restaurant, isOpen, onClose }) => {
  const [cart, setCart] = useState({});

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

  if (!restaurant) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[90vh]">
        {/* Header image */}
        <div className="relative h-44">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          
          {restaurant.isPrime && (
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
                {restaurant.name}
              </DialogTitle>
            </DialogHeader>
            <p className="text-white/80 text-sm mt-1">{restaurant.cuisine}</p>
          </div>
        </div>

        {/* Restaurant info */}
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-[#FFC244] text-[#FFC244]" />
              <span className="font-bold text-gray-800">{restaurant.rating}</span>
              <span className="text-gray-500">({restaurant.reviewCount.toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{restaurant.deliveryTime} min</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>
                {restaurant.deliveryFee === 0 ? (
                  <span className="text-[#00A082] font-medium">Free delivery</span>
                ) : (
                  `€${restaurant.deliveryFee.toFixed(2)} delivery`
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
          <h3 className="font-bold text-lg mb-4">Popular items</h3>
          <div className="space-y-3">
            {menuItems.map((item) => (
              <div key={item.id} className="flex gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900">{item.name}</h4>
                  <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                  <p className="font-bold text-[#00A082] mt-1">€{item.price.toFixed(2)}</p>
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
                        className="h-8 w-8 rounded-full bg-[#00A082] hover:bg-[#008A6E]"
                        onClick={() => addToCart(item)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="icon"
                      className="h-10 w-10 rounded-full bg-[#00A082] hover:bg-[#008A6E]"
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
            <Button className="w-full bg-[#00A082] hover:bg-[#008A6E] text-white h-12 rounded-xl text-base font-semibold">
              <ShoppingBag className="w-5 h-5 mr-2" />
              View cart ({getTotalItems()}) · €{getTotalPrice().toFixed(2)}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RestaurantModal;
