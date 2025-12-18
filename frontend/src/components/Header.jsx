import React, { useState } from 'react';
import { MapPin, Search, User, ShoppingBag, ChevronDown, Menu, X, Globe } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { useLanguage, languages } from '../context/LanguageContext';
import { locations } from '../data/mock';

const Header = ({ onSearch, searchQuery, setSearchQuery }) => {
  const { language, setLanguage, t, getLocalizedName } = useLanguage();
  const [selectedLocation, setSelectedLocation] = useState(locations[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getLocationName = (loc) => {
    switch(language) {
      case 'ka': return loc.nameKa;
      case 'tr': return loc.nameTr;
      case 'ru': return loc.nameRu;
      default: return loc.name;
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-10 h-10 bg-[#FF6B35] rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-lg">🍕</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-[#FF6B35] font-bold text-xl">Pizza</span>
              <span className="text-[#1D1D1D] font-bold text-xl">Mozza</span>
            </div>
          </a>

          {/* Location selector */}
          <div className="hidden md:flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 text-gray-700 hover:bg-gray-50 rounded-full px-4">
                  <MapPin className="w-5 h-5 text-[#FF6B35]" />
                  <span className="font-medium max-w-[180px] truncate">{getLocationName(selectedLocation)}</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {locations.map((location) => (
                  <DropdownMenuItem
                    key={location.name}
                    onClick={() => setSelectedLocation(location)}
                    className="cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 mr-2 text-[#FF6B35]" />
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
                className="w-full pl-12 pr-4 py-3 rounded-full bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#FF6B35] outline-none transition-all"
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
                    className={`cursor-pointer ${language === lang.code ? 'bg-orange-50' : ''}`}
                  >
                    <span className="mr-2 text-lg">{lang.flag}</span>
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              className="hidden sm:flex items-center gap-2 text-gray-700 hover:bg-gray-50 rounded-full"
            >
              <User className="w-5 h-5" />
              <span>{t('logIn')}</span>
            </Button>
            
            <Button
              className="bg-[#FF6B35] hover:bg-[#E55A2B] text-white rounded-full px-5 h-11"
            >
              <ShoppingBag className="w-5 h-5 sm:mr-2" />
              <span className="hidden sm:inline">{t('cart')}</span>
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
                className="w-full pl-12 pr-4 py-3 rounded-full bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#FF6B35] outline-none"
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full justify-between rounded-full">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#FF6B35]" />
                    <span>{getLocationName(selectedLocation)}</span>
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                {locations.map((location) => (
                  <DropdownMenuItem
                    key={location.name}
                    onClick={() => setSelectedLocation(location)}
                  >
                    {getLocationName(location)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" className="w-full justify-start gap-2 rounded-full">
              <User className="w-5 h-5" />
              <span>{t('logIn')}</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
