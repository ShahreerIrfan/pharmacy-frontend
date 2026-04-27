'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Filter, X, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { medicineAPI, cartAPI } from '@/lib/api';
import type { Medicine, Category } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function MedicinesPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { isAuthenticated, user } = useAuthStore();

    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState({
        search: searchParams.get('search') || '',
        category: searchParams.get('category') || '',
        min_price: searchParams.get('min_price') || '',
        max_price: searchParams.get('max_price') || '',
        in_stock: searchParams.get('in_stock') || '',
        page: parseInt(searchParams.get('page') || '1'),
    });

    const fetchMedicines = useCallback(async () => {
        setLoading(true);
        const params: Record<string, string | number> = { page: filters.page };
        if (filters.search) params.search = filters.search;
        if (filters.category) params.category = filters.category;
        if (filters.min_price) params.min_price = filters.min_price;
        if (filters.max_price) params.max_price = filters.max_price;
        if (filters.in_stock) params.in_stock = filters.in_stock;
        try {
            const { data } = await medicineAPI.list(params);
            setMedicines(data.results);
            setTotalCount(data.count);
        } catch { toast.error('Failed to load medicines'); }
        finally { setLoading(false); }
    }, [filters]);

    useEffect(() => { fetchMedicines(); }, [fetchMedicines]);
    useEffect(() => { medicineAPI.getCategories().then(r => setCategories(r.data)).catch(() => { }); }, []);

    const updateFilter = (key: string, value: string | number) => {
        setFilters(f => ({ ...f, [key]: value, page: key !== 'page' ? 1 : Number(value) }));
    };

    const clearFilters = () => {
        setFilters({ search: '', category: '', min_price: '', max_price: '', in_stock: '', page: 1 });
    };

    const handleAddToCart = async (med: Medicine) => {
        if (!isAuthenticated) { router.push('/login'); return; }
        if (user?.role !== 'customer') { toast.error('Only customers can add to cart'); return; }
        try {
            await cartAPI.addItem(med.id, 1);
            toast.success(`${med.name} added to cart!`);
        } catch { toast.error('Failed to add to cart'); }
    };

    const totalPages = Math.ceil(totalCount / 20);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Medicines</h1>
                        <p className="text-gray-500 text-sm mt-1">{totalCount} products found</p>
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                        <Filter size={16} /> Filters
                    </button>
                </div>

                <div className="flex gap-6">
                    {/* Sidebar Filters */}
                    <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-56 flex-shrink-0`}>
                        <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-gray-900">Filters</h3>
                                <button onClick={clearFilters} className="text-xs text-blue-600 hover:underline">Clear all</button>
                            </div>
                            {/* Search */}
                            <div className="mb-4">
                                <label className="text-xs font-medium text-gray-600 mb-2 block">Search</label>
                                <div className="relative">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input type="text" value={filters.search} onChange={(e) => updateFilter('search', e.target.value)}
                                        placeholder="Medicine name..." className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>
                            {/* Category */}
                            <div className="mb-4">
                                <label className="text-xs font-medium text-gray-600 mb-2 block">Category</label>
                                <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">All Categories</option>
                                    {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
                                </select>
                            </div>
                            {/* Price */}
                            <div className="mb-4">
                                <label className="text-xs font-medium text-gray-600 mb-2 block">Price Range (৳)</label>
                                <div className="flex gap-2">
                                    <input type="number" value={filters.min_price} onChange={(e) => updateFilter('min_price', e.target.value)}
                                        placeholder="Min" className="w-full border border-gray-200 rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    <input type="number" value={filters.max_price} onChange={(e) => updateFilter('max_price', e.target.value)}
                                        placeholder="Max" className="w-full border border-gray-200 rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>
                            {/* Stock */}
                            <div>
                                <label className="text-xs font-medium text-gray-600 mb-2 block">Availability</label>
                                <div className="space-y-2">
                                    {[{ value: '', label: 'All' }, { value: 'true', label: 'In Stock' }, { value: 'false', label: 'Out of Stock' }].map(opt => (
                                        <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                                            <input type="radio" name="in_stock" checked={filters.in_stock === opt.value}
                                                onChange={() => updateFilter('in_stock', opt.value)} className="text-blue-600" />
                                            <span className="text-xs text-gray-700">{opt.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Products Grid */}
                    <div className="flex-1 min-w-0">
                        {loading ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                                {[...Array(12)].map((_, i) => <div key={i} className="bg-gray-100 rounded-xl h-64 animate-pulse" />)}
                            </div>
                        ) : medicines.length === 0 ? (
                            <div className="text-center py-16">
                                <p className="text-gray-400 text-lg">No medicines found</p>
                                <button onClick={clearFilters} className="mt-4 text-blue-600 text-sm hover:underline">Clear filters</button>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {medicines.map((med) => (
                                        <div key={med.id} className="bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
                                            <Link href={`/medicines/${med.id}`}>
                                                <div className="aspect-square bg-gray-50 overflow-hidden">
                                                    <img src={med.image_display} alt={med.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                                </div>
                                            </Link>
                                            <div className="p-3">
                                                {med.prescription_required && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">Rx</span>}
                                                <Link href={`/medicines/${med.id}`}>
                                                    <h3 className="text-sm font-semibold text-gray-900 mt-1 line-clamp-2 hover:text-blue-600">{med.name}</h3>
                                                </Link>
                                                <p className="text-xs text-gray-500 mt-0.5">{med.dosage_form} · {med.strength}</p>
                                                <div className="flex items-center justify-between mt-2">
                                                    <span className="text-base font-bold text-blue-600">{formatCurrency(med.effective_price)}</span>
                                                    {med.discount_percentage > 0 && (
                                                        <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">-{med.discount_percentage}%</span>
                                                    )}
                                                </div>
                                                {med.is_out_of_stock ? (
                                                    <div className="mt-2 w-full py-2 text-center text-xs text-gray-400 bg-gray-100 rounded-lg">Out of Stock</div>
                                                ) : (
                                                    <button onClick={() => handleAddToCart(med)}
                                                        className="mt-2 w-full py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-1">
                                                        <ShoppingCart size={13} />Add to Cart
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-center gap-2 mt-8">
                                        <button onClick={() => updateFilter('page', filters.page - 1)} disabled={filters.page === 1}
                                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40">
                                            <ChevronLeft size={16} />
                                        </button>
                                        <span className="text-sm text-gray-600">Page {filters.page} of {totalPages}</span>
                                        <button onClick={() => updateFilter('page', filters.page + 1)} disabled={filters.page === totalPages}
                                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40">
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
