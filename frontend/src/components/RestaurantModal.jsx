import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, Clock, Truck, MapPin, Phone, Heart, Plus, Minus, ShoppingBag, X } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

const menuItems = [
  { id: 1, name: "Klasik Burger", description: "180gr dana köfte, marul, domates, turşu, özel sos", price: 129, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=150&fit=crop" },
  { id: 2, name: "Cheese Burger", description: "180gr dana köfte, cheddar peyniri, marul, domates", price: 149, image: "https://images.unsplash.com/photo-1550317138-10000687a72b?w=200&h=150&fit=crop" },
  { id: 3, name: "Chicken Burger", description: "Tavuk but, marul, domates, ranch sos", price: 119, image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=200&h=150&fit=crop" },
  { id: 4, name: "Patates Kızartması", description: "Çıtır patates, ketcıap ile", price: 39, image: "https://images.unsplash.com/photo-1630384060421-cb20aed08bf8?w=200&h=150&fit=crop" },
  { id: 5, name: "Soğan Halkası", description: "Altın kızarmış soğan halkası", price: 45, image: "https://images.unsplash.com/photo-1639024471283-03518883512d?w=200&h=150&fit=crop" },
  { id: 6, name: "Cola (33cl)", description: "Soğuk içecek", price: 25, image: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=200&h=150&fit=crop" },
];

const RestaurantModal = ({ restaurant, isOpen, onClose }) => {
  const [cart, setCart] = useState({});
  const [isFavorite, setIsFavorite] = useState(restaurant?.isFavorite || false);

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
      <DialogContent className="max-w-3xl p-0 overflow-hidden max-h-[90vh]">
        {/* Header image */}
        <div className="relative h-48">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
          >
            <Heart
              className={`w-5 h-5 ${isFavorite ? 'fill-[#FA0050] text-[#FA0050]' : 'text-gray-600'}`}
            />
          </button>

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
            <div className="flex items-center gap-1 bg-green-50 px-3 py-1.5 rounded-lg">
              <Star className="w-4 h-4 fill-green-600 text-green-600" />
              <span className="font-bold text-green-700">{restaurant.rating}</span>
              <span className="text-green-600">({restaurant.reviewCount.toLocaleString('tr-TR')})</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{restaurant.deliveryTime} dk</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Truck className="w-4 h-4" />
              <span>
                {restaurant.deliveryFee === 0 ? (
                  <span className="text-green-600 font-medium">Ücretsiz Teslimat</span>
                ) : (
                  `${restaurant.deliveryFee}₺ Teslimat`
                )}
              </span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>Min. {restaurant.minOrder}₺</span>
            </div>
          </div>

          {restaurant.discount && (
            <Badge className="mt-3 bg-[#FA0050] hover:bg-[#FA0050] text-white">
              {restaurant.discount}
            </Badge>
          )}
        </div>

        {/* Menu */}
        <ScrollArea className="h-[300px] px-6 py-4">
          <h3 className="font-bold text-lg mb-4">Menü</h3>
          <div className="space-y-4">
            {menuItems.map((item) => (
              <div key={item.id} className="flex gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-20 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{item.name}</h4>
                  <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                  <p className="font-bold text-[#FA0050] mt-1">{item.price}₺</p>
                </div>
                <div className="flex items-center">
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
                      <span className="font-semibold w-6 text-center">{cart[item.id]}</span>
                      <Button
                        size="icon"
                        className="h-8 w-8 rounded-full bg-[#FA0050] hover:bg-[#E0004A]"
                        onClick={() => addToCart(item)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="icon"
                      className="h-10 w-10 rounded-full bg-[#FA0050] hover:bg-[#E0004A]"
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
            <Button className="w-full bg-[#FA0050] hover:bg-[#E0004A] text-white h-12 rounded-xl">
              <ShoppingBag className="w-5 h-5 mr-2" />
              Sepete Ekle ({getTotalItems()} ürün) - {getTotalPrice().toLocaleString('tr-TR')}₺
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RestaurantModal;
