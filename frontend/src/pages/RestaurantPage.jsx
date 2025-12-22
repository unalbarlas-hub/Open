import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Store, Package, Clock, DollarSign, Star, Settings, 
  CheckCircle, XCircle, ChefHat, LogOut, Loader2, 
  Plus, Trash2, Edit2, Save, X, User, Menu as MenuIcon,
  Bell, BarChart3, TrendingUp, Users, Truck, Image,
  Phone, MapPin, Calendar, PieChart, Navigation
} from 'lucide-react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const API_URL = process.env.REACT_APP_BACKEND_URL;

// Custom icons for map
const courierIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const restaurantIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const deliveryIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Map component to update view
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

const API_URL = process.env.REACT_APP_BACKEND_URL;

const RestaurantPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState(null);
  const [orders, setOrders] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [availableCouriers, setAvailableCouriers] = useState([]);
  const [nearbyCouriers, setNearbyCouriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedOrderForCourier, setSelectedOrderForCourier] = useState(null);
  const [selectedCourierOnMap, setSelectedCourierOnMap] = useState(null);
  const [restaurantLocation, setRestaurantLocation] = useState({ lat: 41.6168, lng: 41.6367 });
  
  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Menu editing
  const [showAddItem, setShowAddItem] = useState(false);
  const [showExtrasModal, setShowExtrasModal] = useState(false);
  const [selectedItemForExtras, setSelectedItemForExtras] = useState(null);
  const [newItem, setNewItem] = useState({
    name: { en: '', tr: '', ka: '', ru: '' },
    description: '',
    price: '',
    image: '',
    category: 'main'
  });
  const [newExtra, setNewExtra] = useState({
    name: '',
    price: 0,
    category: 'sauce'
  });

  // Create API instance
  const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' }
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('restaurant_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  useEffect(() => {
    const token = localStorage.getItem('restaurant_admin_token');
    if (token) {
      fetchAdminData();
    } else {
      setLoading(false);
    }
  }, []);

  // Polling for new orders
  useEffect(() => {
    if (isAuthenticated) {
      const interval = setInterval(fetchPendingOrders, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const fetchAdminData = async () => {
    try {
      const [adminRes, statsRes, ordersRes, pendingRes, menuRes] = await Promise.all([
        api.get('/api/restaurant-admin/me'),
        api.get('/api/restaurant-admin/stats'),
        api.get('/api/restaurant-admin/orders'),
        api.get('/api/restaurant-admin/orders/pending'),
        api.get('/api/restaurant-admin/menu')
      ]);
      
      setAdmin(adminRes.data);
      setRestaurant(adminRes.data.restaurant);
      setStats(statsRes.data);
      setOrders(ordersRes.data);
      setPendingOrders(pendingRes.data);
      setMenuItems(menuRes.data);
      setIsAuthenticated(true);
      
      // Fetch reports
      if (adminRes.data.restaurant?.id) {
        fetchReports(adminRes.data.restaurant.id);
        fetchAvailableCouriers();
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      localStorage.removeItem('restaurant_admin_token');
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async (restaurantId) => {
    try {
      const [overviewRes, popularRes, hourlyRes, ratingsRes] = await Promise.all([
        api.get(`/api/restaurant-admin/reports/overview?restaurant_id=${restaurantId}&days=30`),
        api.get(`/api/restaurant-admin/reports/popular-items?restaurant_id=${restaurantId}`),
        api.get(`/api/restaurant-admin/reports/hourly-orders?restaurant_id=${restaurantId}`),
        api.get(`/api/restaurant-admin/reports/ratings?restaurant_id=${restaurantId}`)
      ]);
      
      setReports({
        overview: overviewRes.data,
        popularItems: popularRes.data,
        hourlyOrders: hourlyRes.data,
        ratings: ratingsRes.data
      });
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    }
  };

  const fetchAvailableCouriers = async () => {
    try {
      const response = await api.get('/api/restaurant-admin/couriers/available');
      setAvailableCouriers(response.data);
    } catch (error) {
      console.error('Failed to fetch couriers:', error);
    }
  };

  const fetchNearbyCouriers = async () => {
    try {
      const response = await api.get(`/api/restaurant-admin/couriers/nearby?lat=${restaurantLocation.lat}&lng=${restaurantLocation.lng}&radius_km=15`);
      setNearbyCouriers(response.data);
    } catch (error) {
      console.error('Failed to fetch nearby couriers:', error);
    }
  };

  // Polling for courier locations
  useEffect(() => {
    if (isAuthenticated && activeTab === 'couriers') {
      fetchNearbyCouriers();
      const interval = setInterval(fetchNearbyCouriers, 10000); // Update every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, activeTab]);

  const fetchPendingOrders = async () => {
    try {
      const response = await api.get('/api/restaurant-admin/orders/pending');
      setPendingOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch pending orders:', error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    try {
      const response = await axios.post(`${API_URL}/api/restaurant-admin/login`, null, {
        params: { email: loginForm.email, password: loginForm.password }
      });
      
      localStorage.setItem('restaurant_admin_token', response.data.access_token);
      setAdmin(response.data.admin);
      setRestaurant(response.data.restaurant);
      setIsAuthenticated(true);
      fetchAdminData();
    } catch (error) {
      setLoginError(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('restaurant_admin_token');
    setIsAuthenticated(false);
    setAdmin(null);
  };

  const updateOrderStatus = async (orderId, action) => {
    try {
      await api.post(`/api/restaurant-admin/orders/${orderId}/${action}`);
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to update order');
    }
  };

  const assignCourier = async (orderId, courierId) => {
    try {
      await api.post(`/api/restaurant-admin/orders/${orderId}/assign-courier?courier_id=${courierId}`);
      setSelectedOrderForCourier(null);
      fetchAdminData();
      fetchAvailableCouriers();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to assign courier');
    }
  };

  const handleAddMenuItem = async () => {
    try {
      await api.post('/api/restaurant-admin/menu', null, {
        params: {
          name: JSON.stringify(newItem.name),
          description: newItem.description,
          price: parseFloat(newItem.price),
          image: newItem.image,
          category: newItem.category
        }
      });
      setShowAddItem(false);
      setNewItem({ name: { en: '', tr: '', ka: '', ru: '' }, description: '', price: '', image: '', category: 'main' });
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to add item');
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await api.delete(`/api/restaurant-admin/menu/${itemId}`);
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to delete item');
    }
  };

  const toggleItemAvailability = async (item) => {
    try {
      await api.put(`/api/restaurant-admin/menu/${item.id}`, null, {
        params: { is_available: !item.is_available }
      });
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to update item');
    }
  };

  const handleAddExtra = async () => {
    try {
      await api.post('/api/menu-extras/', {
        restaurant_id: restaurant.id,
        menu_item_id: selectedItemForExtras?.id || null,
        name: newExtra.name,
        price: parseFloat(newExtra.price) || 0,
        category: newExtra.category
      });
      setNewExtra({ name: '', price: 0, category: 'sauce' });
      alert('Extra added successfully!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to add extra');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-orange-500" />
      </div>
    );
  }

  // Login Page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Store className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Restaurant Admin</h1>
            <p className="text-gray-500 mt-2">Manage your restaurant on Motana</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {loginError}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                placeholder="admin@restaurant.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold transition-colors"
            >
              {loginLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Sign In'}
            </button>

            <p className="text-center text-gray-600 mt-4">
              New restaurant partner?{' '}
              <Link to="/restaurant/register" className="text-orange-500 font-semibold hover:underline">
                Register here
              </Link>
            </p>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm truncate">{restaurant?.name}</h3>
                <p className="text-xs text-gray-500">{admin?.role}</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="p-4 space-y-3">
          <div className="bg-green-50 rounded-xl p-3">
            <div className="text-sm text-green-600">Today's Revenue</div>
            <div className="text-2xl font-bold text-green-700">₾{stats?.today_revenue?.toFixed(2) || '0.00'}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-orange-50 rounded-xl p-3">
              <div className="text-xs text-orange-600">Pending</div>
              <div className="text-lg font-bold text-orange-700">{stats?.pending_orders || 0}</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-xs text-gray-500">Today</div>
              <div className="text-lg font-bold">{stats?.today_orders || 0}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{stats?.rating || 0}</span>
            <span className="text-gray-500">({stats?.review_count || 0} reviews)</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'orders' ? 'bg-orange-500 text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Package className="w-5 h-5" />
            Orders
            {pendingOrders.length > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
                {pendingOrders.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'menu' ? 'bg-orange-500 text-white' : 'hover:bg-gray-100'
            }`}
          >
            <ChefHat className="w-5 h-5" />
            Menu
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'reports' ? 'bg-orange-500 text-white' : 'hover:bg-gray-100'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            Reports
          </button>
          <button
            onClick={() => setActiveTab('couriers')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'couriers' ? 'bg-orange-500 text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Truck className="w-5 h-5" />
            Couriers
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'settings' ? 'bg-orange-500 text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </nav>

        {/* Logout */}
        <div className="absolute bottom-4 left-4 right-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <header className="bg-white shadow-sm p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
              <MenuIcon className="w-6 h-6" />
            </button>
            <h1 className="font-bold text-lg">
              {activeTab === 'orders' && 'Orders'}
              {activeTab === 'menu' && 'Menu Management'}
              {activeTab === 'reports' && 'Reports & Analytics'}
              {activeTab === 'couriers' && 'Courier Management'}
              {activeTab === 'settings' && 'Restaurant Settings'}
            </h1>
          </div>
          {pendingOrders.length > 0 && (
            <div className="flex items-center gap-2 bg-red-100 text-red-700 px-3 py-1 rounded-full animate-pulse">
              <Bell className="w-4 h-4" />
              <span className="text-sm font-medium">{pendingOrders.length} new orders</span>
            </div>
          )}
        </header>

        {/* Content */}
        <div className="p-6">
          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {pendingOrders.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    New Orders
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {pendingOrders.map(order => (
                      <div key={order.id} className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-orange-500">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold">#{order.id.slice(-6)}</span>
                          <span className="text-orange-600 font-bold">₾{order.total?.toFixed(2)}</span>
                        </div>
                        
                        {/* Items */}
                        <div className="space-y-1 mb-3">
                          {order.items?.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{item.quantity}x {typeof item.name === 'object' ? item.name.en : item.name}</span>
                              <span>₾{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        {/* Special Instructions */}
                        {order.special_instructions && (
                          <p className="text-sm text-gray-500 italic mb-3">
                            Note: {order.special_instructions}
                          </p>
                        )}

                        {/* Address */}
                        <p className="text-sm text-gray-600 mb-4">
                          📍 {order.delivery_address?.full_address}
                        </p>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateOrderStatus(order.id, 'confirm')}
                            className="flex-1 bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600 flex items-center justify-center gap-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'cancel')}
                            className="flex-1 bg-red-500 text-white py-2 rounded-lg font-medium hover:bg-red-600 flex items-center justify-center gap-1"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* All Orders */}
              <h2 className="text-lg font-bold mb-4">All Orders</h2>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Order ID</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Items</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Total</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Courier</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">#{order.id.slice(-6)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {order.items?.map(i => `${i.quantity}x ${typeof i.name === 'object' ? i.name.en : i.name}`).join(', ').substring(0, 30)}...
                        </td>
                        <td className="px-4 py-3 font-medium">₾{order.total?.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            order.status === 'preparing' ? 'bg-yellow-100 text-yellow-700' :
                            order.status === 'on_the_way' ? 'bg-blue-100 text-blue-700' :
                            order.status === 'confirmed' ? 'bg-purple-100 text-purple-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {order.courier_name || (
                            <button
                              onClick={() => setSelectedOrderForCourier(order)}
                              className="text-orange-600 hover:underline"
                            >
                              Assign
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {order.status === 'confirmed' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'preparing')}
                              className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                            >
                              Start Preparing
                            </button>
                          )}
                          {order.status === 'preparing' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'ready')}
                              className="text-sm text-green-600 hover:text-green-700 font-medium"
                            >
                              Mark Ready
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Reports Tab */}
          {activeTab === 'reports' && reports && (
            <div className="space-y-6">
              {/* Overview Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Revenue (30d)</p>
                      <p className="text-xl font-bold">₾{reports.overview?.total_revenue?.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Package className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Orders</p>
                      <p className="text-xl font-bold">{reports.overview?.total_orders}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Avg Order</p>
                      <p className="text-xl font-bold">₾{reports.overview?.avg_order_value?.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Star className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Rating</p>
                      <p className="text-xl font-bold">{reports.ratings?.average_rating || 0}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Popular Items */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Popular Items</h3>
                <div className="space-y-3">
                  {reports.popularItems?.popular_items?.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-bold">
                          {idx + 1}
                        </span>
                        <span className="font-medium">{typeof item.name === 'object' ? item.name.en : item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₾{item.total_revenue?.toFixed(2)}</p>
                        <p className="text-sm text-gray-500">{item.total_quantity} sold</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Completion Rate */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h3 className="font-bold text-lg mb-4">Order Status</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Completed</span>
                      <span className="font-bold text-green-600">{reports.overview?.completed_orders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cancelled</span>
                      <span className="font-bold text-red-600">{reports.overview?.cancelled_orders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pending</span>
                      <span className="font-bold text-yellow-600">{reports.overview?.pending_orders}</span>
                    </div>
                    <div className="pt-3 border-t">
                      <div className="flex justify-between">
                        <span className="font-medium">Completion Rate</span>
                        <span className="font-bold text-green-600">{reports.overview?.completion_rate}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h3 className="font-bold text-lg mb-4">Rating Distribution</h3>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map(star => (
                      <div key={star} className="flex items-center gap-3">
                        <span className="w-8 text-sm">{star}★</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-yellow-400 h-2 rounded-full"
                            style={{ 
                              width: `${reports.ratings?.total_ratings > 0 
                                ? (reports.ratings?.rating_distribution?.[star] / reports.ratings?.total_ratings * 100) 
                                : 0}%` 
                            }}
                          />
                        </div>
                        <span className="w-8 text-sm text-gray-500">
                          {reports.ratings?.rating_distribution?.[star] || 0}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Peak Hours */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Peak Hours (Last 7 days)</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Your busiest hour: <span className="font-bold text-orange-600">{reports.hourlyOrders?.peak_hour}:00</span>
                </p>
                <div className="flex items-end gap-1 h-32">
                  {Object.entries(reports.hourlyOrders?.hourly_distribution || {}).map(([hour, count]) => (
                    <div 
                      key={hour}
                      className="flex-1 bg-orange-200 rounded-t hover:bg-orange-300 transition-colors relative group"
                      style={{ height: `${Math.max(5, count * 10)}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {hour}:00 - {count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Couriers Tab with Map */}
          {activeTab === 'couriers' && (
            <div className="space-y-6">
              {/* Map View */}
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b flex items-center justify-between">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-orange-500" />
                    Nearby Couriers Map
                  </h3>
                  <span className="text-sm text-gray-500">
                    {nearbyCouriers.length} courier(s) within 15km
                  </span>
                </div>
                <div className="h-[400px]">
                  <MapContainer
                    center={[restaurantLocation.lat, restaurantLocation.lng]}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapUpdater center={[restaurantLocation.lat, restaurantLocation.lng]} />
                    
                    {/* Restaurant Location */}
                    <Marker position={[restaurantLocation.lat, restaurantLocation.lng]} icon={restaurantIcon}>
                      <Popup>
                        <div className="text-center">
                          <strong className="text-orange-600">{restaurant?.name || 'Your Restaurant'}</strong>
                          <p className="text-xs text-gray-500">Restaurant Location</p>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Courier Markers */}
                    {nearbyCouriers.map(courier => (
                      courier.latitude && courier.longitude && (
                        <Marker 
                          key={courier.id} 
                          position={[courier.latitude, courier.longitude]} 
                          icon={courierIcon}
                          eventHandlers={{
                            click: () => setSelectedCourierOnMap(courier)
                          }}
                        >
                          <Popup>
                            <div className="min-w-[180px]">
                              <h4 className="font-bold text-green-600">{courier.name}</h4>
                              <p className="text-xs text-gray-500">{courier.vehicle_type}</p>
                              <div className="mt-2 text-xs space-y-1">
                                <p className="flex items-center gap-1">
                                  <Star className="w-3 h-3 text-yellow-500" />
                                  {courier.rating} • {courier.total_deliveries} deliveries
                                </p>
                                <p className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-gray-400" />
                                  {courier.distance_km} km away
                                </p>
                                <p className="flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-gray-400" />
                                  {courier.phone}
                                </p>
                              </div>
                              {pendingOrders.length > 0 && (
                                <button
                                  onClick={() => {
                                    setSelectedCourierOnMap(courier);
                                    setSelectedOrderForCourier(pendingOrders[0]);
                                  }}
                                  className="mt-2 w-full bg-green-500 text-white text-xs py-1 rounded hover:bg-green-600"
                                >
                                  Assign to Order
                                </button>
                              )}
                            </div>
                          </Popup>
                        </Marker>
                      )
                    ))}

                    {/* Pending Order Delivery Locations */}
                    {pendingOrders.map(order => (
                      order.delivery_address?.latitude && order.delivery_address?.longitude && (
                        <Marker 
                          key={order.id} 
                          position={[order.delivery_address.latitude, order.delivery_address.longitude]} 
                          icon={deliveryIcon}
                        >
                          <Popup>
                            <div className="min-w-[150px]">
                              <h4 className="font-bold text-red-600">Order #{order.id.slice(-6)}</h4>
                              <p className="text-xs text-gray-600">{order.delivery_address.full_address}</p>
                              <p className="text-xs font-bold mt-1">₾{order.total?.toFixed(2)}</p>
                            </div>
                          </Popup>
                        </Marker>
                      )
                    ))}
                  </MapContainer>
                </div>
              </div>

              {/* Courier Assignment Panel */}
              {selectedOrderForCourier && (
                <div className="bg-orange-50 rounded-xl p-6 border-2 border-orange-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-orange-700">Assign Courier to Order</h3>
                    <button onClick={() => setSelectedOrderForCourier(null)} className="text-gray-400 hover:text-gray-600">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="mb-4 p-3 bg-white rounded-lg">
                    <p className="font-medium">Order #{selectedOrderForCourier.id.slice(-6)}</p>
                    <p className="text-sm text-gray-600">{selectedOrderForCourier.delivery_address?.full_address}</p>
                    <p className="text-sm font-bold text-green-600">₾{selectedOrderForCourier.total?.toFixed(2)}</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {nearbyCouriers.filter(c => c.status === 'online').map(courier => (
                      <button
                        key={courier.id}
                        onClick={() => assignCourier(selectedOrderForCourier.id, courier.id)}
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          selectedCourierOnMap?.id === courier.id 
                            ? 'border-green-500 bg-green-50' 
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <p className="font-medium text-sm">{courier.name}</p>
                        <p className="text-xs text-gray-500">{courier.vehicle_type} • {courier.distance_km}km</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Courier List */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Available Couriers ({nearbyCouriers.filter(c => c.status === 'online').length})</h3>
                {nearbyCouriers.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No couriers nearby at the moment</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {nearbyCouriers.map(courier => (
                      <div 
                        key={courier.id} 
                        className={`border rounded-xl p-4 cursor-pointer transition-all ${
                          selectedCourierOnMap?.id === courier.id ? 'border-green-500 bg-green-50' : 'hover:border-green-300'
                        }`}
                        onClick={() => setSelectedCourierOnMap(courier)}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            courier.status === 'online' ? 'bg-green-100' : 'bg-yellow-100'
                          }`}>
                            <User className={`w-6 h-6 ${courier.status === 'online' ? 'text-green-600' : 'text-yellow-600'}`} />
                          </div>
                          <div>
                            <h4 className="font-bold">{courier.name}</h4>
                            <p className="text-sm text-gray-500">{courier.vehicle_type}</p>
                          </div>
                          <span className={`ml-auto text-xs px-2 py-1 rounded-full ${
                            courier.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {courier.status}
                          </span>
                        </div>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span>{courier.distance_km} km away</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span>{courier.phone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-400" />
                            <span>{courier.rating} • {courier.total_deliveries} deliveries</span>
                          </div>
                        </div>
                        {pendingOrders.length > 0 && courier.status === 'online' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrderForCourier(pendingOrders[0]);
                              setSelectedCourierOnMap(courier);
                            }}
                            className="mt-3 w-full bg-green-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-600"
                          >
                            Assign to Order
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending Orders for Assignment */}
              {pendingOrders.length > 0 && (
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h3 className="font-bold text-lg mb-4 text-orange-600">Orders Waiting for Courier ({pendingOrders.length})</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {pendingOrders.filter(o => o.status === 'confirmed' || o.status === 'preparing').map(order => (
                      <div key={order.id} className="border-2 border-orange-200 rounded-xl p-4 bg-orange-50">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-bold">#{order.id.slice(-6)}</span>
                          <span className="text-green-600 font-bold">₾{order.total?.toFixed(2)}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          <MapPin className="w-4 h-4 inline mr-1" />
                          {order.delivery_address?.full_address}
                        </p>
                        <button
                          onClick={() => setSelectedOrderForCourier(order)}
                          className="w-full bg-orange-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-orange-600"
                        >
                          Select Courier
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Menu Tab */}
          {activeTab === 'menu' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold">Menu Items</h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowExtrasModal(true)}
                    className="flex items-center gap-2 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                  >
                    <Plus className="w-4 h-4" />
                    Add Extras/Sauces
                  </button>
                  <button
                    onClick={() => setShowAddItem(true)}
                    className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
                  >
                    <Plus className="w-4 h-4" />
                    Add Item
                  </button>
                </div>
              </div>

              {/* Add Item Modal */}
              {showAddItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                  <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                    <h3 className="font-bold text-lg mb-4">Add Menu Item</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Name (English) *</label>
                        <input
                          type="text"
                          value={newItem.name.en}
                          onChange={(e) => setNewItem({ ...newItem, name: { ...newItem.name, en: e.target.value } })}
                          className="w-full px-3 py-2 border rounded-lg"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Name (Turkish)</label>
                        <input
                          type="text"
                          value={newItem.name.tr}
                          onChange={(e) => setNewItem({ ...newItem, name: { ...newItem.name, tr: e.target.value } })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <input
                          type="text"
                          value={newItem.description}
                          onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Price (₾) *</label>
                        <input
                          type="number"
                          value={newItem.price}
                          onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Image URL</label>
                        <input
                          type="url"
                          value={newItem.image}
                          onChange={(e) => setNewItem({ ...newItem, image: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                          placeholder="https://..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Category</label>
                        <select
                          value={newItem.category}
                          onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        >
                          <option value="main">Main Dishes</option>
                          <option value="sides">Sides</option>
                          <option value="drinks">Drinks</option>
                          <option value="desserts">Desserts</option>
                        </select>
                      </div>
                      <div className="flex gap-2 pt-4">
                        <button
                          onClick={() => setShowAddItem(false)}
                          className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleAddMenuItem}
                          className="flex-1 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
                        >
                          Add Item
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Add Extras Modal */}
              {showExtrasModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                  <div className="bg-white rounded-xl p-6 w-full max-w-md">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg">Add Sauce/Extra</h3>
                      <button onClick={() => setShowExtrasModal(false)}>
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mb-4">
                      Add sauces, toppings, or extras that customers can add to their orders.
                      Set price to 0 for free items.
                    </p>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Name *</label>
                        <input
                          type="text"
                          value={newExtra.name}
                          onChange={(e) => setNewExtra({ ...newExtra, name: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                          placeholder="e.g., Ketchup, Extra Cheese"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Price (₾) - Set 0 for free</label>
                        <input
                          type="number"
                          value={newExtra.price}
                          onChange={(e) => setNewExtra({ ...newExtra, price: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                          min="0"
                          step="0.5"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Category</label>
                        <select
                          value={newExtra.category}
                          onChange={(e) => setNewExtra({ ...newExtra, category: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        >
                          <option value="sauce">Sauce (Free)</option>
                          <option value="topping">Topping (Paid)</option>
                          <option value="extra">Extra (Paid)</option>
                          <option value="side">Side</option>
                          <option value="drink">Drink</option>
                        </select>
                      </div>
                      <div className="flex gap-2 pt-4">
                        <button
                          onClick={() => setShowExtrasModal(false)}
                          className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleAddExtra}
                          className="flex-1 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                        >
                          Add Extra
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Menu Items Grid */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {menuItems.map(item => (
                  <div key={item.id} className={`bg-white rounded-xl shadow-sm overflow-hidden ${!item.is_available && 'opacity-60'}`}>
                    <div className="relative">
                      <img src={item.image} alt={item.name?.en} className="w-full h-32 object-cover" />
                      {!item.image && (
                        <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                          <Image className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold">{typeof item.name === 'object' ? item.name.en : item.name}</h3>
                        <span className="font-bold text-orange-600">₾{item.price}</span>
                      </div>
                      <p className="text-sm text-gray-500 mb-3">{item.description}</p>
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => toggleItemAvailability(item)}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            item.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {item.is_available ? 'Available' : 'Unavailable'}
                        </button>
                        <button
                          onClick={() => handleDeleteMenuItem(item.id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="font-bold text-lg mb-6">Restaurant Settings</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name</label>
                    <input
                      type="text"
                      value={restaurant?.name || ''}
                      readOnly
                      className="w-full px-4 py-2 border rounded-lg bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Time</label>
                    <input
                      type="text"
                      value={restaurant?.delivery_time || ''}
                      placeholder="e.g., 20-30"
                      className="w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Fee (₾)</label>
                    <input
                      type="number"
                      value={restaurant?.delivery_fee || 0}
                      className="w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                  <div className="flex items-center justify-between py-3 border-t">
                    <div>
                      <p className="font-medium">Restaurant Status</p>
                      <p className="text-sm text-gray-500">Accept orders when active</p>
                    </div>
                    <button
                      className={`px-4 py-2 rounded-lg font-medium ${
                        restaurant?.is_active 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {restaurant?.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Courier Assignment Modal */}
      {selectedOrderForCourier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="font-bold text-lg mb-4">Assign Courier to Order #{selectedOrderForCourier.id.slice(-6)}</h3>
            {availableCouriers.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No couriers available</p>
            ) : (
              <div className="space-y-3">
                {availableCouriers.map(courier => (
                  <button
                    key={courier.id}
                    onClick={() => assignCourier(selectedOrderForCourier.id, courier.id)}
                    className="w-full flex items-center gap-3 p-3 border rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium">{courier.name}</p>
                      <p className="text-sm text-gray-500">{courier.vehicle_type} • {courier.rating}★</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setSelectedOrderForCourier(null)}
              className="w-full mt-4 px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantPage;
