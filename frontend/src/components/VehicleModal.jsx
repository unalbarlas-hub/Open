import React, { useState } from 'react';
import { X, Star, Users, Settings, Fuel, Calendar, Clock, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const VehicleModal = ({ vehicle, isOpen, onClose, onRent }) => {
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [durationType, setDurationType] = useState('hourly');
  const [durationValue, setDurationValue] = useState(1);

  if (!isOpen || !vehicle) return null;

  const getVehicleName = () => {
    return vehicle.name_translations?.[language] || vehicle.name;
  };

  const getTransmissionText = () => {
    return vehicle.transmission === 'automatic' ? t('automatic') : t('manual');
  };

  const calculateTotal = () => {
    const rate = durationType === 'hourly' ? vehicle.hourly_rate : vehicle.daily_rate;
    return (rate * durationValue).toFixed(2);
  };

  const handleRent = () => {
    if (!isAuthenticated) {
      // Will trigger login modal from parent
      onRent({ requiresAuth: true });
      return;
    }
    onRent({
      vehicle,
      durationType,
      durationValue,
      totalPrice: calculateTotal(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image */}
        <div className="relative h-64 overflow-hidden rounded-t-2xl">
          <img
            src={vehicle.image}
            alt={getVehicleName()}
            className="w-full h-full object-cover"
          />
          {/* Type Badge */}
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full font-medium">
            {vehicle.type === 'car' ? '🚗' : vehicle.type === 'motorcycle' ? '🏍️' : '🛵'} {vehicle.type.charAt(0).toUpperCase() + vehicle.type.slice(1)}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Header */}
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-900">{getVehicleName()}</h2>
            <p className="text-gray-500">{vehicle.brand} {vehicle.model} • {vehicle.year}</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg">
              <Star className="w-5 h-5 fill-current" />
              <span className="font-bold text-lg">{vehicle.rating}</span>
            </div>
            <span className="text-gray-500">({vehicle.review_count} {t('reviews')})</span>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Users className="w-5 h-5 text-[#00A082]" />
              <div>
                <p className="text-sm text-gray-500">{t('seats')}</p>
                <p className="font-semibold">{vehicle.seats}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Settings className="w-5 h-5 text-[#00A082]" />
              <div>
                <p className="text-sm text-gray-500">Transmission</p>
                <p className="font-semibold">{getTransmissionText()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Fuel className="w-5 h-5 text-[#00A082]" />
              <div>
                <p className="text-sm text-gray-500">Fuel</p>
                <p className="font-semibold capitalize">{vehicle.fuel_type}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Calendar className="w-5 h-5 text-[#00A082]" />
              <div>
                <p className="text-sm text-gray-500">Year</p>
                <p className="font-semibold">{vehicle.year}</p>
              </div>
            </div>
          </div>

          {/* Features */}
          {vehicle.features && vehicle.features.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Features</h3>
              <div className="flex flex-wrap gap-2">
                {vehicle.features.map((feature, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Pricing Section */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">{t('selectDuration')}</h3>
            
            {/* Duration Type Selector */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => setDurationType('hourly')}
                className={`p-3 rounded-xl font-medium transition-all ${
                  durationType === 'hourly'
                    ? 'bg-[#00A082] text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-[#00A082]'
                }`}
              >
                <Clock className="w-5 h-5 mx-auto mb-1" />
                {t('hourly')}
                <p className="text-sm opacity-80">₾{vehicle.hourly_rate}{t('perHour')}</p>
              </button>
              <button
                onClick={() => setDurationType('daily')}
                className={`p-3 rounded-xl font-medium transition-all ${
                  durationType === 'daily'
                    ? 'bg-[#00A082] text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-[#00A082]'
                }`}
              >
                <Calendar className="w-5 h-5 mx-auto mb-1" />
                {t('daily')}
                <p className="text-sm opacity-80">₾{vehicle.daily_rate}{t('perDay')}</p>
              </button>
            </div>

            {/* Duration Value */}
            <div className="flex items-center gap-4">
              <span className="text-gray-600">
                {durationType === 'hourly' ? t('hours') : t('days')}:
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDurationValue(Math.max(1, durationValue - 1))}
                  className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                >
                  -
                </button>
                <span className="w-12 text-center text-xl font-bold">{durationValue}</span>
                <button
                  onClick={() => setDurationValue(durationValue + 1)}
                  className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Total & Action */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">{t('total')}</p>
              <p className="text-2xl font-bold text-[#00A082]">₾{calculateTotal()}</p>
            </div>
            <Button
              onClick={handleRent}
              disabled={!vehicle.is_available}
              className="bg-[#00A082] hover:bg-[#008c6f] text-white px-8 py-3 rounded-xl font-semibold"
            >
              {vehicle.is_available ? t('rentNow') : 'Not Available'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleModal;
