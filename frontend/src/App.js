import React, { useState, useMemo } from 'react';
import './App.css';
import Header from './components/Header';
import CategoryGrid from './components/CategoryGrid';
import PromoBanner from './components/PromoBanner';
import CuisineFilters from './components/CuisineFilters';
import RestaurantList from './components/RestaurantList';
import RestaurantModal from './components/RestaurantModal';
import Footer from './components/Footer';
import { categories, cuisineFilters, restaurants, promotions, quickFilters } from './data/mock';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('restaurants');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [activeFilters, setActiveFilters] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter restaurants
  const filteredRestaurants = useMemo(() => {
    let result = [...restaurants];

    // Filter by cuisine
    if (selectedCuisine !== 'all') {
      result = result.filter(r => r.category === selectedCuisine);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(r =>
        r.name.toLowerCase().includes(query) ||
        r.cuisine.toLowerCase().includes(query)
      );
    }

    // Apply quick filters
    if (activeFilters.includes('Free Delivery')) {
      result = result.filter(r => r.deliveryFee === 0);
    }
    if (activeFilters.includes('Offers')) {
      result = result.filter(r => r.discount);
    }
    if (activeFilters.includes('Under 30 min')) {
      result = result.filter(r => parseInt(r.deliveryTime.split('-')[0]) <= 30);
    }
    if (activeFilters.includes('Top Rated')) {
      result = result.filter(r => r.rating >= 4.5);
    }
    if (activeFilters.includes('Prime')) {
      result = result.filter(r => r.isPrime);
    }

    return result;
  }, [selectedCuisine, searchQuery, activeFilters]);

  const handleSearch = () => {
    // Search is handled by the filteredRestaurants memo
  };

  const handleSelectCategory = (slug) => {
    setSelectedCategory(slug);
  };

  const handleToggleFilter = (filterName) => {
    setActiveFilters(prev =>
      prev.includes(filterName)
        ? prev.filter(f => f !== filterName)
        : [...prev, filterName]
    );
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
    <div className="min-h-screen bg-[#FAFAFA]">
      <Header
        onSearch={handleSearch}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Category Grid */}
        <CategoryGrid
          categories={categories}
          onSelectCategory={handleSelectCategory}
        />

        {/* Promo Banner */}
        <PromoBanner promotions={promotions} />

        {/* Restaurant Section */}
        {selectedCategory === 'restaurants' && (
          <>
            <CuisineFilters
              cuisineFilters={cuisineFilters}
              selectedCuisine={selectedCuisine}
              onSelectCuisine={setSelectedCuisine}
              quickFilters={quickFilters}
              activeFilters={activeFilters}
              onToggleFilter={handleToggleFilter}
            />

            <RestaurantList
              restaurants={filteredRestaurants}
              title={selectedCuisine === 'all' ? 'All restaurants' : `${cuisineFilters.find(c => c.slug === selectedCuisine)?.name || ''} restaurants`}
              onRestaurantClick={handleRestaurantClick}
            />
          </>
        )}

        {/* Other categories placeholder */}
        {selectedCategory !== 'restaurants' && (
          <div className="py-16 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">
                {categories.find(c => c.slug === selectedCategory)?.icon}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {categories.find(c => c.slug === selectedCategory)?.name}
            </h2>
            <p className="text-gray-500">
              Coming soon! This section is under development.
            </p>
          </div>
        )}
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
