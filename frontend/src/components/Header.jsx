import React, { useState } from 'react';
import { MapPin, Search, User, ShoppingBag, ChevronDown, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const Header = ({ onSearch, searchQuery, setSearchQuery }) => {
  const [selectedLocation, setSelectedLocation] = useState('Kadıköy, İstanbul');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('restoran');

  const locations = [
    'Kadıköy, İstanbul',
    'Beşiktaş, İstanbul',
    'Şişli, İstanbul',
    'Bakırköy, İstanbul',
    'Ataşehir, İstanbul',
    'Üsküdar, İstanbul'
  ];

  const tabs = [
    { id: 'restoran', label: 'Restoran' },
    { id: 'gelal', label: 'Gel Al' },
    { id: 'mahalle', label: 'Mahalle' }
  ];

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Top bar */}
      <div className="bg-[#FA0050] text-white py-2 px-4 text-center text-sm font-medium">
        <span>🎉 İlk siparişinize özel %50 indirim! Kod: HOSGELDIN</span>
      </div>
      
      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <a href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#FA0050] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">Y</span>
              </div>
              <span className="text-[#FA0050] font-bold text-xl hidden sm:block">yemeksepeti</span>
            </a>
          </div>

          {/* Location selector - Desktop */}
          <div className="hidden md:flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 text-gray-700 hover:bg-gray-100">
                  <MapPin className="w-5 h-5 text-[#FA0050]" />
                  <span className="font-medium">{selectedLocation}</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {locations.map((location) => (
                  <DropdownMenuItem
                    key={location}
                    onClick={() => setSelectedLocation(location)}
                    className="cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 mr-2 text-[#FA0050]" />
                    {location}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Search bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Restoran veya mutfak ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && onSearch()}
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-gray-200 focus:border-[#FA0050] focus:ring-2 focus:ring-[#FA0050]/20 outline-none transition-all"
              />
            </div>
          </div>

          {/* Right side buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="hidden sm:flex items-center gap-2 text-gray-700 hover:bg-gray-100"
            >
              <User className="w-5 h-5" />
              <span>Giriş Yap</span>
            </Button>
            
            <Button
              className="bg-[#FA0050] hover:bg-[#E0004A] text-white rounded-full px-4"
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              <span className="hidden sm:inline">Sepet</span>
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

        {/* Navigation tabs */}
        <div className="flex items-center gap-1 mt-3 border-b border-gray-100 pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-[#FA0050] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Mobile search */}
        <div className="md:hidden mt-3">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Restoran veya mutfak ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-gray-200 focus:border-[#FA0050] focus:ring-2 focus:ring-[#FA0050]/20 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-4 px-4">
          <div className="flex flex-col gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#FA0050]" />
                    <span>{selectedLocation}</span>
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                {locations.map((location) => (
                  <DropdownMenuItem
                    key={location}
                    onClick={() => setSelectedLocation(location)}
                  >
                    {location}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Button variant="outline" className="w-full justify-start gap-2">
              <User className="w-5 h-5" />
              <span>Giriş Yap</span>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
