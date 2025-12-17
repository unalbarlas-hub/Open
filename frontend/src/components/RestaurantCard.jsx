import React, { useState } from 'react';
import { Star, Clock, Crown, Tag } from 'lucide-react';
import { Badge } from './ui/badge';

const RestaurantCard = ({ restaurant, onClick }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
    >
      {/* Image container */}
      <div className="relative h-40 overflow-hidden">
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

        {/* Prime badge */}
        {restaurant.isPrime && (
          <div className="absolute top-3 left-3">
            <Badge className="bg-[#FFC244] hover:bg-[#FFC244] text-[#1D1D1D] font-semibold px-2 py-1 rounded-lg gap-1">
              <Crown className="w-3 h-3" />
              Plus
            </Badge>
          </div>
        )}

        {/* Discount badge */}
        {restaurant.discount && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-[#00A082] hover:bg-[#00A082] text-white font-semibold px-2.5 py-1 rounded-lg">
              <Tag className="w-3 h-3 mr-1" />
              {restaurant.discount}
            </Badge>
          </div>
        )}

        {/* New badge */}
        {restaurant.isNew && (
          <div className="absolute bottom-3 left-3">
            <Badge className="bg-[#FF6B6B] hover:bg-[#FF6B6B] text-white font-semibold px-2.5 py-1 rounded-lg">
              New
            </Badge>
          </div>
        )}

        {/* Delivery time */}
        <div className="absolute bottom-3 right-3">
          <div className="flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-xs font-semibold text-gray-700">{restaurant.deliveryTime} min</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-gray-900 text-base line-clamp-1 group-hover:text-[#00A082] transition-colors">
            {restaurant.name}
          </h3>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Star className="w-4 h-4 fill-[#FFC244] text-[#FFC244]" />
            <span className="text-sm font-bold text-gray-800">{restaurant.rating}</span>
          </div>
        </div>

        <p className="text-gray-500 text-sm mb-2">{restaurant.cuisine}</p>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {restaurant.deliveryFee === 0 ? (
              <span className="text-[#00A082] font-medium">Free delivery</span>
            ) : (
              `€${restaurant.deliveryFee.toFixed(2)} delivery`
            )}
          </span>
          <span className="text-gray-400 text-xs">
            ({restaurant.reviewCount.toLocaleString()} reviews)
          </span>
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;
