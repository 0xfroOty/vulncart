import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

export default function Search() {
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [searchMeta, setSearchMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const q = searchParams.get('q') || '';

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    axios.get(`/api/products/search?q=${encodeURIComponent(q)}`)
      .then(res => {
        setResults(res.data.results || []);
        setSearchMeta(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-gray-900">Search Results</h1>
        {/* 
          NOTE: The search_html field from the API contains unsanitized user input.
          In a real XSS demo, using dangerouslySetInnerHTML here would execute scripts.
          We render it safely here for UI display, but the API response itself contains the raw payload.
        */}
        {searchMeta && (
          <p className="text-gray-600 mt-1 text-sm">
            {searchMeta.count} result{searchMeta.count !== 1 ? 's' : ''} for "<strong>{q}</strong>"
          </p>
        )}
      </div>

      {!q ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🔍</p>
          <p className="font-medium">Enter a search term to find products</p>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card animate-pulse overflow-hidden">
              <div className="bg-gray-200 aspect-square" />
              <div className="p-4 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🤔</p>
          <p className="text-gray-600 font-medium">No results found for "{q}"</p>
          <p className="text-gray-400 text-sm mt-2">Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {results.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
