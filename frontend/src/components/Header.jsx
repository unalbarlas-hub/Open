import React, { useState, useEffect } from 'react';
import { MapPin, Search, User, ShoppingBag, ChevronDown, Menu, X, Globe, LogOut, Navigation, Loader2, Package } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './ui/dropdown-menu';
import { useLanguage, languages } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { locations } from '../data/mock';

const Header = ({ onSearch, searchQuery, setSearchQuery, onLoginClick, onCartClick, onProfileClick, onOrdersClick, cartItemCount = 0 }) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState(locations[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [detectedAddress, setDetectedAddress] = useState(null);

  // Auto-detect location on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem('motana_location');
    if (savedLocation) {
      try {
        const parsed = JSON.parse(savedLocation);
        setDetectedAddress(parsed);
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const detectCurrentLocation = async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Use Nominatim (OpenStreetMap) for reverse geocoding
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          const data = await response.json();
          
          const address = data.address || {};
          const shortAddress = address.road 
            ? `${address.road}${address.house_number ? ' ' + address.house_number : ''}`
            : (address.suburb || address.neighbourhood || data.display_name?.split(',')[0] || 'Unknown');
          
          const locationData = {
            name: shortAddress,
            city: address.city || address.town || address.village || 'Batumi',
            full: data.display_name,
            latitude,
            longitude,
          };
          
          setDetectedAddress(locationData);
          localStorage.setItem('motana_location', JSON.stringify(locationData));
        } catch (error) {
          console.error('Reverse geocoding failed:', error);
          setDetectedAddress({
            name: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            city: 'Unknown',
            latitude,
            longitude,
          });
        } finally {
          setDetectingLocation(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setDetectingLocation(false);
        if (error.code === 1) {
          alert('Please allow location access to detect your address');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const getLocationName = (loc) => {
    switch(language) {
      case 'ka': return loc.nameKa;
      case 'tr': return loc.nameTr;
      case 'ru': return loc.nameRu;
      default: return loc.name;
    }
  };

  const getCurrentLocationDisplay = () => {
    if (detectedAddress) {
      return detectedAddress.name;
    }
    return getLocationName(selectedLocation);
  };

  const handleSelectLocation = (location) => {
    setSelectedLocation(location);
    setDetectedAddress(null);
    localStorage.removeItem('motana_location');
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-10 h-10 bg-[#00A082] rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-xl">M</span>
            </div>
            <span className="text-[#1D1D1D] font-bold text-2xl hidden sm:block">motana</span>
          </a>

          {/* Location selector */}
          <div className="hidden md:flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 text-gray-700 hover:bg-gray-50 rounded-full px-4">
                  {detectingLocation ? (
                    <Loader2 className="w-5 h-5 text-[#00A082] animate-spin" />
                  ) : (
                    <MapPin className="w-5 h-5 text-[#00A082]" />
                  )}
                  <span className="font-medium max-w-[180px] truncate">
                    {detectingLocation ? 'Detecting...' : getCurrentLocationDisplay()}
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                {/* Auto-detect option */}
                <DropdownMenuItem
                  onClick={detectCurrentLocation}
                  disabled={detectingLocation}
                  className="cursor-pointer text-[#00A082] font-medium"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  {detectingLocation ? 'Detecting...' : 'Use Current Location'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                
                {/* Detected address if available */}
                {detectedAddress && (
                  <>
                    <DropdownMenuItem className="cursor-default bg-green-50">
                      <MapPin className="w-4 h-4 mr-2 text-[#00A082]" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{detectedAddress.name}</p>
                        <p className="text-xs text-gray-500">{detectedAddress.city}</p>
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                
                {/* Preset locations */}
                {locations.map((location) => (
                  <DropdownMenuItem
                    key={location.name}
                    onClick={() => handleSelectLocation(location)}
                    className={`cursor-pointer ${!detectedAddress && selectedLocation.name === location.name ? 'bg-gray-50' : ''}`}
                  >
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    {getLocationName(location)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && onSearch()}
                className="w-full pl-12 pr-4 py-3 rounded-full bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#00A082] outline-none transition-all"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Language selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-1 rounded-full px-3">
                  <Globe className="w-4 h-4" />
                  <span className="text-lg">{languages.find(l => l.code === language)?.flag}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`cursor-pointer ${language === lang.code ? 'bg-green-50' : ''}`}
                  >
                    <span className="mr-2 text-lg">{lang.flag}</span>
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User menu / Login */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="hidden sm:flex items-center gap-2 text-gray-700 hover:bg-gray-50 rounded-full"
                  >
                    <div className="w-8 h-8 bg-[#00A082] rounded-full flex items-center justify-center text-white font-semibold">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-3 py-2 border-b">
                    <p className="font-semibold text-gray-900">{user?.name}</p>
                    <p className="text-sm text-gray-500 truncate">{user?.email}</p>
                  </div>
                  <DropdownMenuItem className="cursor-pointer" onClick={onOrdersClick}>
                    <Package className="w-4 h-4 mr-2" />
                    {t('myOrders')}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={onProfileClick}>
                    <MapPin className="w-4 h-4 mr-2" />
                    {t('myAddresses')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer text-red-600"
                    onClick={logout}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {t('logOut')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                className="hidden sm:flex items-center gap-2 text-gray-700 hover:bg-gray-50 rounded-full"
                onClick={onLoginClick}
              >
                <User className="w-5 h-5" />
                <span>{t('logIn')}</span>
              </Button>
            )}
            
            {/* Cart button */}
            <Button
              className="bg-[#00A082] hover:bg-[#008A6E] text-white rounded-full px-5 h-11 relative"
              onClick={onCartClick}
            >
              <ShoppingBag className="w-5 h-5 sm:mr-2" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartItemCount > 9 ? '9+' : cartItemCount}
                </span>
              )}
            </Button>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile search & location */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 space-y-3 pb-3">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-full bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#00A082] outline-none"
              />
            </div>
            
            {/* Mobile location with auto-detect */}
            <div className="space-y-2">
              <Button
                onClick={detectCurrentLocation}
                disabled={detectingLocation}
                variant="outline"
                className="w-full justify-center gap-2 rounded-full text-[#00A082] border-[#00A082]"
              >
                {detectingLocation ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Navigation className="w-5 h-5" />
                )}
                {detectingLocation ? 'Detecting...' : 'Use Current Location'}
              </Button>
              
              {detectedAddress && (
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl">
                  <MapPin className="w-5 h-5 text-[#00A082]" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{detectedAddress.name}</p>
                    <p className="text-xs text-gray-500">{detectedAddress.city}</p>
                  </div>
                </div>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between rounded-full">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <span>{getLocationName(selectedLocation)}</span>
                    </div>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-full">
                  {locations.map((location) => (
                    <DropdownMenuItem
                      key={location.name}
                      onClick={() => handleSelectLocation(location)}
                    >
                      {getLocationName(location)}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#00A082] rounded-full flex items-center justify-center text-white font-semibold">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="font-semibold">{user?.name}</p>
                      <p className="text-sm text-gray-500">{user?.email}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={logout}>
                    <LogOut className="w-5 h-5 text-red-500" />
                  </Button>
                </div>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 rounded-full"
                  onClick={onProfileClick}
                >
                  <MapPin className="w-5 h-5 text-[#00A082]" />
                  {t('myAddresses')}
                </Button>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2 rounded-full"
                onClick={onLoginClick}
              >
                <User className="w-5 h-5" />
                <span>{t('logIn')}</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
