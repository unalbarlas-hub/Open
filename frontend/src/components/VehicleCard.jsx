import React from 'react';
import { Star, Users, Settings } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const VehicleCard = ({ vehicle, onClick }) => {
  const { language, t } = useLanguage();
  
  const getVehicleName = () => {
    return vehicle.name_translations?.[language] || vehicle.name;
  };

  const getTransmissionText = () => {
    return vehicle.transmission === 'automatic' ? t('automatic') : t('manual');
  };

  const getTypeIcon = () => {
    switch (vehicle.type) {
      case 'car': return '🚗';
      case 'motorcycle': return '🏍️';
      case 'scooter': return '🛵';
      default: return '🚗';
    }
  };

  return (
    <div
      onClick={() => onClick(vehicle)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border border-gray-100"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={vehicle.image}
          alt={getVehicleName()}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Type Badge */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
          <span>{getTypeIcon()}</span>
          <span className="capitalize">{vehicle.type}</span>
        </div>
        {/* Availability Badge */}
        {!vehicle.is_available && (
          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            Not Available
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title & Brand */}
        <div className="mb-2">
          <h3 className="font-bold text-lg text-gray-900">{getVehicleName()}</h3>
          <p className="text-gray-500 text-sm">{vehicle.brand} {vehicle.model} • {vehicle.year}</p>
        </div>

        {/* Features Row */}
        <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{vehicle.seats} {t('seats')}</span>
          </div>
          <div className="flex items-center gap-1">
            <Settings className="w-4 h-4" />
            <span>{getTransmissionText()}</span>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-semibold">{vehicle.rating}</span>
          </div>
          <span className="text-gray-500 text-sm">({vehicle.review_count} {t('reviews')})</span>
        </div>

        {/* Pricing */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            <span className="text-[#00A082] font-bold text-lg">€{vehicle.hourly_rate}</span>
            <span className="text-gray-500 text-sm">{t('perHour')}</span>
          </div>
          <div>
            <span className="text-[#00A082] font-bold text-lg">€{vehicle.daily_rate}</span>
            <span className="text-gray-500 text-sm">{t('perDay')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
