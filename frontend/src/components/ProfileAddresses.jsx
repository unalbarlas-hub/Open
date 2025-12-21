import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Edit2, Trash2, Star, Home, Briefcase, MapPinned, Loader2, X, Check } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const ProfileAddresses = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { api, isAuthenticated } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [formData, setFormData] = useState({
    label: 'home',
    full_address: '',
    city: 'Batumi',
    district: '',
    building: '',
    floor: '',
    apartment: '',
    instructions: '',
    latitude: null,
    longitude: null,
  });

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchAddresses();
    }
  }, [isOpen, isAuthenticated]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/addresses');
      setAddresses(response.data);
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      label: 'home',
      full_address: '',
      city: 'Batumi',
      district: '',
      building: '',
      floor: '',
      apartment: '',
      instructions: '',
      latitude: null,
      longitude: null,
    });
    setEditingId(null);
    setShowAddForm(false);
  };

  const detectCurrentLocation = async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Use Nominatim (OpenStreetMap) for reverse geocoding - free and no API key needed
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          const data = await response.json();
          
          const address = data.address || {};
          const fullAddress = data.display_name || '';
          
          setFormData(prev => ({
            ...prev,
            full_address: address.road 
              ? `${address.road}${address.house_number ? ' ' + address.house_number : ''}`
              : fullAddress.split(',')[0],
            city: address.city || address.town || address.village || 'Batumi',
            district: address.suburb || address.neighbourhood || address.district || '',
            latitude,
            longitude,
          }));
        } catch (error) {
          console.error('Reverse geocoding failed:', error);
          setFormData(prev => ({
            ...prev,
            latitude,
            longitude,
            full_address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          }));
        } finally {
          setDetectingLocation(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setDetectingLocation(false);
        alert(error.code === 1 
          ? 'Please allow location access to detect your address' 
          : 'Could not detect your location. Please enter manually.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.full_address.trim()) return;

    try {
      setSaving(true);
      if (editingId) {
        await api.put(`/api/addresses/${editingId}`, formData);
      } else {
        await api.post('/api/addresses', formData);
      }
      await fetchAddresses();
      resetForm();
    } catch (error) {
      console.error('Failed to save address:', error);
      alert(error.response?.data?.detail || 'Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (address) => {
    setFormData({
      label: address.label || 'home',
      full_address: address.full_address || '',
      city: address.city || 'Batumi',
      district: address.district || '',
      building: address.building || '',
      floor: address.floor || '',
      apartment: address.apartment || '',
      instructions: address.instructions || '',
      latitude: address.latitude || null,
      longitude: address.longitude || null,
    });
    setEditingId(address.id);
    setShowAddForm(true);
  };

  const handleDelete = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;

    try {
      await api.delete(`/api/addresses/${addressId}`);
      await fetchAddresses();
    } catch (error) {
      console.error('Failed to delete address:', error);
      alert(error.response?.data?.detail || 'Failed to delete address');
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await api.put(`/api/addresses/${addressId}/default`);
      await fetchAddresses();
    } catch (error) {
      console.error('Failed to set default:', error);
    }
  };

  const getLabelIcon = (label) => {
    switch (label) {
      case 'home': return <Home className="w-5 h-5" />;
      case 'work': return <Briefcase className="w-5 h-5" />;
      default: return <MapPinned className="w-5 h-5" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-[#00A082]" />
            {t('myAddresses')}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-[#00A082]" />
            </div>
          ) : (
            <>
              {/* Address List */}
              <div className="space-y-3 mb-4">
                {addresses.map((address) => (
                  <div
                    key={address.id}
                    className={`p-4 rounded-xl border transition-all ${
                      address.is_default 
                        ? 'border-[#00A082] bg-green-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${address.is_default ? 'bg-[#00A082] text-white' : 'bg-gray-100 text-gray-600'}`}>
                          {getLabelIcon(address.label)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold capitalize">{address.label}</span>
                            {address.is_default && (
                              <span className="text-xs bg-[#00A082] text-white px-2 py-0.5 rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mt-1">{address.full_address}</p>
                          {address.district && (
                            <p className="text-gray-500 text-sm">{address.district}, {address.city}</p>
                          )}
                          {(address.building || address.floor || address.apartment) && (
                            <p className="text-gray-400 text-xs mt-1">
                              {[
                                address.building && `Bldg: ${address.building}`,
                                address.floor && `Floor: ${address.floor}`,
                                address.apartment && `Apt: ${address.apartment}`
                              ].filter(Boolean).join(' • ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {!address.is_default && (
                          <button
                            onClick={() => handleSetDefault(address.id)}
                            className="p-2 text-gray-400 hover:text-[#00A082] hover:bg-green-50 rounded-lg transition-colors"
                            title="Set as default"
                          >
                            <Star className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(address)}
                          className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(address.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {addresses.length === 0 && !showAddForm && (
                  <div className="text-center py-8">
                    <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No addresses saved yet</p>
                  </div>
                )}
              </div>

              {/* Add/Edit Form */}
              {showAddForm ? (
                <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-4 space-y-4">
                  <h3 className="font-semibold text-gray-900">
                    {editingId ? 'Edit Address' : 'Add New Address'}
                  </h3>

                  {/* Detect Location Button */}
                  <Button
                    type="button"
                    onClick={detectCurrentLocation}
                    disabled={detectingLocation}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    {detectingLocation ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Detecting location...
                      </>
                    ) : (
                      <>
                        <MapPin className="w-4 h-4 mr-2" />
                        Use Current Location
                      </>
                    )}
                  </Button>

                  <div className="text-center text-gray-400 text-sm">or enter manually</div>

                  {/* Label selector */}
                  <div className="flex gap-2">
                    {['home', 'work', 'other'].map((label) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setFormData({ ...formData, label })}
                        className={`flex-1 py-2 px-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                          formData.label === label
                            ? 'bg-[#00A082] text-white'
                            : 'bg-white border border-gray-200 text-gray-700 hover:border-[#00A082]'
                        }`}
                      >
                        {getLabelIcon(label)}
                        <span className="capitalize">{label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Address fields */}
                  <input
                    type="text"
                    placeholder="Full Address *"
                    value={formData.full_address}
                    onChange={(e) => setFormData({ ...formData, full_address: e.target.value })}
                    required
                    className="w-full p-3 rounded-xl border border-gray-200 focus:border-[#00A082] focus:ring-2 focus:ring-[#00A082]/20 outline-none"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="City"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="p-3 rounded-xl border border-gray-200 focus:border-[#00A082] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="District"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="p-3 rounded-xl border border-gray-200 focus:border-[#00A082] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Building"
                      value={formData.building}
                      onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                      className="p-3 rounded-xl border border-gray-200 focus:border-[#00A082] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Floor"
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                      className="p-3 rounded-xl border border-gray-200 focus:border-[#00A082] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Apartment"
                      value={formData.apartment}
                      onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
                      className="p-3 rounded-xl border border-gray-200 focus:border-[#00A082] outline-none"
                    />
                  </div>

                  <textarea
                    placeholder="Delivery instructions (optional)"
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                    rows={2}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:border-[#00A082] outline-none resize-none"
                  />

                  {/* Coordinates display */}
                  {formData.latitude && formData.longitude && (
                    <div className="text-xs text-gray-400 flex items-center gap-1">
                      <MapPinned className="w-3 h-3" />
                      GPS: {formData.latitude.toFixed(6)}, {formData.longitude.toFixed(6)}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-3">
                    <Button
                      type="button"
                      onClick={resetForm}
                      variant="outline"
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={saving || !formData.full_address.trim()}
                      className="flex-1 bg-[#00A082] hover:bg-[#008c6f] text-white"
                    >
                      {saving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          {editingId ? 'Update' : 'Save'}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              ) : (
                <Button
                  onClick={() => setShowAddForm(true)}
                  className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  {t('addAddress')}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileAddresses;
