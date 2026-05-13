import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cartItems, updateCart, removeFromCart } = useCart();
  const navigate = useNavigate();

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      <h1 className="font-display text-2xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🛒</p>
          <p className="text-gray-600 font-medium text-lg">Your cart is empty</p>
          <p className="text-gray-400 text-sm mt-1 mb-6">Add some items to get started</p>
          <Link to="/products" className="btn-primary">Continue Shopping</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <div key={item.product_id} className="card p-4 flex items-center gap-4">
                <img src={item.image_url} alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg bg-gray-100 flex-shrink-0"
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=80'; }} />
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product_id}`} className="font-semibold text-gray-900 text-sm hover:text-indigo-600 line-clamp-2">{item.name}</Link>
                  <p className="text-xs text-gray-400 mt-0.5">SKU: {item.sku}</p>
                  <p className="text-indigo-600 font-bold mt-1">${item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button onClick={() => updateCart(item.product_id, item.quantity - 1)}
                    className="px-2.5 py-1.5 hover:bg-gray-100 text-gray-600 text-sm">−</button>
                  <span className="px-3 py-1.5 text-sm font-medium border-x border-gray-300">{item.quantity}</span>
                  <button onClick={() => updateCart(item.product_id, item.quantity + 1)}
                    className="px-2.5 py-1.5 hover:bg-gray-100 text-gray-600 text-sm">+</button>
                </div>
                <div className="text-right w-24">
                  <p className="font-bold text-gray-900 text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                  <button onClick={() => removeFromCart(item.product_id)}
                    className="text-xs text-red-500 hover:text-red-700 mt-1">Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div>
            <div className="card p-6 sticky top-20">
              <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? <span className="text-green-600">Free</span> : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Estimated Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
              {subtotal < 100 && (
                <p className="text-xs text-amber-600 bg-amber-50 rounded-lg p-2 mt-3">
                  Add ${(100 - subtotal).toFixed(2)} more for free shipping!
                </p>
              )}
              <button onClick={() => navigate('/checkout')} className="btn-primary w-full mt-4">
                Proceed to Checkout
              </button>
              <Link to="/products" className="btn-secondary w-full mt-2 text-center block text-sm">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
