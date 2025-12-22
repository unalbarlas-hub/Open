import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import Header from './components/Header';
import CategoryGrid from './components/CategoryGrid';
import PromoBanner from './components/PromoBanner';
import CuisineFilters from './components/CuisineFilters';
import RestaurantList from './components/RestaurantList';
import RestaurantModal from './components/RestaurantModal';
import VehicleList from './components/VehicleList';
import VehicleFilters from './components/VehicleFilters';
import VehicleModal from './components/VehicleModal';
import LoginModal from './components/LoginModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import ProfileAddresses from './components/ProfileAddresses';
import MyOrders from './components/MyOrders';
import GroceryList from './components/GroceryList';
import GroceryModal from './components/GroceryModal';
import PharmacyList from './components/PharmacyList';
import PharmacyModal from './components/PharmacyModal';
import RatingModal from './components/RatingModal';
import Footer from './components/Footer';
import CourierPage from './pages/CourierPage';
import RestaurantPage from './pages/RestaurantPage';
import CourierRegister from './pages/CourierRegister';
import RestaurantRegister from './pages/RestaurantRegister';
import SuperAdminPage from './pages/SuperAdminPage';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { NotificationProvider, useNotification } from './context/NotificationContext';
import { categories, cuisineFilters, vehicleFilters, promotions, quickFilters } from './data/mock';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function MainContent() {
  const { t, getLocalizedName } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { fetchCart, itemCount } = useCart();
  const { showOrderUpdate } = useNotification();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('restaurants');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [selectedVehicleType, setSelectedVehicleType] = useState('all');
  const [activeFilters, setActiveFilters] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedGroceryStore, setSelectedGroceryStore] = useState(null);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [isRestaurantModalOpen, setIsRestaurantModalOpen] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [isGroceryModalOpen, setIsGroceryModalOpen] = useState(false);
  const [isPharmacyModalOpen, setIsPharmacyModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProfileAddressesOpen, setIsProfileAddressesOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  
  // Data from API
  const [restaurants, setRestaurants] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch restaurants
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/restaurants`);
        setRestaurants(response.data);
      } catch (error) {
        console.error('Failed to fetch restaurants:', error);
      }
    };
    fetchRestaurants();
  }, []);

  // Fetch vehicles
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/vehicles`);
        setVehicles(response.data);
      } catch (error) {
        console.error('Failed to fetch vehicles:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  // Fetch cart when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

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
        (r.name_ka && r.name_ka.toLowerCase().includes(query))
      );
    }

    // Apply quick filters
    const freeDeliveryText = quickFilters.find(f => f.icon === 'truck');
    const offersText = quickFilters.find(f => f.icon === 'percent');
    const under30Text = quickFilters.find(f => f.icon === 'clock');
    const topRatedText = quickFilters.find(f => f.icon === 'star');
    const premiumText = quickFilters.find(f => f.icon === 'crown');

    if (freeDeliveryText && activeFilters.includes(getLocalizedName(freeDeliveryText.name))) {
      result = result.filter(r => r.delivery_fee === 0);
    }
    if (offersText && activeFilters.includes(getLocalizedName(offersText.name))) {
      result = result.filter(r => r.discount);
    }
    if (under30Text && activeFilters.includes(getLocalizedName(under30Text.name))) {
      result = result.filter(r => parseInt(r.delivery_time.split('-')[0]) <= 30);
    }
    if (topRatedText && activeFilters.includes(getLocalizedName(topRatedText.name))) {
      result = result.filter(r => r.rating >= 4.5);
    }
    if (premiumText && activeFilters.includes(getLocalizedName(premiumText.name))) {
      result = result.filter(r => r.is_premium);
    }

    return result;
  }, [restaurants, selectedCuisine, searchQuery, activeFilters, getLocalizedName]);

  // Filter vehicles
  const filteredVehicles = useMemo(() => {
    let result = [...vehicles];

    if (selectedVehicleType !== 'all') {
      result = result.filter(v => v.type === selectedVehicleType);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(v =>
        v.name.toLowerCase().includes(query) ||
        v.brand.toLowerCase().includes(query) ||
        v.model.toLowerCase().includes(query)
      );
    }

    return result;
  }, [vehicles, selectedVehicleType, searchQuery]);

  const handleSearch = () => {
    // Search is handled by the filtered memos
  };

  const handleSelectCategory = (slug) => {
    // Redirect to dedicated pages for courier and shops
    if (slug === 'courier') {
      navigate('/courier');
      return;
    }
    if (slug === 'shops') {
      // Shops coming soon - stay on page
      setSelectedCategory(slug);
      setSearchQuery('');
      return;
    }
    setSelectedCategory(slug);
    setSearchQuery('');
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
    setIsRestaurantModalOpen(true);
  };

  const handleCloseRestaurantModal = () => {
    setIsRestaurantModalOpen(false);
    setSelectedRestaurant(null);
  };

  const handleVehicleClick = (vehicle) => {
    setSelectedVehicle(vehicle);
    setIsVehicleModalOpen(true);
  };

  const handleCloseVehicleModal = () => {
    setIsVehicleModalOpen(false);
    setSelectedVehicle(null);
  };

  const handleGroceryStoreClick = (store) => {
    setSelectedGroceryStore(store);
    setIsGroceryModalOpen(true);
  };

  const handlePharmacyClick = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setIsPharmacyModalOpen(true);
  };

  const handleVehicleRent = (data) => {
    if (data.requiresAuth) {
      setIsLoginModalOpen(true);
      return;
    }
    alert(`Rental request: ${data.vehicle.name} for ${data.durationValue} ${data.durationType === 'hourly' ? 'hours' : 'days'} - Total: ₾${data.totalPrice}`);
    setIsVehicleModalOpen(false);
  };

  const handleCartClick = () => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setIsCartOpen(true);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = () => {
    setIsCheckoutOpen(false);
    fetchCart();
    showOrderUpdate('confirmed', 'Restaurant');
    setTimeout(() => setIsMyOrdersOpen(true), 1500);
  };

  const handleProfileClick = () => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setIsProfileAddressesOpen(true);
  };

  const handleOrdersClick = () => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setIsMyOrdersOpen(true);
  };

  const getTitle = () => {
    if (selectedCategory === 'vehicles') {
      if (selectedVehicleType === 'all') {
        return t('allVehicles');
      }
      const filter = vehicleFilters.find(f => f.slug === selectedVehicleType);
      return filter ? getLocalizedName(filter.name) : t('allVehicles');
    }
    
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
        onLoginClick={() => setIsLoginModalOpen(true)}
        onCartClick={handleCartClick}
        onProfileClick={handleProfileClick}
        onOrdersClick={handleOrdersClick}
        cartItemCount={itemCount}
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
          selectedCategory={selectedCategory}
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

        {/* Vehicle Rental Section */}
        {selectedCategory === 'vehicles' && (
          <>
            <VehicleFilters
              filters={vehicleFilters}
              selectedType={selectedVehicleType}
              onSelectType={setSelectedVehicleType}
            />

            <VehicleList
              vehicles={filteredVehicles}
              title={getTitle()}
              onVehicleClick={handleVehicleClick}
            />
          </>
        )}

        {/* Groceries Section */}
        {selectedCategory === 'groceries' && (
          <GroceryList onStoreClick={handleGroceryStoreClick} />
        )}

        {/* Pharmacy Section */}
        {selectedCategory === 'pharmacy' && (
          <PharmacyList onStoreClick={handlePharmacyClick} />
        )}

        {/* Other categories placeholder */}
        {selectedCategory !== 'restaurants' && 
         selectedCategory !== 'vehicles' && 
         selectedCategory !== 'groceries' && 
         selectedCategory !== 'pharmacy' && (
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

      {/* Modals */}
      <RestaurantModal
        restaurant={selectedRestaurant}
        isOpen={isRestaurantModalOpen}
        onClose={handleCloseRestaurantModal}
        onLoginRequired={() => setIsLoginModalOpen(true)}
      />

      <VehicleModal
        vehicle={selectedVehicle}
        isOpen={isVehicleModalOpen}
        onClose={handleCloseVehicleModal}
        onRent={handleVehicleRent}
      />

      <GroceryModal
        store={selectedGroceryStore}
        isOpen={isGroceryModalOpen}
        onClose={() => { setIsGroceryModalOpen(false); setSelectedGroceryStore(null); }}
        onLoginRequired={() => setIsLoginModalOpen(true)}
      />

      <PharmacyModal
        store={selectedPharmacy}
        isOpen={isPharmacyModalOpen}
        onClose={() => { setIsPharmacyModalOpen(false); setSelectedPharmacy(null); }}
        onLoginRequired={() => setIsLoginModalOpen(true)}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={handleOrderSuccess}
      />

      <ProfileAddresses
        isOpen={isProfileAddressesOpen}
        onClose={() => setIsProfileAddressesOpen(false)}
      />

      <MyOrders
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
      />
    </div>
  );
}

function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<MainContent />} />
      <Route path="/courier" element={<CourierPage />} />
      <Route path="/courier/register" element={<CourierRegister />} />
      <Route path="/restaurant" element={<RestaurantPage />} />
      <Route path="/restaurant/register" element={<RestaurantRegister />} />
      <Route path="/admin" element={<SuperAdminPage />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            <NotificationProvider>
              <AppContent />
            </NotificationProvider>
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </Router>
  );
}

export default App;
