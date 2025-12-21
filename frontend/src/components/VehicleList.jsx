import React from 'react';
import VehicleCard from './VehicleCard';
import { useLanguage } from '../context/LanguageContext';

const VehicleList = ({ vehicles, title, onVehicleClick }) => {
  const { t } = useLanguage();
  
  return (
    <section className="py-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {title}
          <span className="text-gray-500 font-normal text-lg ml-2">
            ({vehicles.length} {vehicles.length === 1 ? 'vehicle' : 'vehicles'})
          </span>
        </h2>
      </div>

      {vehicles.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🚗</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No vehicles found
          </h3>
          <p className="text-gray-500">
            Try adjusting your filters
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onClick={onVehicleClick}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default VehicleList;
