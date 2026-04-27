'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ShoppingCart, ArrowLeft, AlertCircle, Package, CheckCircle, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { medicineAPI, cartAPI } from '@/lib/api';
import type { Medicine } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function MedicineDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { isAuthenticated, user } = useAuthStore();
    const [medicine, setMedicine] = useState<Medicine | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);

    useEffect(() => {
        medicineAPI.get(Number(id)).then(r => setMedicine(r.data)).catch(() => router.push('/medicines')).finally(() => setLoading(false));
    }, [id]);

    const handleAddToCart = async () => {
        if (!isAuthenticated) { router.push('/login'); return; }
        if (user?.role !== 'customer') { toast.error('Only customers can add to cart'); return; }
        setAddingToCart(true);
        try {
            await cartAPI.addItem(medicine!.id, quantity);
            toast.success(`${medicine!.name} added to cart!`);
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Failed to add to cart');
        } finally { setAddingToCart(false); }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-7xl mx-auto px-4 py-12 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (!medicine) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                <Link href="/medicines" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 mb-6">
                    <ArrowLeft size={16} /> Back to Medicines
                </Link>

                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                    <div className="grid md:grid-cols-2 gap-0">
                        {/* Image */}
                        <div className="bg-gray-50 flex items-center justify-center p-8 min-h-80">
                            <img src={medicine.image_display} alt={medicine.name} className="max-h-80 object-contain" />
                        </div>

                        {/* Details */}
                        <div className="p-8">
                            <div className="flex items-start gap-2 mb-3">
                                {medicine.prescription_required && (
                                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                        <AlertCircle size={12} /> Prescription Required
                                    </span>
                                )}
                                {medicine.is_featured && (
                                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Featured</span>
                                )}
                            </div>

                            <h1 className="text-2xl font-bold text-gray-900 mb-2">{medicine.name}</h1>
                            <p className="text-gray-500 text-sm mb-1">{medicine.generic_name}</p>
                            <p className="text-gray-500 text-sm mb-4">{medicine.brand_name} · {medicine.dosage_form} · {medicine.strength}</p>

                            {/* Price */}
                            <div className="flex items-end gap-3 mb-6">
                                <span className="text-3xl font-bold text-blue-600">{formatCurrency(medicine.effective_price)}</span>
                                {medicine.discount_price && (
                                    <>
                                        <span className="text-lg text-gray-400 line-through">{formatCurrency(medicine.price)}</span>
                                        <span className="text-sm bg-green-100 text-green-700 px-2 py-0.5 rounded font-medium">
                                            {medicine.discount_percentage}% OFF
                                        </span>
                                    </>
                                )}
                            </div>

                            {/* Stock status */}
                            {medicine.is_out_of_stock ? (
                                <div className="flex items-center gap-2 text-red-600 bg-red-50 rounded-lg px-4 py-2.5 mb-6">
                                    <Package size={16} />
                                    <span className="text-sm font-medium">Out of Stock</span>
                                </div>
                            ) : medicine.is_low_stock ? (
                                <div className="flex items-center gap-2 text-orange-600 bg-orange-50 rounded-lg px-4 py-2.5 mb-6">
                                    <AlertCircle size={16} />
                                    <span className="text-sm font-medium">Low Stock — Only {medicine.stock_quantity} left</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-green-600 bg-green-50 rounded-lg px-4 py-2.5 mb-6">
                                    <CheckCircle size={16} />
                                    <span className="text-sm font-medium">In Stock ({medicine.stock_quantity} available)</span>
                                </div>
                            )}

                            {/* Quantity + Add to Cart */}
                            {!medicine.is_out_of_stock && (
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                        <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            className="px-3 py-2 hover:bg-gray-100 text-lg font-medium text-gray-600 transition-colors">−</button>
                                        <span className="px-4 py-2 text-sm font-semibold">{quantity}</span>
                                        <button onClick={() => setQuantity(q => Math.min(medicine.stock_quantity, q + 1))}
                                            className="px-3 py-2 hover:bg-gray-100 text-lg font-medium text-gray-600 transition-colors">+</button>
                                    </div>
                                    <button onClick={handleAddToCart} disabled={addingToCart}
                                        className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60">
                                        {addingToCart ? <Loader2 size={16} className="animate-spin" /> : <ShoppingCart size={16} />}
                                        {addingToCart ? 'Adding...' : 'Add to Cart'}
                                    </button>
                                </div>
                            )}

                            {/* Info grid */}
                            <div className="grid grid-cols-2 gap-3 text-xs">
                                {[
                                    { label: 'Manufacturer', value: medicine.manufacturer || medicine.brand_name },
                                    { label: 'Category', value: medicine.category_name },
                                    { label: 'SKU', value: medicine.sku },
                                    { label: 'Expiry', value: medicine.expiry_date || 'N/A' },
                                ].map(({ label, value }) => value && (
                                    <div key={label} className="bg-gray-50 rounded-lg p-3">
                                        <p className="text-gray-400 font-medium mb-0.5">{label}</p>
                                        <p className="text-gray-800">{value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    {(medicine.description || medicine.usage_instructions || medicine.side_effects) && (
                        <div className="border-t border-gray-100 p-8">
                            <div className="grid md:grid-cols-3 gap-6">
                                {medicine.description && (
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                                        <p className="text-sm text-gray-600 leading-relaxed">{medicine.description}</p>
                                    </div>
                                )}
                                {medicine.usage_instructions && (
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-2">Usage Instructions</h3>
                                        <p className="text-sm text-gray-600 leading-relaxed">{medicine.usage_instructions}</p>
                                    </div>
                                )}
                                {medicine.side_effects && (
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-2">Side Effects</h3>
                                        <p className="text-sm text-gray-600 leading-relaxed">{medicine.side_effects}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
