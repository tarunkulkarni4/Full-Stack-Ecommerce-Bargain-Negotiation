import React from 'react';

const CategorySidebar = ({ activeCategory, onCategoryChange }) => {
  const categories = [
    { id: 'all', name: 'All Products', emoji: '🛍️' },
    { id: 'Shoes', name: 'Shoes', emoji: '👟' },
    { id: 'Fashion', name: 'Clothing', emoji: '👕' },
    { id: 'Electronics', name: 'Accessories', emoji: '⌚' },
    { id: 'Beauty', name: 'Beauty & Care', emoji: '✨' },
    { id: 'Home', name: 'Home & Living', emoji: '🏠' },
  ];

  return (
    <div className="w-44 bg-white border-r border-gray-100 h-full py-4">
      <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest px-3 mb-2">
        Categories
      </h4>
      <div className="flex flex-col gap-0.5">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id || (activeCategory === '' && cat.id === 'all');
          return (
            <button
              key={cat.id}
              className={`px-3 py-2 rounded-lg text-sm font-medium cursor-pointer flex items-center gap-2 transition-all duration-150 w-full text-left ${
                isActive
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-500 hover:bg-violet-50 hover:text-violet-600'
              }`}
              onClick={() => onCategoryChange(cat.id === 'all' ? '' : cat.id)}
            >
              <span className="text-base">{cat.emoji}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategorySidebar;
