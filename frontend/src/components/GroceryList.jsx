import React, { useState, useEffect } from 'react';
import { Star, Clock, Truck, ShoppingBag, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const GroceryList = ({ onStoreClick }) => {
  const { getLocalizedName } = useLanguage();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/groceries/stores`);
        setStores(response.data);
      } catch (error) {
        console.error('Failed to fetch grocery stores:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#00A082]" />
      </div>
    );
  }

  return (
    <div className="py-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Grocery Stores</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stores.map((store) => (
          <div
            key={store.id}
            onClick={() => onStoreClick?.(store)}
            className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer border border-gray-100"
          >
            {/* Image */}
            <div className="relative h-40">
              <img
                src={store.image}
                alt={store.name}
                className="w-full h-full object-cover"
              />
              {store.is_open && (
                <span className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                  Open
                </span>
              )}
            </div>
            
            {/* Content */}
            <div className="p-4">
              <h3 className="font-bold text-lg text-gray-900">
                {store.name_ka || store.name}
              </h3>
              <p className="text-sm text-gray-500 mt-1">{store.address}</p>
              
              {/* Stats */}
              <div className="flex items-center gap-4 mt-3 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{store.rating}</span>
                  <span className="text-gray-400">({store.review_count})</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>{store.delivery_time} min</span>
                </div>
              </div>
              
              {/* Delivery Fee */}
              <div className="flex items-center gap-2 mt-3">
                <Truck className="w-4 h-4 text-[#00A082]" />
                <span className="text-sm">
                  {store.delivery_fee === 0 ? (
                    <span className="text-[#00A082] font-medium">Free Delivery</span>
                  ) : (
                    <span>₾{store.delivery_fee} delivery</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GroceryList;
