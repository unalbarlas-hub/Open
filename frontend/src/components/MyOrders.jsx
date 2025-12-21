import React, { useState, useEffect, useCallback } from 'react';
import { X, Package, Clock, MapPin, Phone, ChevronRight, Star, CheckCircle, Truck, ChefHat, Navigation, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const orderStatusSteps = [
  { key: 'pending', icon: Clock, color: 'gray' },
  { key: 'confirmed', icon: CheckCircle, color: 'blue' },
  { key: 'preparing', icon: ChefHat, color: 'orange' },
  { key: 'on_the_way', icon: Truck, color: 'purple' },
  { key: 'arriving', icon: Navigation, color: 'green' },
  { key: 'delivered', icon: Package, color: 'green' },
];

const statusTranslations = {
  en: {
    pending: 'Order Pending',
    confirmed: 'Order Confirmed',
    preparing: 'Preparing Your Order',
    on_the_way: 'Courier On The Way',
    arriving: 'Almost There!',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  },
  tr: {
    pending: 'Sipariş Beklemede',
    confirmed: 'Sipariş Onaylandı',
    preparing: 'Siparişiniz Hazırlanıyor',
    on_the_way: 'Kurye Yolda',
    arriving: 'Neredeyse Geldi!',
    delivered: 'Teslim Edildi',
    cancelled: 'İptal Edildi',
  },
  ka: {
    pending: 'შეკვეთა მოლოდინში',
    confirmed: 'შეკვეთა დადასტურებულია',
    preparing: 'შეკვეთა მზადდება',
    on_the_way: 'კურიერი გზაშია',
    arriving: 'თითქმის მოვიდა!',
    delivered: 'ჩაბარებულია',
    cancelled: 'გაუქმებულია',
  },
  ru: {
    pending: 'Заказ ожидает',
    confirmed: 'Заказ подтвержден',
    preparing: 'Готовим ваш заказ',
    on_the_way: 'Курьер в пути',
    arriving: 'Почти приехал!',
    delivered: 'Доставлен',
    cancelled: 'Отменен',
  },
};

const MyOrders = ({ isOpen, onClose }) => {
  const { language, t } = useLanguage();
  const { api, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState({ restaurant: 5, delivery: 5, comment: '' });

  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await api.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, [api, isAuthenticated]);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchOrders();
      // Poll for updates every 10 seconds for active orders
      const interval = setInterval(fetchOrders, 10000);
      return () => clearInterval(interval);
    }
  }, [isOpen, isAuthenticated, fetchOrders]);

  const getStatusText = (status) => {
    return statusTranslations[language]?.[status] || statusTranslations.en[status] || status;
  };

  const getStatusIndex = (status) => {
    const index = orderStatusSteps.findIndex(s => s.key === status);
    return index >= 0 ? index : 0;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : language === 'ka' ? 'ka-GE' : language === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleRateOrder = async (orderId) => {
    try {
      await api.post(`/api/orders/${orderId}/rate`, {
        restaurant_rating: rating.restaurant,
        delivery_rating: rating.delivery,
        comment: rating.comment,
      });
      setShowRating(false);
      setSelectedOrder(null);
      fetchOrders();
    } catch (error) {
      console.error('Failed to rate order:', error);
    }
  };

  const isActiveOrder = (status) => {
    return !['delivered', 'cancelled'].includes(status);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-[#00A082]" />
            {t('myOrders')}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#00A082]" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-500">Your order history will appear here</p>
            </div>
          ) : selectedOrder ? (
            /* Order Detail View */
            <div className="p-4">
              <button 
                onClick={() => setSelectedOrder(null)}
                className="flex items-center gap-2 text-[#00A082] font-medium mb-4 hover:underline"
              >
                ← Back to orders
              </button>
              
              <OrderDetail 
                order={selectedOrder} 
                language={language}
                getStatusText={getStatusText}
                formatDate={formatDate}
                onRate={() => setShowRating(true)}
              />
            </div>
          ) : (
            /* Order List */
            <div className="p-4 space-y-4">
              {/* Active Orders */}
              {orders.filter(o => isActiveOrder(o.status)).length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Active Orders
                  </h3>
                  <div className="space-y-3">
                    {orders.filter(o => isActiveOrder(o.status)).map((order) => (
                      <OrderCard 
                        key={order.id} 
                        order={order}
                        getStatusText={getStatusText}
                        formatDate={formatDate}
                        onClick={() => setSelectedOrder(order)}
                        isActive={true}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {/* Past Orders */}
              {orders.filter(o => !isActiveOrder(o.status)).length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-500 mb-3">Past Orders</h3>
                  <div className="space-y-3">
                    {orders.filter(o => !isActiveOrder(o.status)).map((order) => (
                      <OrderCard 
                        key={order.id} 
                        order={order}
                        getStatusText={getStatusText}
                        formatDate={formatDate}
                        onClick={() => setSelectedOrder(order)}
                        isActive={false}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rating Modal */}
        {showRating && selectedOrder && (
          <div className="absolute inset-0 bg-white z-10 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-bold">{t('rateOrder')}</h3>
              <button onClick={() => setShowRating(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 p-6 space-y-6">
              {/* Restaurant Rating */}
              <div>
                <p className="font-medium text-gray-700 mb-2">Restaurant</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating({ ...rating, restaurant: star })}
                      className="p-1"
                    >
                      <Star 
                        className={`w-8 h-8 ${star <= rating.restaurant ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Delivery Rating */}
              <div>
                <p className="font-medium text-gray-700 mb-2">Delivery</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating({ ...rating, delivery: star })}
                      className="p-1"
                    >
                      <Star 
                        className={`w-8 h-8 ${star <= rating.delivery ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Comment */}
              <div>
                <p className="font-medium text-gray-700 mb-2">Comment (optional)</p>
                <textarea
                  value={rating.comment}
                  onChange={(e) => setRating({ ...rating, comment: e.target.value })}
                  placeholder="Share your experience..."
                  className="w-full p-3 border border-gray-200 rounded-xl resize-none"
                  rows={3}
                />
              </div>
            </div>
            <div className="p-4 border-t">
              <Button 
                onClick={() => handleRateOrder(selectedOrder.id)}
                className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white"
              >
                Submit Rating
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const OrderCard = ({ order, getStatusText, formatDate, onClick, isActive }) => {
  const statusStep = orderStatusSteps.find(s => s.key === order.status) || orderStatusSteps[0];
  const StatusIcon = statusStep.icon;
  
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
        isActive ? 'border-[#00A082] bg-green-50/50' : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          {order.restaurant?.image && (
            <img 
              src={order.restaurant.image} 
              alt={order.restaurant.name}
              className="w-12 h-12 rounded-lg object-cover"
            />
          )}
          <div>
            <p className="font-semibold text-gray-900">{order.restaurant?.name || 'Restaurant'}</p>
            <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-[#00A082]">€{order.total?.toFixed(2)}</p>
          <p className="text-xs text-gray-500">{order.items?.length} items</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
          isActive ? 'bg-[#00A082] text-white' : 'bg-gray-100 text-gray-700'
        }`}>
          <StatusIcon className="w-4 h-4" />
          {getStatusText(order.status)}
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
      </div>
    </div>
  );
};

const OrderDetail = ({ order, language, getStatusText, formatDate, onRate }) => {
  const currentStatusIndex = orderStatusSteps.findIndex(s => s.key === order.status);
  const isDelivered = order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';
  
  // Simulated courier location (in real app, this would come from backend)
  const [courierLocation, setCourierLocation] = useState(null);
  
  useEffect(() => {
    if (order.status === 'on_the_way' || order.status === 'arriving') {
      // Simulate courier movement
      const interval = setInterval(() => {
        setCourierLocation({
          distance: order.status === 'arriving' ? '0.3 km' : '1.2 km',
          eta: order.status === 'arriving' ? '2 min' : '8 min',
        });
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [order.status]);

  return (
    <div className="space-y-6">
      {/* Order Header */}
      <div className="flex items-center gap-4">
        {order.restaurant?.image && (
          <img 
            src={order.restaurant.image} 
            alt={order.restaurant.name}
            className="w-16 h-16 rounded-xl object-cover"
          />
        )}
        <div>
          <h3 className="text-xl font-bold text-gray-900">{order.restaurant?.name}</h3>
          <p className="text-gray-500">{formatDate(order.created_at)}</p>
          <p className="text-sm text-gray-400">Order #{order.id?.slice(0, 8)}</p>
        </div>
      </div>

      {/* Live Status Tracker */}
      {!isCancelled && (
        <div className="bg-gray-50 rounded-xl p-4">
          <h4 className="font-semibold text-gray-900 mb-4">{t('orderStatus')}</h4>
          
          {/* Status Progress */}
          <div className="relative">
            <div className="flex justify-between items-center">
              {orderStatusSteps.slice(0, -1).map((step, index) => {
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;
                const StepIcon = step.icon;
                
                return (
                  <div key={step.key} className="flex flex-col items-center relative z-10">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted 
                        ? 'bg-[#00A082] text-white' 
                        : 'bg-gray-200 text-gray-400'
                    } ${isCurrent ? 'ring-4 ring-[#00A082]/30 animate-pulse' : ''}`}>
                      <StepIcon className="w-5 h-5" />
                    </div>
                    <span className={`text-xs mt-2 text-center max-w-[60px] ${
                      isCompleted ? 'text-[#00A082] font-medium' : 'text-gray-400'
                    }`}>
                      {getStatusText(step.key).split(' ').slice(0, 2).join(' ')}
                    </span>
                  </div>
                );
              })}
            </div>
            
            {/* Progress Line */}
            <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 -z-0">
              <div 
                className="h-full bg-[#00A082] transition-all duration-500"
                style={{ width: `${(currentStatusIndex / (orderStatusSteps.length - 2)) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Status Message */}
          <div className="mt-6 p-4 bg-white rounded-xl border border-[#00A082]/20">
            <div className="flex items-center gap-3">
              {order.status === 'on_the_way' || order.status === 'arriving' ? (
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Truck className="w-6 h-6 text-purple-600 animate-bounce" />
                </div>
              ) : order.status === 'preparing' ? (
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <ChefHat className="w-6 h-6 text-orange-600" />
                </div>
              ) : (
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              )}
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{getStatusText(order.status)}</p>
                {courierLocation && (
                  <p className="text-sm text-gray-500">
                    📍 {courierLocation.distance} away • ETA: {courierLocation.eta}
                  </p>
                )}
                {order.status === 'preparing' && (
                  <p className="text-sm text-gray-500">Your food is being prepared with care</p>
                )}
                {order.status === 'confirmed' && (
                  <p className="text-sm text-gray-500">Restaurant received your order</p>
                )}
              </div>
            </div>
          </div>

          {/* Courier Info (when on the way) */}
          {(order.status === 'on_the_way' || order.status === 'arriving') && (
            <div className="mt-4 p-4 bg-purple-50 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                  K
                </div>
                <div>
                  <p className="font-medium text-gray-900">Kurye Mehmet</p>
                  <p className="text-sm text-gray-500">Your delivery partner</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Phone className="w-4 h-4" />
                Call
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Delivery Address */}
      {order.address && (
        <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
          <MapPin className="w-5 h-5 text-[#00A082] mt-0.5" />
          <div>
            <p className="font-medium text-gray-900">{order.address.label || 'Delivery Address'}</p>
            <p className="text-gray-600">{order.address.full_address}</p>
            {order.address.district && (
              <p className="text-sm text-gray-500">{order.address.district}, {order.address.city}</p>
            )}
          </div>
        </div>
      )}

      {/* Order Items */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">Order Items</h4>
        <div className="space-y-2">
          {order.items?.map((item, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium">
                  {item.quantity}
                </span>
                <span className="text-gray-700">
                  {typeof item.menu_item?.name === 'object' 
                    ? item.menu_item.name[language] || item.menu_item.name.en 
                    : item.menu_item?.name || 'Item'}
                </span>
              </div>
              <span className="font-medium">€{((item.menu_item?.price || 0) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 rounded-xl p-4 space-y-2">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span>€{order.subtotal?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Delivery Fee</span>
          <span>{order.delivery_fee === 0 ? 'Free' : `€${order.delivery_fee?.toFixed(2)}`}</span>
        </div>
        <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
          <span>Total</span>
          <span className="text-[#00A082]">€{order.total?.toFixed(2)}</span>
        </div>
        <div className="text-sm text-gray-500 pt-1">
          Payment: {order.payment_method === 'cash' ? 'Cash on Delivery' : 'Card'}
        </div>
      </div>

      {/* Rate Order Button (only for delivered orders) */}
      {isDelivered && !order.rating && (
        <Button 
          onClick={onRate}
          className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white"
        >
          <Star className="w-5 h-5 mr-2" />
          Rate This Order
        </Button>
      )}

      {/* Show existing rating */}
      {order.rating && (
        <div className="p-4 bg-yellow-50 rounded-xl">
          <p className="font-medium text-gray-900 mb-2">Your Rating</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <span className="text-sm text-gray-600">Restaurant:</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className={`w-4 h-4 ${star <= order.rating.restaurant_rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm text-gray-600">Delivery:</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className={`w-4 h-4 ${star <= order.rating.delivery_rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
