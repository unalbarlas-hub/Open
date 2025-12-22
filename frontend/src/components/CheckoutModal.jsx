import React, { useState, useEffect } from 'react';
import { X, MapPin, CreditCard, Banknote, Plus, Loader2, CheckCircle, Clock } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;

// Stripe card element options
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#32325d',
      fontFamily: '"Inter", sans-serif',
      fontSmoothing: 'antialiased',
      fontSize: '16px',
      '::placeholder': {
        color: '#aab7c4'
      }
    },
    invalid: {
      color: '#fa755a',
      iconColor: '#fa755a'
    }
  }
};

// Stripe Payment Form Component
const StripePaymentForm = ({ onSuccess, onError, amount, disabled }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { api } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [cardError, setCardError] = useState('');

  const handleSubmit = async () => {
    if (!stripe || !elements) {
      return { success: false, error: 'Stripe not loaded' };
    }

    setProcessing(true);
    setCardError('');

    try {
      // Create payment intent on backend
      const { data } = await api.post('/api/payments/create-intent', {
        amount: amount,
        currency: 'GEL'
      });

      // Confirm card payment
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        data.client_secret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
          }
        }
      );

      if (error) {
        setCardError(error.message);
        onError(error.message);
        return { success: false, error: error.message };
      }

      if (paymentIntent.status === 'succeeded') {
        onSuccess(paymentIntent.id);
        return { success: true, paymentIntentId: paymentIntent.id };
      }

      return { success: false, error: 'Payment failed' };
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Payment failed';
      setCardError(errorMessage);
      onError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="p-4 border border-gray-200 rounded-xl bg-white">
        <CardElement options={CARD_ELEMENT_OPTIONS} />
      </div>
      {cardError && (
        <p className="text-red-500 text-sm">{cardError}</p>
      )}
      <Button
        type="button"
        onClick={handleSubmit}
        disabled={!stripe || processing || disabled}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
      >
        {processing ? (
          <Loader2 className="w-5 h-5 animate-spin mx-auto" />
        ) : (
          `Pay ₾${amount?.toFixed(2)}`
        )}
      </Button>
    </div>
  );
};

const CheckoutModal = ({ isOpen, onClose, onSuccess }) => {
  const { t } = useLanguage();
  const { api } = useAuth();
  const { cart, clearCart } = useCart();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(true);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [stripePromise, setStripePromise] = useState(null);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [newAddress, setNewAddress] = useState({
    label: 'home',
    full_address: '',
    city: 'Batumi',
    district: '',
    building: '',
    floor: '',
    apartment: '',
    instructions: '',
  });

  useEffect(() => {
    if (isOpen) {
      fetchAddresses();
      fetchStripeConfig();
    }
  }, [isOpen]);

  const fetchStripeConfig = async () => {
    try {
      const response = await api.get('/api/payments/config');
      if (response.data.public_key && response.data.is_configured) {
        setStripePromise(loadStripe(response.data.public_key));
        setStripeConfigured(true);
      }
    } catch (error) {
      console.log('Stripe not configured');
    }
  };

  const fetchAddresses = async () => {
    try {
      setAddressLoading(true);
      const response = await api.get('/api/addresses');
      setAddresses(response.data);
      // Auto-select default address
      const defaultAddr = response.data.find(a => a.is_default);
      if (defaultAddr) {
        setSelectedAddress(defaultAddr.id);
      } else if (response.data.length > 0) {
        setSelectedAddress(response.data[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
    } finally {
      setAddressLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await api.post('/api/addresses', newAddress);
      setAddresses([...addresses, response.data]);
      setSelectedAddress(response.data.id);
      setShowAddAddress(false);
      setNewAddress({
        label: 'home',
        full_address: '',
        city: 'Batumi',
        district: '',
        building: '',
        floor: '',
        apartment: '',
        instructions: '',
      });
    } catch (error) {
      console.error('Failed to add address:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async (stripePaymentIntentId = null) => {
    if (!selectedAddress) return;
    
    try {
      setLoading(true);
      setPaymentError('');
      
      const orderData = {
        address_id: selectedAddress,
        payment_method: paymentMethod,
        special_instructions: null,
        stripe_payment_intent_id: stripePaymentIntentId,
      };
      
      const response = await api.post('/api/orders', orderData);
      setOrderPlaced(true);
      setPlacedOrderId(response.data.id);
      
      // Clear cart after successful order
      clearCart();
      
    } catch (error) {
      console.error('Failed to place order:', error);
      setPaymentError(error.response?.data?.detail || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handleStripeSuccess = (paymentIntentId) => {
    handlePlaceOrder(paymentIntentId);
  };

  const handleStripeError = (error) => {
    setPaymentError(error);
  };

  // Fetch order status for tracking
  const [placedOrderId, setPlacedOrderId] = useState(null);
  const [orderStatus, setOrderStatus] = useState(null);
  
  useEffect(() => {
    let interval;
    if (orderPlaced && placedOrderId) {
      const fetchOrderStatus = async () => {
        try {
          const response = await api.get(`/api/orders/${placedOrderId}`);
          setOrderStatus(response.data);
        } catch (error) {
          console.error('Failed to fetch order status:', error);
        }
      };
      
      fetchOrderStatus();
      interval = setInterval(fetchOrderStatus, 5000); // Poll every 5 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [orderPlaced, placedOrderId]);

  const getStatusStep = (status) => {
    const steps = ['pending', 'confirmed', 'preparing', 'ready_for_pickup', 'on_the_way', 'delivered'];
    return steps.indexOf(status);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={orderPlaced ? undefined : onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        {orderPlaced ? (
          <div className="p-6">
            {/* Order Success & Tracking */}
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('orderSuccess')}</h2>
              <p className="text-gray-500">Order #{placedOrderId?.slice(-6)}</p>
            </div>

            {/* Order Tracking */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#00A082]" />
                Order Status
              </h3>
              
              <div className="space-y-3">
                {[
                  { key: 'pending', label: 'Order Received', icon: '📝' },
                  { key: 'confirmed', label: 'Restaurant Confirmed', icon: '✅' },
                  { key: 'preparing', label: 'Preparing Your Food', icon: '👨‍🍳' },
                  { key: 'ready_for_pickup', label: 'Ready for Pickup', icon: '📦' },
                  { key: 'on_the_way', label: 'On The Way', icon: '🚗' },
                  { key: 'delivered', label: 'Delivered', icon: '🎉' },
                ].map((step, index) => {
                  const currentStep = getStatusStep(orderStatus?.status || 'pending');
                  const stepIndex = getStatusStep(step.key);
                  const isActive = stepIndex <= currentStep;
                  const isCurrent = stepIndex === currentStep;
                  
                  return (
                    <div key={step.key} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                        isActive 
                          ? isCurrent 
                            ? 'bg-[#00A082] text-white animate-pulse' 
                            : 'bg-green-100 text-green-600'
                          : 'bg-gray-200 text-gray-400'
                      }`}>
                        {step.icon}
                      </div>
                      <span className={`flex-1 ${
                        isActive ? 'text-gray-900 font-medium' : 'text-gray-400'
                      }`}>
                        {step.label}
                      </span>
                      {isCurrent && (
                        <Loader2 className="w-4 h-4 animate-spin text-[#00A082]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Details */}
            {orderStatus && (
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <h3 className="font-bold text-gray-900 mb-3">Order Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Restaurant</span>
                    <span className="font-medium">{orderStatus.restaurant?.name || 'Restaurant'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment</span>
                    <span className="font-medium">{orderStatus.payment_method === 'cash' ? '💵 Cash' : '💳 Card'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total</span>
                    <span className="font-bold text-[#00A082]">₾{orderStatus.total?.toFixed(2)}</span>
                  </div>
                  {orderStatus.courier && (
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-gray-500">Courier</span>
                      <span className="font-medium">{orderStatus.courier.name}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Close Button */}
            <button
              onClick={() => {
                onSuccess?.();
                onClose();
                setOrderPlaced(false);
                setPlacedOrderId(null);
                setOrderStatus(null);
              }}
              className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white py-3 rounded-xl font-semibold transition-colors"
            >
              {orderStatus?.status === 'delivered' ? 'Done' : 'Close & Continue Shopping'}
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-bold text-gray-900">{t('checkout')}</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-6">
              {paymentError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                  {paymentError}
                </div>
              )}

              {/* Address Section */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#00A082]" />
                  {t('selectAddress')}
                </h3>
                
                {addressLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-6 h-6 animate-spin text-[#00A082]" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {addresses.map((address) => (
                      <button
                        key={address.id}
                        onClick={() => setSelectedAddress(address.id)}
                        className={`w-full p-3 rounded-xl border text-left transition-all ${
                          selectedAddress === address.id
                            ? 'border-[#00A082] bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium capitalize">{address.label}</span>
                          {address.is_default && (
                            <span className="text-xs bg-[#00A082] text-white px-2 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{address.full_address}</p>
                        {address.district && (
                          <p className="text-sm text-gray-500">{address.district}, {address.city}</p>
                        )}
                      </button>
                    ))}
                    
                    {!showAddAddress && (
                      <button
                        onClick={() => setShowAddAddress(true)}
                        className="w-full p-3 rounded-xl border border-dashed border-gray-300 text-gray-600 hover:border-[#00A082] hover:text-[#00A082] transition-colors flex items-center justify-center gap-2"
                      >
                        <Plus className="w-5 h-5" />
                        {t('addAddress')}
                      </button>
                    )}
                  </div>
                )}

                {/* Add Address Form */}
                {showAddAddress && (
                  <form onSubmit={handleAddAddress} className="mt-4 p-4 bg-gray-50 rounded-xl space-y-3">
                    <select
                      value={newAddress.label}
                      onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                      className="w-full p-2 rounded-lg border border-gray-200"
                    >
                      <option value="home">Home</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Full Address *"
                      value={newAddress.full_address}
                      onChange={(e) => setNewAddress({...newAddress, full_address: e.target.value})}
                      required
                      className="w-full p-2 rounded-lg border border-gray-200"
                    />
                    <input
                      type="text"
                      placeholder="District"
                      value={newAddress.district}
                      onChange={(e) => setNewAddress({...newAddress, district: e.target.value})}
                      className="w-full p-2 rounded-lg border border-gray-200"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Building"
                        value={newAddress.building}
                        onChange={(e) => setNewAddress({...newAddress, building: e.target.value})}
                        className="p-2 rounded-lg border border-gray-200"
                      />
                      <input
                        type="text"
                        placeholder="Floor"
                        value={newAddress.floor}
                        onChange={(e) => setNewAddress({...newAddress, floor: e.target.value})}
                        className="p-2 rounded-lg border border-gray-200"
                      />
                      <input
                        type="text"
                        placeholder="Apt"
                        value={newAddress.apartment}
                        onChange={(e) => setNewAddress({...newAddress, apartment: e.target.value})}
                        className="p-2 rounded-lg border border-gray-200"
                      />
                    </div>
                    <textarea
                      placeholder="Delivery instructions (optional)"
                      value={newAddress.instructions}
                      onChange={(e) => setNewAddress({...newAddress, instructions: e.target.value})}
                      className="w-full p-2 rounded-lg border border-gray-200"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-[#00A082] hover:bg-[#008c6f] text-white"
                      >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>

              {/* Payment Method */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#00A082]" />
                  {t('paymentMethod')}
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      paymentMethod === 'cash'
                        ? 'border-[#00A082] bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Banknote className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="font-medium">{t('cashOnDelivery')}</p>
                      <p className="text-sm text-gray-500">Pay when you receive</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('stripe')}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      paymentMethod === 'stripe'
                        ? 'border-[#00A082] bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="font-medium">{t('creditCard')}</p>
                      <p className="text-sm text-gray-500">Secure payment with Stripe</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Stripe Card Input */}
              {paymentMethod === 'stripe' && stripeConfigured && stripePromise && (
                <div className="mt-4">
                  <Elements stripe={stripePromise}>
                    <StripePaymentForm
                      amount={cart?.total}
                      onSuccess={handleStripeSuccess}
                      onError={handleStripeError}
                      disabled={!selectedAddress}
                    />
                  </Elements>
                </div>
              )}

              {paymentMethod === 'stripe' && !stripeConfigured && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-700 text-sm">
                  Stripe is not configured. Please use cash on delivery.
                </div>
              )}

              {/* Order Summary */}
              {cart && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('subtotal')}</span>
                      <span>₾{cart.subtotal?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('deliveryFee')}</span>
                      <span>{cart.delivery_fee === 0 ? 'Free' : `₾${cart.delivery_fee?.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t">
                      <span>{t('total')}</span>
                      <span className="text-[#00A082]">₾{cart.total?.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer - Only show for cash payment */}
            {paymentMethod === 'cash' && (
              <div className="p-4 border-t">
                <Button
                  onClick={() => handlePlaceOrder()}
                  disabled={loading || !selectedAddress}
                  className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white py-3 rounded-xl font-semibold"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    <>
                      {t('placeOrder')} • ₾{cart?.total?.toFixed(2)}
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CheckoutModal;
