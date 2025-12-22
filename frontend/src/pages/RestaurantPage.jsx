import React, { useState, useEffect, useCallback } from 'react';
import { 
  Store, Package, Clock, CheckCircle, XCircle, DollarSign, Star, 
  RefreshCw, ChevronRight, User, LogOut, Loader2, AlertCircle,
  Menu, Plus, Edit2, Trash2, Eye, EyeOff, Bell
} from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

// Auth Hook
const useRestaurantAuth = () => {
  const [admin, setAdmin] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('restaurant_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchAdmin();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchAdmin = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/restaurant-admin/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAdmin(response.data);
      setRestaurant(response.data.restaurant);
    } catch (error) {
      localStorage.removeItem('restaurant_token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(
        `${API_URL}/api/restaurant-admin/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
      );
      const { admin: adminData, restaurant: restaurantData, access_token } = response.data;
      localStorage.setItem('restaurant_token', access_token);
      setToken(access_token);
      setAdmin(adminData);
      setRestaurant(restaurantData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  };

  const register = async (name, email, password, phone, restaurantId) => {
    try {
      const response = await axios.post(`${API_URL}/api/restaurant-admin/register`, {
        name, email, password, phone, restaurant_id: restaurantId
      });
      const { admin: adminData, restaurant: restaurantData, access_token } = response.data;
      localStorage.setItem('restaurant_token', access_token);
      setToken(access_token);
      setAdmin(adminData);
      setRestaurant(restaurantData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('restaurant_token');
    setToken(null);
    setAdmin(null);
    setRestaurant(null);
  };

  return { admin, restaurant, token, loading, login, register, logout, isAuthenticated: !!admin };
};

// Login Page
const RestaurantLogin = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [formData, setFormData] = useState({
    email: '', password: '', name: '', phone: '', restaurantId: ''
  });

  useEffect(() => {
    // Fetch restaurants for registration
    axios.get(`${API_URL}/api/restaurants`).then(res => {
      setRestaurants(res.data);
      if (res.data.length > 0) {
        setFormData(prev => ({ ...prev, restaurantId: res.data[0].id }));
      }
    }).catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = isLogin 
      ? await onLogin(formData.email, formData.password)
      : await onRegister(formData.name, formData.email, formData.password, formData.phone, formData.restaurantId);

    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8 text-orange-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Motana Restaurant</h1>
          <p className="text-gray-500 mt-1">{isLogin ? 'Sign in to manage your restaurant' : 'Register your restaurant'}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Your Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
                className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-orange-500 outline-none"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required
                className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-orange-500 outline-none"
              />
              <select
                value={formData.restaurantId}
                onChange={(e) => setFormData({...formData, restaurantId: e.target.value})}
                required
                className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-orange-500 outline-none"
              >
                <option value="">Select Restaurant</option>
                {restaurants.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </>
          )}
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
            className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-orange-500 outline-none"
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
            className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-orange-500 outline-none"
          />
          <Button 
            type="submit" 
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (isLogin ? 'Sign In' : 'Create Account')}
          </Button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button onClick={() => setIsLogin(!isLogin)} className="text-orange-600 font-semibold hover:underline">
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
};

// Dashboard
const RestaurantDashboard = ({ admin, restaurant, token, onLogout }) => {
  const [stats, setStats] = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [newOrderSound] = useState(new Audio('https://assets.mixkit.co/sfx/preview/mixkit-positive-notification-951.mp3'));

  const api = axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, pendingRes, allRes, menuRes] = await Promise.all([
        api.get('/api/restaurant-admin/stats'),
        api.get('/api/restaurant-admin/orders/pending'),
        api.get('/api/restaurant-admin/orders'),
        api.get('/api/restaurant-admin/menu')
      ]);
      
      // Play sound for new orders
      if (pendingRes.data.length > pendingOrders.length) {
        try { newOrderSound.play(); } catch (e) {}
      }
      
      setStats(statsRes.data);
      setPendingOrders(pendingRes.data);
      setAllOrders(allRes.data);
      setMenuItems(menuRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, [token, pendingOrders.length]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (orderId, action) => {
    try {
      await api.post(`/api/restaurant-admin/orders/${orderId}/${action}`);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to update order');
    }
  };

  const getItemName = (item, lang = 'en') => {
    if (!item?.menu_item?.name) return 'Item';
    const name = item.menu_item.name;
    return typeof name === 'object' ? (name[lang] || name.en) : name;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-orange-600 text-white p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {restaurant?.image && (
              <img src={restaurant.image} alt={restaurant.name} className="w-10 h-10 rounded-lg object-cover" />
            )}
            <div>
              <p className="font-semibold">{restaurant?.name}</p>
              <div className="flex items-center gap-2 text-sm text-orange-200">
                <Star className="w-3 h-3 fill-current" />
                <span>{restaurant?.rating}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {pendingOrders.length > 0 && (
              <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse">
                {pendingOrders.length} New Orders!
              </div>
            )}
            <button onClick={onLogout} className="p-2 hover:bg-white/10 rounded-full">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="max-w-6xl mx-auto p-4 -mt-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <DollarSign className="w-6 h-6 text-green-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">€{stats?.today_revenue?.toFixed(2) || '0.00'}</p>
            <p className="text-sm text-gray-500">Today's Revenue</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <Package className="w-6 h-6 text-blue-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.today_orders || 0}</p>
            <p className="text-sm text-gray-500">Today's Orders</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <Clock className="w-6 h-6 text-orange-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.pending_orders || 0}</p>
            <p className="text-sm text-gray-500">Pending</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <Star className="w-6 h-6 text-yellow-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.rating?.toFixed(1) || '0.0'}</p>
            <p className="text-sm text-gray-500">{stats?.review_count || 0} reviews</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === 'orders' ? 'bg-orange-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <Package className="w-5 h-5" />
            Orders {pendingOrders.length > 0 && `(${pendingOrders.length})`}
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === 'menu' ? 'bg-orange-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <Menu className="w-5 h-5" />
            Menu ({menuItems.length})
          </button>
        </div>

        {/* Content */}
        {activeTab === 'orders' ? (
          <div className="space-y-4 pb-8">
            {/* Pending Orders */}
            {pendingOrders.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  New Orders
                </h3>
                <div className="space-y-3">
                  {pendingOrders.map(order => (
                    <OrderCard 
                      key={order.id} 
                      order={order}
                      getItemName={getItemName}
                      onConfirm={() => updateOrderStatus(order.id, 'confirm')}
                      onPreparing={() => updateOrderStatus(order.id, 'preparing')}
                      onCancel={() => updateOrderStatus(order.id, 'cancel')}
                      isPending={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* All Orders */}
            <div>
              <h3 className="font-semibold text-gray-500 mb-3">All Orders</h3>
              {allOrders.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No orders yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {allOrders.slice(0, 20).map(order => (
                    <OrderCard 
                      key={order.id} 
                      order={order}
                      getItemName={getItemName}
                      onConfirm={() => updateOrderStatus(order.id, 'confirm')}
                      onPreparing={() => updateOrderStatus(order.id, 'preparing')}
                      isPending={false}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 pb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map(item => (
                <div key={item.id} className="bg-white rounded-xl overflow-hidden shadow-sm">
                  <img src={item.image} alt="" className="w-full h-32 object-cover" />
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {typeof item.name === 'object' ? item.name.en : item.name}
                        </p>
                        <p className="text-sm text-gray-500 line-clamp-1">{item.description}</p>
                      </div>
                      <p className="font-bold text-orange-600">€{item.price?.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        item.is_available !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {item.is_available !== false ? 'Available' : 'Unavailable'}
                      </span>
                      <span className="text-xs text-gray-400">{item.category}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const OrderCard = ({ order, getItemName, onConfirm, onPreparing, onCancel, isPending }) => {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    preparing: 'bg-orange-100 text-orange-700',
    on_the_way: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className={`bg-white rounded-xl p-4 shadow-sm ${isPending ? 'border-2 border-orange-300' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-gray-900">Order #{order.id?.slice(0, 8)}</p>
          <p className="text-sm text-gray-500">
            {new Date(order.created_at).toLocaleTimeString()}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-orange-600">€{order.total?.toFixed(2)}</p>
          <span className={`text-xs px-2 py-1 rounded-full ${statusColors[order.status] || 'bg-gray-100'}`}>
            {order.status?.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Items */}
      <div className="bg-gray-50 rounded-lg p-3 mb-3">
        {order.items?.map((item, idx) => (
          <div key={idx} className="flex justify-between text-sm py-1">
            <span>{item.quantity}x {getItemName(item)}</span>
            <span className="text-gray-500">€{((item.menu_item?.price || 0) * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Customer & Address */}
      <div className="text-sm text-gray-600 mb-3">
        <p>📍 {order.delivery_address?.full_address}</p>
        {order.customer && <p>👤 {order.customer.name}</p>}
      </div>

      {/* Actions */}
      {order.status === 'pending' && (
        <div className="flex gap-2">
          <Button onClick={onConfirm} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
            <CheckCircle className="w-4 h-4 mr-2" /> Confirm
          </Button>
          <Button onClick={onCancel} variant="outline" className="text-red-600 border-red-200">
            <XCircle className="w-4 h-4" />
          </Button>
        </div>
      )}
      {order.status === 'confirmed' && (
        <Button onClick={onPreparing} className="w-full bg-orange-600 hover:bg-orange-700 text-white">
          Start Preparing
        </Button>
      )}
    </div>
  );
};

// Main Restaurant Page
const RestaurantPage = () => {
  const { admin, restaurant, token, loading, login, register, logout, isAuthenticated } = useRestaurantAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-orange-600 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <RestaurantLogin onLogin={login} onRegister={register} />;
  }

  return <RestaurantDashboard admin={admin} restaurant={restaurant} token={token} onLogout={logout} />;
};

export default RestaurantPage;
