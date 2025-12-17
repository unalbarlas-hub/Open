import React, { useState, useMemo } from 'react';
import './App.css';
import Header from './components/Header';
import PromotionBanner from './components/PromotionBanner';
import Categories from './components/Categories';
import QuickFilters from './components/QuickFilters';
import RestaurantList from './components/RestaurantList';
import RestaurantModal from './components/RestaurantModal';
import Footer from './components/Footer';
import { categories, restaurants, promotions } from './data/mock';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    sortBy: 'recommended',
    freeDelivery: false,
    hasDiscount: false,
    fastDelivery: false,
    highRated: false
  });

  // Filter and sort restaurants
  const filteredRestaurants = useMemo(() => {
    let result = [...restaurants];

    // Filter by category
    if (selectedCategory) {
      result = result.filter(r => r.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(r =>
        r.name.toLowerCase().includes(query) ||
        r.cuisine.toLowerCase().includes(query)
      );
    }

    // Apply filters
    if (filters.freeDelivery) {
      result = result.filter(r => r.deliveryFee === 0);
    }
    if (filters.hasDiscount) {
      result = result.filter(r => r.discount);
    }
    if (filters.fastDelivery) {
      result = result.filter(r => parseInt(r.deliveryTime.split('-')[0]) <= 30);
    }
    if (filters.highRated) {
      result = result.filter(r => r.rating >= 4.5);
    }

    // Sort
    switch (filters.sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'delivery':
        result.sort((a, b) => parseInt(a.deliveryTime) - parseInt(b.deliveryTime));
        break;
      case 'minOrder':
        result.sort((a, b) => a.minOrder - b.minOrder);
        break;
      default:
        // recommended - keep original order
        break;
    }

    return result;
  }, [selectedCategory, searchQuery, filters]);

  const handleSearch = () => {
    // Search is handled by the filteredRestaurants memo
  };

  const handleRestaurantClick = (restaurant) => {
    setSelectedRestaurant(restaurant);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRestaurant(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        onSearch={handleSearch}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <PromotionBanner promotions={promotions} />
        
        <Categories
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <QuickFilters
          filters={filters}
          setFilters={setFilters}
        />

        <RestaurantList
          restaurants={filteredRestaurants}
          onRestaurantClick={handleRestaurantClick}
        />
      </main>

      <Footer />

      <RestaurantModal
        restaurant={selectedRestaurant}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;
