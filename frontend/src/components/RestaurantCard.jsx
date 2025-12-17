import React, { useState } from 'react';
import { Star, Clock, Heart, Truck, Tag } from 'lucide-react';
import { Badge } from './ui/badge';

const RestaurantCard = ({ restaurant, onClick }) => {
  const [isFavorite, setIsFavorite] = useState(restaurant.isFavorite);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
    >
      {/* Image container */}
      <div className="relative h-44 overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse" />
        )}
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImageLoaded(true)}
        />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        
        {/* Favorite button */}
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${isFavorite ? 'fill-[#FA0050] text-[#FA0050]' : 'text-gray-600'}`}
          />
        </button>

        {/* Discount badge */}
        {restaurant.discount && (
          <div className="absolute top-3 left-3">
            <Badge className="bg-[#FA0050] hover:bg-[#FA0050] text-white font-semibold px-2.5 py-1 rounded-lg">
              <Tag className="w-3 h-3 mr-1" />
              {restaurant.discount}
            </Badge>
          </div>
        )}

        {/* New badge */}
        {restaurant.isNew && (
          <div className="absolute bottom-3 left-3">
            <Badge className="bg-green-500 hover:bg-green-500 text-white font-semibold px-2.5 py-1 rounded-lg">
              Yeni
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-gray-900 text-lg line-clamp-1 group-hover:text-[#FA0050] transition-colors">
            {restaurant.name}
          </h3>
          <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 fill-green-600 text-green-600" />
            <span className="text-sm font-bold text-green-700">{restaurant.rating}</span>
          </div>
        </div>

        <p className="text-gray-500 text-sm mb-3">{restaurant.cuisine}</p>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{restaurant.deliveryTime} dk</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Truck className="w-4 h-4" />
              <span>
                {restaurant.deliveryFee === 0 ? (
                  <span className="text-green-600 font-medium">Ücretsiz</span>
                ) : (
                  `${restaurant.deliveryFee}₺`
                )}
              </span>
            </div>
          </div>
          <span className="text-gray-500 text-xs">Min. {restaurant.minOrder}₺</span>
        </div>

        <div className="mt-3 text-xs text-gray-400">
          ({restaurant.reviewCount.toLocaleString('tr-TR')} değerlendirme)
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;
