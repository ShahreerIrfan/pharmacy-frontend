'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Trash2, ShoppingCart, Package } from 'lucide-react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { medicineAPI, cartAPI } from '@/lib/api';
import type { Medicine } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'wishlist_medicine_ids';

export function getWishlist(): number[] {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
}

export function toggleWishlist(id: number): boolean {
    const list = getWishlist();
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return idx < 0;
}

export default function WishlistPage() {
    return (
        <ProtectedRoute requiredRole="customer">
            <WishlistView />
        </ProtectedRoute>
    );
}

function WishlistView() {
    const router = useRouter();
    const [items, setItems] = useState<Medicine[]>([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        const ids = getWishlist();
        if (ids.length === 0) { setItems([]); setLoading(false); return; }

        try {
            const results = await Promise.all(
                ids.map(id => medicineAPI.get(id).then(r => r.data).catch(() => null))
            );
            setItems(results.filter((m): m is Medicine => m !== null));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const remove = (id: number) => {
        toggleWishlist(id);
        setItems(items.filter(m => m.id !== id));
        toast.success('Removed from wishlist');
    };

    const addToCart = async (medicine: Medicine) => {
        try {
            await cartAPI.addItem(medicine.id, 1);
            toast.success(`${medicine.name} added to cart!`);
        } catch {
            toast.error('Failed to add to cart');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
                        <p className="text-sm text-gray-500 mt-1">{items.length} item{items.length !== 1 ? 's' : ''}</p>
                    </div>
                    <Link href="/customer" className="text-sm text-blue-600 hover:underline">
                        ← Back to dashboard
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="bg-white rounded-xl h-72 animate-pulse" />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center border border-gray-100">
                        <Heart size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Your wishlist is empty</h3>
                        <p className="text-sm text-gray-500 mb-6">
                            Browse medicines and tap the heart to add them here.
                        </p>
                        <button
                            onClick={() => router.push('/medicines')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                        >
                            <Package size={16} /> Browse Medicines
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {items.map(med => (
                            <div key={med.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                                <Link href={`/medicines/${med.id}`} className="aspect-square bg-gray-100 relative block">
                                    {med.image_url ? (
                                        <img src={med.image_url} alt={med.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                                            <Package size={48} />
                                        </div>
                                    )}
                                </Link>
                                <div className="p-4 flex-1 flex flex-col">
                                    <Link href={`/medicines/${med.id}`} className="font-medium text-gray-900 text-sm line-clamp-2 hover:text-blue-600">
                                        {med.name}
                                    </Link>
                                    <p className="text-xs text-gray-500 mt-1">{med.brand_name}</p>
                                    <p className="text-base font-bold text-gray-900 mt-2">{formatCurrency(parseFloat(String(med.price)))}</p>
                                    <div className="mt-3 flex items-center gap-2">
                                        <button
                                            onClick={() => addToCart(med)}
                                            disabled={med.stock_quantity === 0}
                                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                                        >
                                            <ShoppingCart size={14} /> Add
                                        </button>
                                        <button
                                            onClick={() => remove(med.id)}
                                            className="p-2 border border-gray-200 rounded-lg text-red-500 hover:bg-red-50"
                                            title="Remove"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
