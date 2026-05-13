import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/orders/${id}`)
      .then(res => setOrder(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12"><div className="card h-64 animate-pulse" /></div>;
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>;

  const addr = order.shipping_address || {};

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/orders" className="text-sm text-indigo-600 hover:underline">← Back to Orders</Link>
          <h1 className="font-display text-2xl font-bold text-gray-900 mt-1">Order #{order.id}</h1>
        </div>
        <span className={`badge text-sm py-1 px-3 ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
          {order.status}
        </span>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Items */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Items Ordered</h2>
            <div className="space-y-4">
              {order.items?.map(item => (
                <div key={item.id} className="flex items-center gap-4">
                  <img src={item.image_url} alt={item.product_name}
                    className="w-16 h-16 object-cover rounded-lg bg-gray-100 flex-shrink-0"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=64'; }} />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm">{item.product_name}</p>
                    <p className="text-gray-400 text-xs">SKU: {item.sku}</p>
                    <p className="text-gray-500 text-sm">×{item.quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Shipping Address</h2>
            <p className="text-sm text-gray-600">{addr.street}</p>
            <p className="text-sm text-gray-600">{addr.city}, {addr.state} {addr.zip}</p>
            {order.tracking_number && (
              <p className="text-sm text-indigo-600 mt-2 font-medium">Tracking: {order.tracking_number}</p>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="card p-5 h-fit">
          <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${order.subtotal?.toFixed(2)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${order.discount?.toFixed(2)}</span></div>}
            <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{order.shipping === 0 ? 'Free' : `$${order.shipping?.toFixed(2)}`}</span></div>
            <div className="flex justify-between text-gray-600"><span>Tax</span><span>${order.tax?.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2">
              <span>Total</span><span>${order.total?.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Payment</span>
              <span className="capitalize">{order.payment_method}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Status</span>
              <span className="capitalize text-green-600">{order.payment_status}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Placed</span>
              <span>{new Date(order.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          <button
            onClick={() => window.open(`/api/orders/${id}/invoice`, '_blank')}
            className="btn-secondary w-full mt-4 text-sm">
            📄 Download Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
