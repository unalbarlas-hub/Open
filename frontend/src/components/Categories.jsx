import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';

const Categories = ({ categories, selectedCategory, onSelectCategory }) => {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 200;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative py-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Ne yemek istersin?</h2>
      
      <div className="relative group">
        {/* Left scroll button */}
        <Button
          variant="outline"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => scroll('left')}
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>

        {/* Categories scroll container */}
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {/* All category */}
          <button
            onClick={() => onSelectCategory(null)}
            className={`flex flex-col items-center min-w-[80px] p-3 rounded-xl transition-all ${
              selectedCategory === null
                ? 'bg-[#FA0050] text-white shadow-lg shadow-[#FA0050]/30'
                : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
            }`}
          >
            <span className="text-2xl mb-1">🍽️</span>
            <span className="text-xs font-medium whitespace-nowrap">Tümü</span>
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category.slug)}
              className={`flex flex-col items-center min-w-[80px] p-3 rounded-xl transition-all ${
                selectedCategory === category.slug
                  ? 'bg-[#FA0050] text-white shadow-lg shadow-[#FA0050]/30'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
              }`}
            >
              <span className="text-2xl mb-1">{category.icon}</span>
              <span className="text-xs font-medium whitespace-nowrap">{category.name}</span>
            </button>
          ))}
        </div>

        {/* Right scroll button */}
        <Button
          variant="outline"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => scroll('right')}
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};

export default Categories;
