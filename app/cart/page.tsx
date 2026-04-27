'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { cartAPI } from '@/lib/api';
import type { Cart } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const DELIVERY_THRESHOLD = 1000;
const DELIVERY_CHARGE = 60;
const TAX_RATE = 0.05;

export default function CartPage() {
    const { isAuthenticated, user } = useAuthStore();
    const router = useRouter();
    const [cart, setCart] = useState<Cart | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<number | null>(null);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        loadCart();
    }, [isAuthenticated]);

    const loadCart = async () => {
        setLoading(true);
        try {
            const { data } = await cartAPI.get();
            setCart(data);
        } catch { toast.error('Failed to load cart'); }
        finally { setLoading(false); }
    };

    const updateQty = async (itemId: number, qty: number) => {
        if (qty < 1) return;
        setUpdating(itemId);
        try {
            const { data } = await cartAPI.updateItem(itemId, qty);
            setCart(data);
        } catch (e: any) {
            toast.error(e?.response?.data?.error || 'Update failed');
        } finally { setUpdating(null); }
    };

    const removeItem = async (itemId: number) => {
        setUpdating(itemId);
        try {
            const { data } = await cartAPI.removeItem(itemId);
            setCart(data);
            toast.success('Item removed');
        } catch { toast.error('Failed to remove item'); }
        finally { setUpdating(null); }
    };

    const clearCart = async () => {
        try {
            await cartAPI.clear();
            setCart(null);
            toast.success('Cart cleared');
        } catch { toast.error('Failed to clear cart'); }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    const items = cart?.items || [];
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
    const deliveryCharge = subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + deliveryCharge + tax;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
                    {items.length > 0 && (
                        <button onClick={clearCart} className="text-sm text-red-600 hover:text-red-700 font-medium">Clear all</button>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                        <ShoppingBag size={64} className="text-gray-200 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
                        <p className="text-gray-500 mb-6">Browse our medicines and add items to your cart</p>
                        <Link href="/medicines" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition-colors">
                            <ShoppingBag size={16} /> Browse Medicines
                        </Link>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-3">
                            {items.map((item) => (
                                <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4">
                                    <Link href={`/medicines/${item.medicine}`}>
                                        <img src={item.medicine_detail.image_display} alt={item.medicine_detail.name}
                                            className="w-20 h-20 object-cover rounded-lg bg-gray-50" />
                                    </Link>
                                    <div className="flex-1 min-w-0">
                                        <Link href={`/medicines/${item.medicine}`}>
                                            <h3 className="font-semibold text-gray-900 hover:text-blue-600 line-clamp-2">{item.medicine_detail.name}</h3>
                                        </Link>
                                        <p className="text-gray-500 text-xs mt-0.5">{item.medicine_detail.dosage_form} · {item.medicine_detail.strength}</p>
                                        <p className="text-blue-600 font-medium text-sm mt-1">{formatCurrency(item.unit_price)} each</p>

                                        <div className="flex items-center justify-between mt-3">
                                            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                                                <button onClick={() => updateQty(item.id, item.quantity - 1)}
                                                    disabled={updating === item.id || item.quantity <= 1}
                                                    className="px-3 py-1.5 hover:bg-gray-100 transition-colors disabled:opacity-40">
                                                    <Minus size={14} />
                                                </button>
                                                <span className="px-3 py-1.5 text-sm font-semibold min-w-[40px] text-center">
                                                    {updating === item.id ? <Loader2 size={14} className="animate-spin mx-auto" /> : item.quantity}
                                                </span>
                                                <button onClick={() => updateQty(item.id, item.quantity + 1)}
                                                    disabled={updating === item.id}
                                                    className="px-3 py-1.5 hover:bg-gray-100 transition-colors disabled:opacity-40">
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="font-bold text-gray-900">{formatCurrency(item.subtotal)}</span>
                                                <button onClick={() => removeItem(item.id)} disabled={updating === item.id}
                                                    className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-40">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Order Summary */}
                        <div>
                            <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Delivery</span>
                                        <span className={deliveryCharge === 0 ? 'text-green-600 font-medium' : ''}>
                                            {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between"><span className="text-gray-600">Tax (5%)</span><span>{formatCurrency(tax)}</span></div>
                                    <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-base">
                                        <span>Total</span><span>{formatCurrency(total)}</span>
                                    </div>
                                </div>
                                {deliveryCharge > 0 && (
                                    <p className="text-xs text-gray-400 mt-3">
                                        Add {formatCurrency(DELIVERY_THRESHOLD - subtotal)} more for free delivery
                                    </p>
                                )}
                                <Link href="/checkout"
                                    className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors">
                                    Proceed to Checkout <ArrowRight size={16} />
                                </Link>
                                <Link href="/medicines"
                                    className="mt-2 w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
