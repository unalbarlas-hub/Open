import React, { useState } from 'react';
import { Percent, Truck, Clock, Star, Filter, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const QuickFilters = ({ filters, setFilters }) => {
  const sortOptions = [
    { value: 'recommended', label: 'Önerilen' },
    { value: 'rating', label: 'En Yüksek Puan' },
    { value: 'delivery', label: 'En Hızlı Teslimat' },
    { value: 'minOrder', label: 'En Düşük Minimum' },
  ];

  const toggleFilter = (filterName) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: !prev[filterName]
    }));
  };

  return (
    <div className="flex flex-wrap items-center gap-3 py-4">
      {/* Sort dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="rounded-full gap-2">
            <Filter className="w-4 h-4" />
            Sırala
            <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {sortOptions.map((option) => (
            <DropdownMenuItem
              key={option.value}
              onClick={() => setFilters(prev => ({ ...prev, sortBy: option.value }))}
              className={filters.sortBy === option.value ? 'bg-pink-50 text-[#FA0050]' : ''}
            >
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Filter buttons */}
      <Button
        variant={filters.freeDelivery ? 'default' : 'outline'}
        className={`rounded-full gap-2 ${
          filters.freeDelivery ? 'bg-[#FA0050] hover:bg-[#E0004A] text-white' : ''
        }`}
        onClick={() => toggleFilter('freeDelivery')}
      >
        <Truck className="w-4 h-4" />
        Ücretsiz Teslimat
      </Button>

      <Button
        variant={filters.hasDiscount ? 'default' : 'outline'}
        className={`rounded-full gap-2 ${
          filters.hasDiscount ? 'bg-[#FA0050] hover:bg-[#E0004A] text-white' : ''
        }`}
        onClick={() => toggleFilter('hasDiscount')}
      >
        <Percent className="w-4 h-4" />
        Fırsatlar
      </Button>

      <Button
        variant={filters.fastDelivery ? 'default' : 'outline'}
        className={`rounded-full gap-2 ${
          filters.fastDelivery ? 'bg-[#FA0050] hover:bg-[#E0004A] text-white' : ''
        }`}
        onClick={() => toggleFilter('fastDelivery')}
      >
        <Clock className="w-4 h-4" />
        30 dk Altı
      </Button>

      <Button
        variant={filters.highRated ? 'default' : 'outline'}
        className={`rounded-full gap-2 ${
          filters.highRated ? 'bg-[#FA0050] hover:bg-[#E0004A] text-white' : ''
        }`}
        onClick={() => toggleFilter('highRated')}
      >
        <Star className="w-4 h-4" />
        4.5+ Puan
      </Button>
    </div>
  );
};

export default QuickFilters;
