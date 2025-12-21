import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, Truck, ChefHat, Package } from 'lucide-react';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

const notificationIcons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  order_confirmed: CheckCircle,
  order_preparing: ChefHat,
  order_on_way: Truck,
  order_arriving: Truck,
  order_delivered: Package,
};

const notificationColors = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  info: 'bg-blue-500',
  order_confirmed: 'bg-blue-500',
  order_preparing: 'bg-orange-500',
  order_on_way: 'bg-purple-500',
  order_arriving: 'bg-green-500',
  order_delivered: 'bg-green-600',
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notification) => {
    const id = Date.now();
    const newNotification = {
      id,
      type: 'info',
      duration: 5000,
      ...notification,
    };
    
    setNotifications(prev => [...prev, newNotification]);

    // Auto remove after duration
    if (newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, newNotification.duration);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const showOrderUpdate = useCallback((status, restaurantName) => {
    const messages = {
      confirmed: {
        title: 'Order Confirmed! ✓',
        message: `${restaurantName} has accepted your order`,
        type: 'order_confirmed',
      },
      preparing: {
        title: 'Preparing Your Order 👨‍🍳',
        message: `${restaurantName} is now preparing your food`,
        type: 'order_preparing',
      },
      on_the_way: {
        title: 'Courier On The Way! 🚴',
        message: 'Your delivery partner has picked up your order',
        type: 'order_on_way',
      },
      arriving: {
        title: 'Almost There! 📍',
        message: 'Your order is about to arrive',
        type: 'order_arriving',
      },
      delivered: {
        title: 'Order Delivered! 🎉',
        message: 'Enjoy your meal! Don\'t forget to rate',
        type: 'order_delivered',
      },
    };

    const notification = messages[status];
    if (notification) {
      addNotification({
        ...notification,
        duration: 8000,
      });
    }
  }, [addNotification]);

  return (
    <NotificationContext.Provider value={{ addNotification, removeNotification, showOrderUpdate }}>
      {children}
      
      {/* Notification Container */}
      <div className="fixed top-4 right-4 z-[100] space-y-2 max-w-sm">
        {notifications.map((notification) => {
          const Icon = notificationIcons[notification.type] || Info;
          const bgColor = notificationColors[notification.type] || 'bg-gray-500';
          
          return (
            <div
              key={notification.id}
              className="bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-slide-in"
              style={{
                animation: 'slideIn 0.3s ease-out',
              }}
            >
              <div className={`h-1 ${bgColor}`} />
              <div className="p-4 flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{notification.title}</p>
                  <p className="text-sm text-gray-600">{notification.message}</p>
                </div>
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="p-1 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Animation styles */}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </NotificationContext.Provider>
  );
};
