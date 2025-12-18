import React, { useState, useMemo } from 'react';
import './App.css';
import Header from './components/Header';
import CategoryGrid from './components/CategoryGrid';
import PromoBanner from './components/PromoBanner';
import CuisineFilters from './components/CuisineFilters';
import RestaurantList from './components/RestaurantList';
import RestaurantModal from './components/RestaurantModal';
import Footer from './components/Footer';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { categories, cuisineFilters, restaurants, promotions, quickFilters } from './data/mock';

function AppContent() {
  const { t, getLocalizedName } = useLanguage();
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
        (r.nameKa && r.nameKa.toLowerCase().includes(query))
      );
    }

    // Apply quick filters
    const freeDeliveryText = quickFilters.find(f => f.icon === 'truck');
    const offersText = quickFilters.find(f => f.icon === 'percent');
    const under30Text = quickFilters.find(f => f.icon === 'clock');
    const topRatedText = quickFilters.find(f => f.icon === 'star');
    const premiumText = quickFilters.find(f => f.icon === 'crown');

    if (freeDeliveryText && activeFilters.includes(getLocalizedName(freeDeliveryText.name))) {
      result = result.filter(r => r.deliveryFee === 0);
    }
    if (offersText && activeFilters.includes(getLocalizedName(offersText.name))) {
      result = result.filter(r => r.discount);
    }
    if (under30Text && activeFilters.includes(getLocalizedName(under30Text.name))) {
      result = result.filter(r => parseInt(r.deliveryTime.split('-')[0]) <= 30);
    }
    if (topRatedText && activeFilters.includes(getLocalizedName(topRatedText.name))) {
      result = result.filter(r => r.rating >= 4.5);
    }
    if (premiumText && activeFilters.includes(getLocalizedName(premiumText.name))) {
      result = result.filter(r => r.isPremium);
    }

    return result;
  }, [selectedCuisine, searchQuery, activeFilters, getLocalizedName]);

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

  const getTitle = () => {
    if (selectedCuisine === 'all') {
      return t('allRestaurants');
    }
    const cuisine = cuisineFilters.find(c => c.slug === selectedCuisine);
    return cuisine ? getLocalizedName(cuisine.name) : t('allRestaurants');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Header
        onSearch={handleSearch}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Hero section */}
        <div className="text-center py-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {t('whatDoYouNeed')}
          </h1>
          <p className="text-gray-500">Batumi, Georgia 🇬🇪</p>
        </div>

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
              title={getTitle()}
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
              {getLocalizedName(categories.find(c => c.slug === selectedCategory)?.name)}
            </h2>
            <p className="text-gray-500">
              Coming soon!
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

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
