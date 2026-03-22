import React, { useState, useEffect } from 'react';
import { productService } from '../services/portalServices';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';

const Home = () => {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();

    useEffect(() => {
        if (searchParams.get('payment_cancelled') === 'true') {
            toast.error('Payment was cancelled or failed.');
        }
        
        const fetchProducts = async () => {
            try {
                const data = await productService.getAllProducts();
                setProducts(data.products || []);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const categories = [
        { id: 'Men', name: 'Men', emoji: '👔' },
        { id: 'Women', name: 'Women', emoji: '👗' },
        { id: 'Kids', name: 'Kids', emoji: '🧸' },
        { id: 'Home', name: 'Home', emoji: '🏠' },
        { id: 'Beauty', name: 'Beauty', emoji: '💄' },
        { id: 'Sports', name: 'Sports', emoji: '⚽' },
    ];

    const steps = [
        { emoji: '🔍', label: 'Browse Products' },
        { emoji: '💰', label: 'Name Your Price' },
        { emoji: '🤝', label: 'AI Negotiates' },
        { emoji: '🎉', label: 'Get Best Deal' },
    ];

    return (
        <div>
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-violet-600 to-indigo-700 py-14 px-6 text-center">
                <h1 className="text-3xl font-bold text-white font-outfit leading-tight">
                    Shop Smart, Negotiate Better
                </h1>
                <p className="text-sm text-violet-200 mt-2 max-w-md mx-auto">
                    India's first marketplace where you set the price. Our AI negotiates the best deal for you.
                </p>
                <div className="mt-6 flex gap-3 justify-center">
                    <Link 
                        to="/products" 
                        className="bg-white text-violet-700 text-sm font-semibold px-5 py-2.5 rounded-full hover:shadow-lg transition-all duration-200"
                    >
                        Start Shopping
                    </Link>
                    <Link 
                        to="/products" 
                        className="border border-white/60 text-white text-sm px-5 py-2.5 rounded-full hover:bg-white/10 transition-all duration-200"
                    >
                        How It Works
                    </Link>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-10 px-6 bg-white">
                <h2 className="text-lg font-semibold text-center text-gray-800 mb-6 font-outfit">
                    How It Works
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
                    {steps.map((step, i) => (
                        <div key={i} className="text-center p-4 bg-gray-50 rounded-xl">
                            <div className="text-2xl mb-2">{step.emoji}</div>
                            <p className="text-xs font-medium text-gray-600">{step.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Categories */}
            <section className="py-8 px-6 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 font-outfit max-w-5xl mx-auto">
                    Shop by Category
                </h2>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3 max-w-5xl mx-auto">
                    {categories.map((cat, i) => (
                        <Link 
                            to={`/products?category=${cat.id}`} 
                            key={i} 
                            className="bg-white rounded-xl p-4 text-center cursor-pointer hover:border-violet-300 hover:shadow-sm border border-gray-100 transition-all duration-150"
                        >
                            <div className="text-2xl mb-1">{cat.emoji}</div>
                            <p className="text-xs font-medium text-gray-600">{cat.name}</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-8 px-6 bg-white">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-800 font-outfit">
                            Featured Products
                        </h2>
                        <Link to="/products" className="text-xs font-medium text-violet-600 hover:underline flex items-center gap-1">
                            View All <ArrowRight size={12} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="aspect-square bg-gray-50 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {products.slice(0, 8).map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Home;
