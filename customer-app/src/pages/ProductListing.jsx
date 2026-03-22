import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/portalServices';
import CategorySidebar from '../components/CategorySidebar';
import ProductCard from '../components/ProductCard';

const ProductListing = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await productService.getAllProducts(category);
        setProducts(data.products || []);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category]);

  const handleCategoryChange = (newCat) => {
    if (newCat) {
      setSearchParams({ category: newCat });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden">
      {/* Left sidebar */}
      <div className="hidden md:block flex-shrink-0 border-r border-gray-100 bg-white">
        <CategorySidebar activeCategory={category || 'all'} onCategoryChange={handleCategoryChange} />
      </div>

      {/* Right content area */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {/* Sticky top bar */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-2.5 flex items-center justify-between">
          <div className="text-xs font-semibold text-gray-700">
            {products.length} items found
          </div>
          <div className="flex gap-2">
            <select className="text-xs h-8 px-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none cursor-pointer">
              <option>Recommended</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Products grid */}
        <div className="p-4">
          {loading ? (
             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                  <div key={i} className="bg-white rounded-lg overflow-hidden">
                    <div className="w-full aspect-[3/4] bg-gray-200 animate-pulse" />
                    <div className="p-2 space-y-1.5">
                      <div className="h-3 bg-gray-200 rounded animate-pulse" />
                      <div className="h-3 w-2/3 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                ))}
             </div>
          ) : products.length > 0 ? (
             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
               {products.map((p) => (
                 <ProductCard key={p._id} product={p} />
               ))}
             </div>
          ) : (
            <div className="py-20 flex flex-col items-center text-center gap-4">
              <div className="text-4xl">🛍️</div>
              <h3 className="text-base font-semibold text-gray-800">No products found</h3>
              <p className="text-sm text-gray-400 max-w-xs">
                Try selecting a different category or browse all products.
              </p>
              <button 
                onClick={() => handleCategoryChange('')}
                className="px-5 py-2 text-sm font-semibold bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
              >
                View All
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductListing;
