import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const VehicleFilters = ({ filters, selectedType, onSelectType }) => {
  const { getLocalizedName } = useLanguage();

  return (
    <div className="py-4">
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => onSelectType(filter.slug)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap font-medium transition-all ${
              selectedType === filter.slug
                ? 'bg-[#00A082] text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-[#00A082] hover:text-[#00A082]'
            }`}
          >
            {filter.icon && <span className="text-lg">{filter.icon}</span>}
            {getLocalizedName(filter.name)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default VehicleFilters;
