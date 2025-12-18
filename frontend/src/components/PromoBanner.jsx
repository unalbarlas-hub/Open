import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Gift, Truck, Crown } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';

const PromoBanner = ({ promotions }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { getLocalizedName } = useLanguage();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % promotions.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [promotions.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % promotions.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + promotions.length) % promotions.length);
  };

  const getIcon = (index) => {
    const icons = [Truck, Gift, Crown];
    const Icon = icons[index % icons.length];
    return <Icon className="w-8 h-8" />;
  };

  return (
    <div className="relative overflow-hidden rounded-3xl mb-8">
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {promotions.map((promo, index) => (
          <div
            key={promo.id}
            className="min-w-full relative h-40 sm:h-48 cursor-pointer"
            style={{ backgroundColor: promo.bgColor }}
          >
            <div className="absolute inset-0 flex items-center px-8 sm:px-12">
              <div className="flex items-center gap-6">
                <div className="hidden sm:flex w-16 h-16 bg-white/20 rounded-2xl items-center justify-center text-white">
                  {getIcon(index)}
                </div>
                <div>
                  <h3 className="text-white text-2xl sm:text-3xl font-bold mb-1">
                    {getLocalizedName(promo.title)}
                  </h3>
                  <p className="text-white/90 text-base sm:text-lg mb-3">
                    {getLocalizedName(promo.subtitle)}
                  </p>
                  {promo.code && (
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                      <span className="text-white text-sm">Code:</span>
                      <span className="text-white font-bold">{promo.code}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Decorative circles */}
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute right-20 bottom-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
          </div>
        ))}
      </div>

      {/* Navigation */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/40 text-white rounded-full h-10 w-10"
        onClick={prevSlide}
      >
        <ChevronLeft className="w-5 h-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/40 text-white rounded-full h-10 w-10"
        onClick={nextSlide}
      >
        <ChevronRight className="w-5 h-5" />
      </Button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {promotions.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all ${
              currentSlide === index
                ? 'bg-white w-6'
                : 'bg-white/50 w-2 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default PromoBanner;
