import React, { useState } from 'react';
import { Star, X, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const StarRating = ({ rating, onRate, size = 'md', readonly = false }) => {
  const [hoverRating, setHoverRating] = useState(0);
  
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };
  
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => !readonly && onRate?.(star)}
          onMouseEnter={() => !readonly && setHoverRating(star)}
          onMouseLeave={() => !readonly && setHoverRating(0)}
          disabled={readonly}
          className={`${readonly ? 'cursor-default' : 'cursor-pointer'} transition-colors`}
        >
          <Star
            className={`${sizeClasses[size]} ${
              star <= (hoverRating || rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const RatingModal = ({ isOpen, onClose, order, onSuccess }) => {
  const { t } = useLanguage();
  const { api } = useAuth();
  const [restaurantRating, setRestaurantRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  if (!isOpen || !order) return null;
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await api.post(`/api/ratings/${order.id}`, {
        restaurant_rating: restaurantRating,
        delivery_rating: deliveryRating,
        comment: comment || null
      });
      
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900">{t('rateOrder')}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          {/* Restaurant Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Restaurant
            </label>
            <div className="flex items-center gap-3">
              <StarRating 
                rating={restaurantRating} 
                onRate={setRestaurantRating}
                size="lg"
              />
              <span className="text-lg font-semibold text-gray-900">
                {restaurantRating}/5
              </span>
            </div>
          </div>
          
          {/* Delivery Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Delivery
            </label>
            <div className="flex items-center gap-3">
              <StarRating 
                rating={deliveryRating} 
                onRate={setDeliveryRating}
                size="lg"
              />
              <span className="text-lg font-semibold text-gray-900">
                {deliveryRating}/5
              </span>
            </div>
          </div>
          
          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="w-full p-3 rounded-xl border border-gray-200 focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none transition-all resize-none"
              rows={3}
            />
          </div>
          
          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white py-3 rounded-xl font-semibold"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            ) : (
              'Submit Rating'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export { StarRating, RatingModal };
export default RatingModal;
