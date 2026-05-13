import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const { cartItems, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [coupon, setCoupon] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount = couponData?.discount || 0;
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = (subtotal - discount) * 0.08;
  const total = subtotal - discount + shipping + tax;

  useEffect(() => {
    axios.get('/api/users/addresses').then(res => {
      setAddresses(res.data);
      const def = res.data.find(a => a.is_default) || res.data[0];
      if (def) setSelectedAddress(def);
    }).catch(() => {});
  }, []);

  const applyCoupon = async () => {
    setCouponError('');
    try {
      const res = await axios.post('/api/coupons/validate', { code: coupon, subtotal });
      setCouponData(res.data);
    } catch (err) {
      setCouponError(err.response?.data?.error || 'Invalid coupon');
      setCouponData(null);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) return alert('Please select a shipping address');
    if (cartItems.length === 0) return;
    setLoading(true);
    try {
      const res = await axios.post('/api/orders', {
        items: cartItems.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
        shipping_address: selectedAddress,
        payment_method: paymentMethod,
        coupon_code: couponData?.code || null
      });
      clearCart();
      setSuccess(true);
      setTimeout(() => navigate(`/orders/${res.data.order_id}`), 2000);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="min-h-96 flex items-center justify-center py-20 page-enter">
      <div className="text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="font-display text-2xl font-bold text-gray-900 mb-2">Order Placed!</h2>
        <p className="text-gray-500">Redirecting to your order...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      <h1 className="font-display text-2xl font-bold text-gray-900 mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Shipping Address</h2>
            {addresses.length > 0 ? (
              <div className="space-y-3">
                {addresses.map(addr => (
                  <label key={addr.id} className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${selectedAddress?.id === addr.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="address" checked={selectedAddress?.id === addr.id}
                      onChange={() => setSelectedAddress(addr)} className="mt-1" />
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">{addr.label}</p>
                      <p className="text-gray-600">{addr.street}, {addr.city}, {addr.state} {addr.zip}</p>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No saved addresses. Please add one in your profile.</p>
            )}
          </div>

          {/* Payment */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Payment Method</h2>
            <div className="flex gap-3 mb-4">
              {['card', 'paypal'].map(m => (
                <button key={m} onClick={() => setPaymentMethod(m)}
                  className={`px-4 py-2 border rounded-lg text-sm font-medium capitalize transition-colors ${paymentMethod === m ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                  {m === 'card' ? '💳 Credit Card' : '🅿️ PayPal'}
                </button>
              ))}
            </div>
            {paymentMethod === 'card' && (
              <div className="space-y-3">
                <input type="text" placeholder="Card number" value={card.number}
                  onChange={e => setCard(c => ({ ...c, number: e.target.value }))}
                  maxLength={19} className="input" />
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="MM/YY" value={card.expiry}
                    onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))} className="input" />
                  <input type="text" placeholder="CVV" value={card.cvv}
                    onChange={e => setCard(c => ({ ...c, cvv: e.target.value }))} className="input" />
                </div>
                <p className="text-xs text-gray-400">🔒 This is a simulated checkout. No real charges are made.</p>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="card p-6 sticky top-20">
            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {cartItems.map(i => (
                <div key={i.product_id} className="flex items-center gap-3 text-sm">
                  <img src={i.image_url} alt={i.name} className="w-10 h-10 rounded object-cover bg-gray-100 flex-shrink-0"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=40'; }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{i.name}</p>
                    <p className="text-gray-400">×{i.quantity}</p>
                  </div>
                  <p className="font-medium">${(i.price * i.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="border-t border-gray-200 pt-4 mb-4">
              <div className="flex gap-2">
                <input type="text" placeholder="Coupon code" value={coupon}
                  onChange={e => setCoupon(e.target.value.toUpperCase())} className="input text-sm" />
                <button onClick={applyCoupon} className="btn-secondary text-sm py-2 px-3 whitespace-nowrap">Apply</button>
              </div>
              {couponError && <p className="text-xs text-red-600 mt-1">{couponError}</p>}
              {couponData && <p className="text-xs text-green-600 mt-1">✓ {couponData.code} applied - ${couponData.discount.toFixed(2)} off</p>}
            </div>

            <div className="space-y-2 text-sm border-t border-gray-200 pt-4">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
              <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-gray-600"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2">
                <span>Total</span><span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button onClick={handlePlaceOrder} disabled={loading || cartItems.length === 0}
              className="btn-primary w-full mt-4 flex items-center justify-center gap-2">
              {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {loading ? 'Placing Order...' : `Place Order – $${total.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
