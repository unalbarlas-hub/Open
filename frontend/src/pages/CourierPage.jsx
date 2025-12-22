import React, { useState, useEffect, useCallback } from 'react';
import { 
  Bike, MapPin, Phone, Clock, CheckCircle, Package, Navigation, 
  DollarSign, Star, Power, PowerOff, RefreshCw, ChevronRight,
  User, LogOut, Loader2, AlertCircle
} from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

// Auth Context for Courier
const useCourierAuth = () => {
  const [courier, setCourier] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('courier_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCourier();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCourier = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courier/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourier(response.data);
    } catch (error) {
      localStorage.removeItem('courier_token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/api/courier/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
      const { courier: courierData, access_token } = response.data;
      localStorage.setItem('courier_token', access_token);
      setToken(access_token);
      setCourier(courierData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  };

  const register = async (name, email, password, phone, vehicleType) => {
    try {
      const response = await axios.post(`${API_URL}/api/courier/register`, {
        name, email, password, phone, vehicle_type: vehicleType
      });
      const { courier: courierData, access_token } = response.data;
      localStorage.setItem('courier_token', access_token);
      setToken(access_token);
      setCourier(courierData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('courier_token');
    setToken(null);
    setCourier(null);
  };

  return { courier, token, loading, login, register, logout, isAuthenticated: !!courier };
};

// Login Page
const CourierLogin = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '', password: '', name: '', phone: '', vehicleType: 'motorcycle'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = isLogin 
      ? await onLogin(formData.email, formData.password)
      : await onRegister(formData.name, formData.email, formData.password, formData.phone, formData.vehicleType);

    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Bike className="w-8 h-8 text-purple-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Motana Courier</h1>
          <p className="text-gray-500 mt-1">{isLogin ? 'Sign in to your account' : 'Create your account'}</p>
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
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
                className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-purple-500 outline-none"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required
                className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-purple-500 outline-none"
              />
              <select
                value={formData.vehicleType}
                onChange={(e) => setFormData({...formData, vehicleType: e.target.value})}
                className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="motorcycle">🏍️ Motorcycle</option>
                <option value="bicycle">🚲 Bicycle</option>
                <option value="car">🚗 Car</option>
              </select>
            </>
          )}
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
            className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-purple-500 outline-none"
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
            className="w-full p-3 rounded-xl bg-gray-100 border-none focus:ring-2 focus:ring-purple-500 outline-none"
          />
          <Button 
            type="submit" 
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (isLogin ? 'Sign In' : 'Create Account')}
          </Button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button onClick={() => setIsLogin(!isLogin)} className="text-purple-600 font-semibold hover:underline">
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
};

// Dashboard
const CourierDashboard = ({ courier, token, onLogout }) => {
  const [stats, setStats] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [isOnline, setIsOnline] = useState(courier?.status === 'online');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available');

  const api = axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, availableRes, myRes] = await Promise.all([
        api.get('/api/courier/stats'),
        api.get('/api/courier/available-orders'),
        api.get('/api/courier/my-orders')
      ]);
      setStats(statsRes.data);
      setAvailableOrders(availableRes.data);
      setMyOrders(myRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const toggleOnline = async () => {
    const newStatus = isOnline ? 'offline' : 'online';
    try {
      await api.put(`/api/courier/status?status=${newStatus}`);
      setIsOnline(!isOnline);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const acceptOrder = async (orderId) => {
    try {
      await api.post(`/api/courier/orders/${orderId}/accept`);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to accept order');
    }
  };

  const updateOrderStatus = async (orderId, action) => {
    try {
      await api.post(`/api/courier/orders/${orderId}/${action}`);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to update order');
    }
  };

  const activeOrders = myOrders.filter(o => !['delivered', 'cancelled'].includes(o.status));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-purple-600 text-white p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">{courier?.name}</p>
              <p className="text-sm text-purple-200">{courier?.vehicle_type}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleOnline}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                isOnline ? 'bg-green-500 text-white' : 'bg-white/20 text-white'
              }`}
            >
              {isOnline ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
              {isOnline ? 'Online' : 'Offline'}
            </button>
            <button onClick={onLogout} className="p-2 hover:bg-white/10 rounded-full">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="max-w-4xl mx-auto p-4 -mt-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <DollarSign className="w-6 h-6 text-green-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">€{stats?.today_earnings?.toFixed(2) || '0.00'}</p>
            <p className="text-sm text-gray-500">Today</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <Package className="w-6 h-6 text-blue-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.today_deliveries || 0}</p>
            <p className="text-sm text-gray-500">Deliveries</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <Star className="w-6 h-6 text-yellow-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.rating?.toFixed(1) || '5.0'}</p>
            <p className="text-sm text-gray-500">Rating</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <DollarSign className="w-6 h-6 text-purple-500 mb-2" />
            <p className="text-2xl font-bold text-gray-900">€{stats?.total_earnings?.toFixed(2) || '0.00'}</p>
            <p className="text-sm text-gray-500">Total</p>
          </div>
        </div>
      </div>

      {/* Active Orders Alert */}
      {activeOrders.length > 0 && (
        <div className="max-w-4xl mx-auto px-4 mb-4">
          <div className="bg-purple-100 border border-purple-200 rounded-xl p-4">
            <p className="font-semibold text-purple-800">
              🚴 You have {activeOrders.length} active delivery
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'available' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Available ({availableOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('my')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'my' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            My Orders ({myOrders.length})
          </button>
        </div>

        {/* Orders List */}
        <div className="space-y-4 pb-8">
          {activeTab === 'available' ? (
            availableOrders.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No available orders</p>
                <button onClick={fetchData} className="mt-4 text-purple-600 flex items-center gap-2 mx-auto">
                  <RefreshCw className="w-4 h-4" /> Refresh
                </button>
              </div>
            ) : (
              availableOrders.map((order) => (
                <OrderCard 
                  key={order.id} 
                  order={order} 
                  onAccept={() => acceptOrder(order.id)}
                  type="available"
                />
              ))
            )
          ) : (
            myOrders.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No orders yet</p>
              </div>
            ) : (
              myOrders.map((order) => (
                <OrderCard 
                  key={order.id} 
                  order={order}
                  onStatusUpdate={updateOrderStatus}
                  type="my"
                />
              ))
            )
          )}
        </div>
      </div>
    </div>
  );
};

const OrderCard = ({ order, onAccept, onStatusUpdate, type }) => {
  const isActive = !['delivered', 'cancelled'].includes(order.status);
  
  return (
    <div className={`bg-white rounded-xl p-4 shadow-sm ${isActive ? 'border-2 border-purple-200' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-gray-900">{order.restaurant?.name}</p>
          <p className="text-sm text-gray-500">Order #{order.id?.slice(0, 8)}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-purple-600">€{order.total?.toFixed(2)}</p>
          <span className={`text-xs px-2 py-1 rounded-full ${
            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
            'bg-purple-100 text-purple-700'
          }`}>
            {order.status?.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
          <div>
            <p className="text-gray-600">{order.delivery_address?.full_address}</p>
            <p className="text-gray-400">{order.delivery_address?.district}, {order.delivery_address?.city}</p>
          </div>
        </div>
      </div>

      {type === 'available' && (
        <Button onClick={onAccept} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
          Accept Order
        </Button>
      )}

      {type === 'my' && isActive && (
        <div className="flex gap-2">
          {order.status === 'on_the_way' && (
            <Button onClick={() => onStatusUpdate(order.id, 'arriving')} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              Almost There
            </Button>
          )}
          {(order.status === 'on_the_way' || order.status === 'arriving') && (
            <Button onClick={() => onStatusUpdate(order.id, 'delivered')} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
              <CheckCircle className="w-4 h-4 mr-2" /> Delivered
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

// Main Courier Page
const CourierPage = () => {
  const { courier, token, loading, login, register, logout, isAuthenticated } = useCourierAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-purple-600 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <CourierLogin onLogin={login} onRegister={register} />;
  }

  return <CourierDashboard courier={courier} token={token} onLogout={logout} />;
};

export default CourierPage;
