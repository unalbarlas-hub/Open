import React, { useState, useEffect } from 'react';
import { X, Star, Clock, Truck, Plus, Minus, ShoppingCart, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const CATEGORY_LABELS = {
  pain_relief: { en: 'Pain Relief', tr: 'Ağrı Kesici', ka: 'ტკივილგამაყუჩებელი', ru: 'Обезболивающие' },
  cold_flu: { en: 'Cold & Flu', tr: 'Soğuk Algınlığı', ka: 'გრიპი', ru: 'Простуда' },
  vitamins: { en: 'Vitamins', tr: 'Vitaminler', ka: 'ვიტამინები', ru: 'Витамины' },
  first_aid: { en: 'First Aid', tr: 'İlk Yardım', ka: 'პირველი დახმარება', ru: 'Первая помощь' },
  skincare: { en: 'Skincare', tr: 'Cilt Bakımı', ka: 'კანის მოვლა', ru: 'Уход за кожей' },
  digestive: { en: 'Digestive', tr: 'Sindirim', ka: 'საჭმლის მომნელებელი', ru: 'Пищеварение' },
};

const PharmacyModal = ({ store, isOpen, onClose, onLoginRequired }) => {
  const { language, getLocalizedName } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [quantities, setQuantities] = useState({});

  useEffect(() => {
    if (isOpen && store) {
      fetchProducts();
    }
  }, [isOpen, store]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/pharmacy/stores/${store.id}`);
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !store) return null;

  const categories = ['all', ...new Set(products.map(p => p.category))];
  
  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const updateQuantity = (productId, delta) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(0, (prev[productId] || 0) + delta)
    }));
  };

  const handleAddToCart = (product) => {
    if (!isAuthenticated) {
      onLoginRequired?.();
      return;
    }
    const qty = quantities[product.id] || 1;
    alert(`Added ${qty}x ${getLocalizedName(product.name)} to cart`);
    setQuantities(prev => ({ ...prev, [product.id]: 0 }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative h-48 flex-shrink-0">
          <img src={store.image} alt={store.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-4 text-white">
            <h2 className="text-2xl font-bold">{store.name_ka || store.name}</h2>
            <div className="flex items-center gap-4 mt-2 text-sm">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>{store.rating}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{store.delivery_time} min</span>
              </div>
              {store.is_open_24h && (
                <span className="bg-blue-500 px-2 py-0.5 rounded-full text-xs">24/7</span>
              )}
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="border-b px-4 py-3 flex gap-2 overflow-x-auto flex-shrink-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#FF6B6B] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat === 'all' ? 'All' : (CATEGORY_LABELS[cat]?.[language] || cat)}
            </button>
          ))}
        </div>

        {/* Products */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#FF6B6B]" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-gray-50 rounded-xl p-3 flex flex-col">
                  <img
                    src={product.image}
                    alt={getLocalizedName(product.name)}
                    className="w-full h-24 object-cover rounded-lg mb-2"
                  />
                  <h4 className="font-medium text-sm text-gray-900 line-clamp-2">
                    {getLocalizedName(product.name)}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-1">{product.description}</p>
                  {product.requires_prescription && (
                    <div className="flex items-center gap-1 mt-1 text-orange-500 text-xs">
                      <AlertCircle className="w-3 h-3" />
                      <span>Prescription required</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="font-bold text-[#FF6B6B]">₾{product.price}</span>
                    {!product.requires_prescription && (
                      <div className="flex items-center gap-1">
                        {quantities[product.id] > 0 && (
                          <>
                            <button
                              onClick={() => updateQuantity(product.id, -1)}
                              className="p-1 bg-gray-200 rounded-full hover:bg-gray-300"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-sm">{quantities[product.id]}</span>
                          </>
                        )}
                        <button
                          onClick={() => {
                            if (quantities[product.id] > 0) {
                              handleAddToCart(product);
                            } else {
                              updateQuantity(product.id, 1);
                            }
                          }}
                          className="p-1 bg-[#FF6B6B] text-white rounded-full hover:bg-[#e55a5a]"
                        >
                          {quantities[product.id] > 0 ? (
                            <ShoppingCart className="w-3 h-3" />
                          ) : (
                            <Plus className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PharmacyModal;
