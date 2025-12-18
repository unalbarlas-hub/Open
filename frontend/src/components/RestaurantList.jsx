import React from 'react';
import RestaurantCard from './RestaurantCard';
import { Utensils } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const RestaurantList = ({ restaurants, title, onRestaurantClick }) => {
  const { t } = useLanguage();

  if (restaurants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Utensils className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          No restaurants found
        </h3>
        <p className="text-gray-500 max-w-md">
          We couldn't find any restaurants matching your criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          {title || t('allRestaurants')}
        </h2>
        <span className="text-sm text-gray-500">
          {restaurants.length} {t('places')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {restaurants.map((restaurant) => (
          <RestaurantCard
            key={restaurant.id}
            restaurant={restaurant}
            onClick={() => onRestaurantClick(restaurant)}
          />
        ))}
      </div>
    </div>
  );
};

export default RestaurantList;
