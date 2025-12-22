import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, Package, Clock, DollarSign, Star, Truck, 
  CheckCircle, Navigation, Phone, LogOut, Loader2, 
  ToggleLeft, ToggleRight, User, Menu, X
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

// Fix leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom courier icon
const courierIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Destination icon (delivery location)
const destinationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Restaurant icon (pickup location)
const restaurantIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Map center updater component
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

const CourierPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [courier, setCourier] = useState(null);
  const [stats, setStats] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({ lat: 41.6168, lng: 41.6367 }); // Batumi default
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [orderActionLoading, setOrderActionLoading] = useState(false);
  
  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Create API instance
  const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' }
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('courier_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('courier_token');
    if (token) {
      fetchCourierData();
    } else {
      setLoading(false);
    }
  }, []);

  // Watch location
  useEffect(() => {
    if (isAuthenticated && navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(newLocation);
          updateLocation(newLocation);
        },
        (error) => console.error('Location error:', error),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [isAuthenticated]);

  const fetchCourierData = async () => {
    try {
      const [courierRes, statsRes, availableRes, myOrdersRes] = await Promise.all([
        api.get('/api/courier/me'),
        api.get('/api/courier/stats'),
        api.get('/api/courier/available-orders'),
        api.get('/api/courier/my-orders')
      ]);
      
      setCourier(courierRes.data);
      setStats(statsRes.data);
      setAvailableOrders(availableRes.data);
      setMyOrders(myOrdersRes.data);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Failed to fetch courier data:', error);
      localStorage.removeItem('courier_token');
    } finally {
      setLoading(false);
    }
  };

  const updateLocation = async (location) => {
    try {
      await api.put('/api/courier/location', {
        latitude: location.lat,
        longitude: location.lng
      });
    } catch (error) {
      console.error('Failed to update location:', error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    try {
      const response = await axios.post(`${API_URL}/api/courier/login`, null, {
        params: { email: loginForm.email, password: loginForm.password }
      });
      
      localStorage.setItem('courier_token', response.data.access_token);
      setCourier(response.data.courier);
      setIsAuthenticated(true);
      fetchCourierData();
    } catch (error) {
      setLoginError(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('courier_token');
    setIsAuthenticated(false);
    setCourier(null);
  };

  const toggleStatus = async () => {
    try {
      const newStatus = courier.status === 'online' ? 'offline' : 'online';
      await api.put('/api/courier/status', null, { params: { status: newStatus } });
      setCourier({ ...courier, status: newStatus });
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const acceptOrder = async (orderId) => {
    setOrderActionLoading(true);
    try {
      await api.post(`/api/courier/orders/${orderId}/accept`);
      fetchCourierData();
      setShowOrderDetail(false);
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to accept order');
    } finally {
      setOrderActionLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    setOrderActionLoading(true);
    try {
      await api.post(`/api/courier/orders/${orderId}/${status}`);
      fetchCourierData();
      if (status === 'delivered') {
        setSelectedOrder(null);
        setShowOrderDetail(false);
      }
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to update order');
    } finally {
      setOrderActionLoading(false);
    }
  };

  const openOrderDetail = (order) => {
    setSelectedOrder(order);
    setShowOrderDetail(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-[#00A082]" />
      </div>
    );
  }

  // Login Page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#00A082] to-[#008c6f] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#00A082] rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Motana Courier</h1>
            <p className="text-gray-500 mt-2">Sign in to start delivering</p>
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
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none"
                placeholder="courier@motana.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white py-3 rounded-xl font-semibold transition-colors"
            >
              {loginLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Sign In'}
            </button>

            <p className="text-center text-gray-600 mt-4">
              Don't have an account?{' '}
              <Link to="/courier/register" className="text-[#00A082] font-semibold hover:underline">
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
              <div className="w-10 h-10 bg-[#00A082] rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{courier?.name}</h3>
                <p className="text-xs text-gray-500">{courier?.vehicle_type}</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Status Toggle */}
          <button
            onClick={toggleStatus}
            className={`mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-lg font-medium transition-colors ${
              courier?.status === 'online'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {courier?.status === 'online' ? (
              <><ToggleRight className="w-5 h-5" /> Online</>
            ) : (
              <><ToggleLeft className="w-5 h-5" /> Offline</>
            )}
          </button>
        </div>

        {/* Stats */}
        <div className="p-4 space-y-3">
          <div className="bg-green-50 rounded-xl p-3">
            <div className="text-sm text-green-600">Today's Earnings</div>
            <div className="text-2xl font-bold text-green-700">₾{stats?.today_earnings?.toFixed(2) || '0.00'}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-xs text-gray-500">Today</div>
              <div className="text-lg font-bold">{stats?.today_deliveries || 0}</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-xs text-gray-500">Total</div>
              <div className="text-lg font-bold">{stats?.total_deliveries || 0}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{stats?.rating || 5.0}</span>
            <span className="text-gray-500">rating</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          <button
            onClick={() => setActiveTab('available')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'available' ? 'bg-[#00A082] text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Package className="w-5 h-5" />
            Available Orders
            {availableOrders.length > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {availableOrders.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('my-orders')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'my-orders' ? 'bg-[#00A082] text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Truck className="w-5 h-5" />
            My Deliveries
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
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm p-4 flex items-center justify-between lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="font-bold text-lg">Motana Courier</h1>
          <div className={`w-3 h-3 rounded-full ${courier?.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
        </header>

        {/* Content Area */}
        <div className="flex-1 flex">
          {/* Map */}
          <div className="flex-1 relative">
            <MapContainer
              center={[currentLocation.lat, currentLocation.lng]}
              zoom={14}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapUpdater center={[currentLocation.lat, currentLocation.lng]} />
              
              {/* Courier Location (Green) */}
              <Marker position={[currentLocation.lat, currentLocation.lng]} icon={courierIcon}>
                <Popup>
                  <div className="text-center">
                    <strong className="text-green-600">Your Location</strong>
                    <p className="text-xs text-gray-500">{courier?.name}</p>
                  </div>
                </Popup>
              </Marker>

              {/* Restaurant/Pickup Location (Orange) - for selected order */}
              {selectedOrder?.restaurant && (
                <Marker 
                  position={[
                    selectedOrder.restaurant.latitude || 41.6168,
                    selectedOrder.restaurant.longitude || 41.6367
                  ]} 
                  icon={restaurantIcon}
                >
                  <Popup>
                    <div className="min-w-[150px]">
                      <h4 className="font-bold text-orange-600">📦 Pickup Location</h4>
                      <p className="font-medium">{selectedOrder.restaurant.name}</p>
                      <p className="text-xs text-gray-500">{selectedOrder.restaurant.address || 'Restaurant address'}</p>
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Delivery Destination (Red) */}
              {selectedOrder?.delivery_address && (
                <Marker 
                  position={[
                    selectedOrder.delivery_address.latitude || 41.62,
                    selectedOrder.delivery_address.longitude || 41.64
                  ]} 
                  icon={destinationIcon}
                >
                  <Popup>
                    <div className="min-w-[150px]">
                      <h4 className="font-bold text-red-600">🏠 Delivery Location</h4>
                      <p className="text-sm">{selectedOrder.delivery_address.full_address}</p>
                      {selectedOrder.delivery_address.phone && (
                        <p className="text-xs text-gray-500 mt-1">
                          📞 {selectedOrder.delivery_address.phone}
                        </p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* All available order locations (for preview) */}
              {activeTab === 'available' && availableOrders.map(order => (
                order.delivery_address?.latitude && order.delivery_address?.longitude && order.id !== selectedOrder?.id && (
                  <Marker 
                    key={order.id}
                    position={[order.delivery_address.latitude, order.delivery_address.longitude]} 
                    icon={destinationIcon}
                    eventHandlers={{
                      click: () => openOrderDetail(order)
                    }}
                  >
                    <Popup>
                      <div className="min-w-[150px]">
                        <h4 className="font-bold">Order #{order.id.slice(-6)}</h4>
                        <p className="text-xs">{order.delivery_address.full_address}</p>
                        <p className="font-bold text-green-600 mt-1">₾{order.total?.toFixed(2)}</p>
                      </div>
                    </Popup>
                  </Marker>
                )
              ))}
            </MapContainer>

            {/* Map Legend */}
            <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 z-[1000]">
              <p className="text-xs font-bold text-gray-600 mb-2">Map Legend</p>
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Your Location</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span>Pickup (Restaurant)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>Delivery Address</span>
                </div>
              </div>
            </div>
          </div>

          {/* Orders Panel */}
          <div className="w-96 bg-white shadow-xl overflow-y-auto hidden lg:block">
            <div className="p-4 border-b">
              <h2 className="font-bold text-lg">
                {activeTab === 'available' ? 'Available Orders' : 'My Deliveries'}
              </h2>
            </div>

            <div className="p-4 space-y-4">
              {activeTab === 'available' ? (
                availableOrders.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No available orders</p>
                  </div>
                ) : (
                  availableOrders.map(order => (
                    <div 
                      key={order.id} 
                      className={`bg-gray-50 rounded-xl p-4 cursor-pointer border-2 transition-colors ${
                        selectedOrder?.id === order.id ? 'border-[#00A082]' : 'border-transparent hover:border-gray-200'
                      }`}
                      onClick={() => openOrderDetail(order)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold">#{order.id.slice(-6)}</span>
                        <span className="text-[#00A082] font-bold">₾{order.total?.toFixed(2)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        <span className="inline-block w-5">📦</span> {order.restaurant?.name || 'Restaurant'}
                      </p>
                      <p className="text-sm text-gray-600 mb-3">
                        <span className="inline-block w-5">🏠</span> {order.delivery_address?.full_address}
                      </p>
                      <button
                        onClick={(e) => { e.stopPropagation(); acceptOrder(order.id); }}
                        disabled={orderActionLoading}
                        className="w-full bg-[#00A082] text-white py-2 rounded-lg font-medium hover:bg-[#008c6f] transition-colors disabled:opacity-50"
                      >
                        {orderActionLoading ? 'Processing...' : 'Accept Order'}
                      </button>
                    </div>
                  ))
                )
              ) : (
                myOrders.filter(o => o.status !== 'delivered').length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Truck className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No active deliveries</p>
                  </div>
                ) : (
                  myOrders.filter(o => o.status !== 'delivered').map(order => (
                    <div 
                      key={order.id} 
                      className={`bg-gray-50 rounded-xl p-4 cursor-pointer border-2 transition-colors ${
                        selectedOrder?.id === order.id ? 'border-[#00A082]' : 'border-transparent'
                      }`}
                      onClick={() => openOrderDetail(order)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold">#{order.id.slice(-6)}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          order.status === 'on_the_way' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'arriving' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {order.status?.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        {order.delivery_address?.full_address}
                      </p>
                      
                      {/* Customer Contact */}
                      <div className="flex items-center gap-2 mb-3">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{order.customer?.phone || 'No phone'}</span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        {order.status === 'on_the_way' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'arriving'); }}
                            className="flex-1 bg-yellow-500 text-white py-2 rounded-lg font-medium hover:bg-yellow-600"
                          >
                            Arriving Soon
                          </button>
                        )}
                        {(order.status === 'on_the_way' || order.status === 'arriving') && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'delivered'); }}
                            className="flex-1 bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600"
                          >
                            Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </div>
        </div>

        {/* Order Detail Modal */}
        {showOrderDetail && selectedOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="p-4 border-b flex items-center justify-between bg-gradient-to-r from-[#00A082] to-[#008c6f] text-white rounded-t-2xl">
                <div>
                  <h3 className="font-bold text-lg">Order #{selectedOrder.id.slice(-6)}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    selectedOrder.status === 'on_the_way' ? 'bg-blue-500' :
                    selectedOrder.status === 'arriving' ? 'bg-yellow-500' :
                    selectedOrder.status === 'delivered' ? 'bg-green-500' :
                    'bg-white/20'
                  }`}>
                    {selectedOrder.status?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <button onClick={() => setShowOrderDetail(false)} className="p-1 hover:bg-white/20 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-4 space-y-4">
                {/* Pickup Location */}
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                      <Package className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-orange-700">Pickup Location</span>
                  </div>
                  <p className="font-medium">{selectedOrder.restaurant?.name || 'Restaurant'}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.restaurant?.address || 'Restaurant address'}</p>
                </div>

                {/* Delivery Location */}
                <div className="bg-red-50 p-4 rounded-xl border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-red-700">Delivery Location</span>
                  </div>
                  <p className="font-medium">{selectedOrder.delivery_address?.full_address}</p>
                  {selectedOrder.delivery_address?.apartment && (
                    <p className="text-sm text-gray-600">Apt: {selectedOrder.delivery_address.apartment}</p>
                  )}
                  {selectedOrder.delivery_address?.instructions && (
                    <p className="text-sm text-gray-500 italic mt-1">"{selectedOrder.delivery_address.instructions}"</p>
                  )}
                </div>

                {/* Customer Contact */}
                <div className="bg-gray-50 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-5 h-5 text-gray-500" />
                    <span className="font-bold text-gray-700">Customer</span>
                  </div>
                  <p className="font-medium">{selectedOrder.customer?.name || 'Customer'}</p>
                  {selectedOrder.customer?.phone && (
                    <a href={`tel:${selectedOrder.customer.phone}`} className="flex items-center gap-2 text-[#00A082] mt-1">
                      <Phone className="w-4 h-4" />
                      {selectedOrder.customer.phone}
                    </a>
                  )}
                </div>

                {/* Order Items */}
                <div className="bg-gray-50 p-4 rounded-xl">
                  <h4 className="font-bold text-gray-700 mb-2">Order Items</h4>
                  <div className="space-y-2">
                    {selectedOrder.items?.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.name?.en || item.name}</span>
                        <span className="text-gray-600">₾{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t mt-3 pt-3 flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-[#00A082]">₾{selectedOrder.total?.toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                  <span className="text-gray-600">Payment</span>
                  <span className="font-medium">
                    {selectedOrder.payment_method === 'cash' ? '💵 Cash on Delivery' : '💳 Card'}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  {/* For available orders - Accept */}
                  {!selectedOrder.courier_id && (
                    <button
                      onClick={() => acceptOrder(selectedOrder.id)}
                      disabled={orderActionLoading}
                      className="w-full bg-[#00A082] text-white py-3 rounded-xl font-bold hover:bg-[#008c6f] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {orderActionLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5" />
                          Accept & Start Delivery
                        </>
                      )}
                    </button>
                  )}

                  {/* For my orders - Update status */}
                  {selectedOrder.courier_id && selectedOrder.status === 'on_the_way' && (
                    <>
                      <button
                        onClick={() => updateOrderStatus(selectedOrder.id, 'arriving')}
                        disabled={orderActionLoading}
                        className="w-full bg-yellow-500 text-white py-3 rounded-xl font-bold hover:bg-yellow-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {orderActionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : '🚗 Arriving Soon'}
                      </button>
                      <button
                        onClick={() => updateOrderStatus(selectedOrder.id, 'delivered')}
                        disabled={orderActionLoading}
                        className="w-full bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {orderActionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : '✅ Mark as Delivered'}
                      </button>
                    </>
                  )}

                  {selectedOrder.courier_id && selectedOrder.status === 'arriving' && (
                    <button
                      onClick={() => updateOrderStatus(selectedOrder.id, 'delivered')}
                      disabled={orderActionLoading}
                      className="w-full bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {orderActionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : '✅ Mark as Delivered'}
                    </button>
                  )}

                  <button
                    onClick={() => setShowOrderDetail(false)}
                    className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourierPage;
