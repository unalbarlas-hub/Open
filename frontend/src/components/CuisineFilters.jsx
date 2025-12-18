import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Truck, Percent, Clock, Star, Crown } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';

const CuisineFilters = ({ 
  cuisineFilters, 
  selectedCuisine, 
  onSelectCuisine,
  quickFilters,
  activeFilters,
  onToggleFilter 
}) => {
  const scrollRef = useRef(null);
  const { getLocalizedName } = useLanguage();

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 200;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const filterIcons = {
    truck: Truck,
    percent: Percent,
    clock: Clock,
    star: Star,
    crown: Crown
  };

  return (
    <div className="py-4 space-y-4">
      {/* Quick filters */}
      <div className="flex flex-wrap gap-2">
        {quickFilters.map((filter) => {
          const Icon = filterIcons[filter.icon];
          const isActive = activeFilters.includes(getLocalizedName(filter.name));
          return (
            <button
              key={filter.id}
              onClick={() => onToggleFilter(getLocalizedName(filter.name))}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#00A082] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {getLocalizedName(filter.name)}
            </button>
          );
        })}
      </div>

      {/* Cuisine filters */}
      <div className="relative group">
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
          onClick={() => scroll('left')}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        <div
          ref={scrollRef}
          className="flex gap-2 overflow-x-auto scrollbar-hide scroll-smooth px-1"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {cuisineFilters.map((cuisine) => (
            <button
              key={cuisine.id}
              onClick={() => onSelectCuisine(cuisine.slug)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCuisine === cuisine.slug
                  ? 'bg-[#1D1D1D] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {getLocalizedName(cuisine.name)}
            </button>
          ))}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
          onClick={() => scroll('right')}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default CuisineFilters;
