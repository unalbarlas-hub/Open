import React, { useState, useEffect } from 'react';
import {
  Shield, Users, Store, Package, DollarSign, LogOut,
  Loader2, CheckCircle, XCircle, Clock, TrendingUp,
  Menu as MenuIcon, X, ChevronRight, Truck, User,
  Phone, Mail, MapPin, Car, Building
} from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const SuperAdminPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Data
  const [courierRegistrations, setCourierRegistrations] = useState([]);
  const [restaurantRegistrations, setRestaurantRegistrations] = useState([]);
  const [orders, setOrders] = useState([]);
  
  // Filters
  const [courierFilter, setCourierFilter] = useState('pending');
  const [restaurantFilter, setRestaurantFilter] = useState('pending');
  
  // Login
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' }
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('super_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  useEffect(() => {
    const token = localStorage.getItem('super_admin_token');
    if (token) {
      fetchAdminData();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchAdminData = async () => {
    try {
      const [adminRes, statsRes] = await Promise.all([
        api.get('/api/super-admin/me'),
        api.get('/api/super-admin/stats')
      ]);
      
      setAdmin(adminRes.data);
      setStats(statsRes.data);
      setIsAuthenticated(true);
      
      // Fetch registrations
      await Promise.all([
        fetchCourierRegistrations(),
        fetchRestaurantRegistrations(),
        fetchOrders()
      ]);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      localStorage.removeItem('super_admin_token');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourierRegistrations = async (filter = courierFilter) => {
    try {
      const response = await api.get(`/api/super-admin/courier-registrations?status_filter=${filter}`);
      setCourierRegistrations(response.data);
    } catch (error) {
      console.error('Failed to fetch courier registrations:', error);
    }
  };

  const fetchRestaurantRegistrations = async (filter = restaurantFilter) => {
    try {
      const response = await api.get(`/api/super-admin/restaurant-registrations?status_filter=${filter}`);
      setRestaurantRegistrations(response.data);
    } catch (error) {
      console.error('Failed to fetch restaurant registrations:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await api.get('/api/super-admin/orders?limit=50');
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    try {
      const response = await axios.post(`${API_URL}/api/super-admin/login`, null, {
        params: { email: loginForm.email, password: loginForm.password }
      });
      
      localStorage.setItem('super_admin_token', response.data.access_token);
      setAdmin(response.data.admin);
      setIsAuthenticated(true);
      fetchAdminData();
    } catch (error) {
      setLoginError(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('super_admin_token');
    setIsAuthenticated(false);
    setAdmin(null);
  };

  const approveCourier = async (courierId) => {
    try {
      await api.post(`/api/super-admin/courier-registrations/${courierId}/approve`);
      fetchCourierRegistrations();
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to approve courier');
    }
  };

  const rejectCourier = async (courierId) => {
    const reason = prompt('Rejection reason (optional):');
    try {
      await api.post(`/api/super-admin/courier-registrations/${courierId}/reject?reason=${reason || ''}`);
      fetchCourierRegistrations();
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to reject courier');
    }
  };

  const approveRestaurant = async (restaurantId) => {
    try {
      await api.post(`/api/super-admin/restaurant-registrations/${restaurantId}/approve`);
      fetchRestaurantRegistrations();
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to approve restaurant');
    }
  };

  const rejectRestaurant = async (restaurantId) => {
    const reason = prompt('Rejection reason (optional):');
    try {
      await api.post(`/api/super-admin/restaurant-registrations/${restaurantId}/reject?reason=${reason || ''}`);
      fetchRestaurantRegistrations();
      fetchAdminData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to reject restaurant');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-purple-500" />
      </div>
    );
  }

  // Login Page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-8 border border-purple-500/20">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Super Admin</h1>
            <p className="text-gray-400 mt-2">Motana Management Console</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-red-900/50 border border-red-500 text-red-300 rounded-lg text-sm">
                {loginError}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl bg-gray-700 border border-gray-600 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
                placeholder="admin@motana.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl bg-gray-700 border border-gray-600 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold transition-colors"
            >
              {loginLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 shadow-xl transform transition-transform lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">Super Admin</h3>
                <p className="text-xs text-gray-400">{admin?.email}</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
          >
            <TrendingUp className="w-5 h-5" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('couriers')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${activeTab === 'couriers' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
          >
            <Truck className="w-5 h-5" />
            Couriers
            {stats?.pending_couriers > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {stats.pending_couriers}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('restaurants')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${activeTab === 'restaurants' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
          >
            <Store className="w-5 h-5" />
            Restaurants
            {stats?.pending_restaurants > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {stats.pending_restaurants}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${activeTab === 'orders' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
          >
            <Package className="w-5 h-5" />
            Orders
          </button>
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <header className="bg-gray-800 shadow-sm p-4 flex items-center justify-between border-b border-gray-700">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-300">
              <MenuIcon className="w-6 h-6" />
            </button>
            <h1 className="font-bold text-lg text-white">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'couriers' && 'Courier Management'}
              {activeTab === 'restaurants' && 'Restaurant Management'}
              {activeTab === 'orders' && 'Order Management'}
            </h1>
          </div>
        </header>

        <div className="p-6">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-900/50 rounded-lg">
                      <Clock className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Pending Couriers</p>
                      <p className="text-2xl font-bold text-white">{stats?.pending_couriers || 0}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-900/50 rounded-lg">
                      <Store className="w-6 h-6 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Pending Restaurants</p>
                      <p className="text-2xl font-bold text-white">{stats?.pending_restaurants || 0}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-900/50 rounded-lg">
                      <DollarSign className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Total Revenue</p>
                      <p className="text-2xl font-bold text-white">₾{stats?.total_revenue || 0}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-900/50 rounded-lg">
                      <Users className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Total Users</p>
                      <p className="text-2xl font-bold text-white">{stats?.total_users || 0}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <h3 className="font-bold text-lg text-white mb-4">Platform Overview</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Active Couriers</span>
                      <span className="font-bold text-green-400">{stats?.approved_couriers || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Active Restaurants</span>
                      <span className="font-bold text-green-400">{stats?.approved_restaurants || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Total Orders</span>
                      <span className="font-bold text-white">{stats?.total_orders || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <h3 className="font-bold text-lg text-white mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => setActiveTab('couriers')}
                      className="w-full flex items-center justify-between p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <span className="text-gray-300">Review Courier Applications</span>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </button>
                    <button
                      onClick={() => setActiveTab('restaurants')}
                      className="w-full flex items-center justify-between p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <span className="text-gray-300">Review Restaurant Applications</span>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Couriers Tab */}
          {activeTab === 'couriers' && (
            <div className="space-y-6">
              <div className="flex gap-2">
                {['pending', 'approved', 'rejected', 'all'].map(filter => (
                  <button
                    key={filter}
                    onClick={() => { setCourierFilter(filter); fetchCourierRegistrations(filter); }}
                    className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                      courierFilter === filter
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {courierRegistrations.map(courier => (
                  <div key={courier.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-purple-900/50 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-purple-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white">{courier.name}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          courier.approval_status === 'pending' ? 'bg-yellow-900/50 text-yellow-400' :
                          courier.approval_status === 'approved' ? 'bg-green-900/50 text-green-400' :
                          'bg-red-900/50 text-red-400'
                        }`}>
                          {courier.approval_status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Mail className="w-4 h-4" />
                        <span>{courier.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <Phone className="w-4 h-4" />
                        <span>{courier.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <Car className="w-4 h-4" />
                        <span>{courier.vehicle_type} {courier.vehicle_plate && `• ${courier.vehicle_plate}`}</span>
                      </div>
                      {courier.address && (
                        <div className="flex items-center gap-2 text-gray-400">
                          <MapPin className="w-4 h-4" />
                          <span className="truncate">{courier.address}</span>
                        </div>
                      )}
                    </div>

                    {courier.approval_status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => approveCourier(courier.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => rejectCourier(courier.id)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {courierRegistrations.length === 0 && (
                <div className="text-center py-12">
                  <Truck className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                  <p className="text-gray-400">No courier registrations found</p>
                </div>
              )}
            </div>
          )}

          {/* Restaurants Tab */}
          {activeTab === 'restaurants' && (
            <div className="space-y-6">
              <div className="flex gap-2">
                {['pending', 'approved', 'rejected', 'all'].map(filter => (
                  <button
                    key={filter}
                    onClick={() => { setRestaurantFilter(filter); fetchRestaurantRegistrations(filter); }}
                    className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                      restaurantFilter === filter
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {restaurantRegistrations.map(restaurant => (
                  <div key={restaurant.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                    <div className="flex items-center gap-3 mb-4">
                      <img
                        src={restaurant.image}
                        alt={restaurant.name}
                        className="w-12 h-12 rounded-lg object-cover"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/48'; }}
                      />
                      <div>
                        <h4 className="font-bold text-white">{restaurant.name}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          restaurant.approval_status === 'pending' ? 'bg-yellow-900/50 text-yellow-400' :
                          restaurant.approval_status === 'approved' ? 'bg-green-900/50 text-green-400' :
                          'bg-red-900/50 text-red-400'
                        }`}>
                          {restaurant.approval_status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Building className="w-4 h-4" />
                        <span>{restaurant.cuisine?.en || restaurant.category}</span>
                      </div>
                      {restaurant.address && (
                        <div className="flex items-center gap-2 text-gray-400">
                          <MapPin className="w-4 h-4" />
                          <span className="truncate">{restaurant.address}</span>
                        </div>
                      )}
                      {restaurant.admin && (
                        <>
                          <div className="flex items-center gap-2 text-gray-400">
                            <User className="w-4 h-4" />
                            <span>{restaurant.admin.name}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-400">
                            <Mail className="w-4 h-4" />
                            <span>{restaurant.admin.email}</span>
                          </div>
                        </>
                      )}
                    </div>

                    {restaurant.approval_status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => approveRestaurant(restaurant.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => rejectRestaurant(restaurant.id)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {restaurantRegistrations.length === 0 && (
                <div className="text-center py-12">
                  <Store className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                  <p className="text-gray-400">No restaurant registrations found</p>
                </div>
              )}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Order ID</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Customer</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Restaurant</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Total</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Courier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-700/50">
                      <td className="px-4 py-3 font-medium text-white">#{order.id?.slice(-6)}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{order.user_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{order.restaurant_name}</td>
                      <td className="px-4 py-3 font-medium text-white">₾{order.total?.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          order.status === 'delivered' ? 'bg-green-900/50 text-green-400' :
                          order.status === 'cancelled' ? 'bg-red-900/50 text-red-400' :
                          order.status === 'on_the_way' ? 'bg-blue-900/50 text-blue-400' :
                          'bg-yellow-900/50 text-yellow-400'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">{order.courier_name || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {orders.length === 0 && (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                  <p className="text-gray-400">No orders found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminPage;
