import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [review, setReview] = useState({ rating: 5, title: '', comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    axios.get(`/api/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) return;
    setAdding(true);
    try { await addToCart(product.id, qty); } finally { setAdding(false); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    setReviewMsg('');
    try {
      await axios.post('/api/reviews', { product_id: product.id, ...review });
      setReviewMsg('Review submitted! It will appear after moderation.');
      setReview({ rating: 5, title: '', comment: '' });
    } catch (err) {
      setReviewMsg(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-12 animate-pulse">
        <div className="bg-gray-200 rounded-2xl aspect-square" />
        <div className="space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="h-8 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
      </div>
    </div>
  );

  if (!product) return <div className="text-center py-20 text-gray-500">Product not found</div>;

  const stars = Array.from({ length: 5 }, (_, i) => i < Math.round(product.rating || 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-indigo-600">Home</Link> /
        <Link to="/products" className="hover:text-indigo-600 mx-1">Products</Link> /
        <span className="text-gray-900 mx-1">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-12 mb-16">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden bg-gray-100 aspect-square">
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'; }} />
        </div>

        {/* Info */}
        <div>
          <span className="badge bg-indigo-50 text-indigo-700 mb-2">{product.category_name}</span>
          <h1 className="font-display text-3xl font-bold text-gray-900 mt-2 mb-3">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex">
              {stars.map((filled, i) => (
                <svg key={i} className={`w-5 h-5 ${filled ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-gray-600">{product.rating?.toFixed(1)} ({product.review_count} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">${product.price?.toFixed(2)}</span>
            {product.original_price && (
              <span className="text-gray-400 line-through text-lg">${product.original_price?.toFixed(2)}</span>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

          <div className="text-sm text-gray-500 mb-6">
            <span className="font-medium">SKU:</span> {product.sku} &nbsp;|&nbsp;
            <span className={`font-medium ${product.stock > 10 ? 'text-green-600' : product.stock > 0 ? 'text-amber-600' : 'text-red-600'}`}>
              {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'}
            </span>
          </div>

          {product.stock > 0 && user && (
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2.5 hover:bg-gray-100 text-gray-600">−</button>
                <span className="px-4 py-2.5 text-sm font-medium border-x border-gray-300">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-3 py-2.5 hover:bg-gray-100 text-gray-600">+</button>
              </div>
              <button onClick={handleAddToCart} disabled={adding} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {adding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : '🛒'} Add to Cart
              </button>
            </div>
          )}
          {!user && (
            <Link to="/login" className="btn-primary inline-block">Sign in to Purchase</Link>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="border-t border-gray-200 pt-12">
        <h2 className="font-display text-2xl font-bold text-gray-900 mb-8">Customer Reviews</h2>

        {product.reviews?.length > 0 ? (
          <div className="space-y-6 mb-10">
            {product.reviews.map(r => (
              <div key={r.id} className="card p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{r.user_name}</p>
                    <div className="flex mt-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <svg key={i} className={`w-4 h-4 ${i < r.rating ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</p>
                </div>
                {r.title && <p className="font-medium text-gray-900 text-sm mb-1">{r.title}</p>}
                <p className="text-gray-600 text-sm">{r.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm mb-8">No reviews yet. Be the first to review!</p>
        )}

        {/* Review form */}
        {user && (
          <div className="card p-6 max-w-xl">
            <h3 className="font-semibold text-gray-900 mb-4">Write a Review</h3>
            <form onSubmit={handleReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} type="button" onClick={() => setReview(r => ({ ...r, rating: s }))}
                      className={`text-2xl transition-transform hover:scale-110 ${s <= review.rating ? 'text-amber-400' : 'text-gray-300'}`}>
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={review.title}
                  onChange={e => setReview(r => ({ ...r, title: e.target.value }))}
                  placeholder="Summarize your experience"
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Review</label>
                <textarea
                  value={review.comment}
                  onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
                  placeholder="Share your thoughts..."
                  rows={4}
                  className="input resize-none"
                />
              </div>
              {reviewMsg && (
                <p className={`text-sm p-3 rounded-lg ${reviewMsg.includes('success') || reviewMsg.includes('submitted') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {reviewMsg}
                </p>
              )}
              <button type="submit" disabled={reviewLoading} className="btn-primary">
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
