'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, CreditCard, Loader2, CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { cartAPI, orderAPI, authAPI } from '@/lib/api';
import type { Cart, Address } from '@/lib/types';
import { formatCurrency, PAYMENT_METHODS } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const DELIVERY_THRESHOLD = 1000;
const DELIVERY_CHARGE = 60;
const TAX_RATE = 0.05;

export default function CheckoutPage() {
    const { isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [cart, setCart] = useState<Cart | null>(null);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [placing, setPlacing] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [applyingCoupon, setApplyingCoupon] = useState(false);
    const [form, setForm] = useState({
        delivery_address: '', payment_method: 'cod', notes: '', address_id: '',
    });

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        Promise.all([cartAPI.get(), authAPI.getAddresses()])
            .then(([cartRes, addrRes]) => {
                setCart(cartRes.data);
                setAddresses(addrRes.data);
                const def = addrRes.data.find(a => a.is_default);
                if (def) {
                    setForm(f => ({ ...f, address_id: String(def.id), delivery_address: `${def.street}, ${def.city}, ${def.state} ${def.zip_code}` }));
                }
                if (cartRes.data.items.length === 0) router.push('/cart');
            })
            .finally(() => setLoading(false));
    }, [isAuthenticated]);

    const applyCoupon = async () => {
        if (!couponCode.trim()) return;
        setApplyingCoupon(true);
        try {
            const { data } = await cartAPI.applyCoupon(couponCode);
            setCouponDiscount(parseFloat(data.discount || '0'));
            toast.success(data.message || 'Coupon applied!');
        } catch (e: any) {
            toast.error(e?.response?.data?.error || 'Invalid coupon');
        } finally { setApplyingCoupon(false); }
    };

    const placeOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.delivery_address.trim()) { toast.error('Please enter a delivery address'); return; }
        setPlacing(true);
        try {
            const { data } = await orderAPI.create({
                delivery_address: form.delivery_address,
                payment_method: form.payment_method,
                notes: form.notes,
                coupon_code: couponCode || undefined,
            });
            toast.success('Order placed successfully!');
            router.push(`/orders/${data.id}`);
        } catch (e: any) {
            toast.error(e?.response?.data?.error || 'Failed to place order');
        } finally { setPlacing(false); }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50"><Navbar />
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
    const total = subtotal + deliveryCharge + tax - couponDiscount;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>
                <form onSubmit={placeOrder}>
                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Left: Delivery + Payment */}
                        <div className="lg:col-span-2 space-y-5">
                            {/* Delivery Address */}
                            <div className="bg-white rounded-xl border border-gray-200 p-6">
                                <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                                    <MapPin size={18} className="text-blue-600" /> Delivery Address
                                </h2>
                                {addresses.length > 0 && (
                                    <div className="grid sm:grid-cols-2 gap-3 mb-4">
                                        {addresses.map(addr => (
                                            <label key={addr.id} className={`cursor-pointer border rounded-lg p-3 text-sm transition-colors ${form.address_id === String(addr.id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                                <input type="radio" name="addr_select" value={addr.id} checked={form.address_id === String(addr.id)}
                                                    onChange={() => setForm(f => ({ ...f, address_id: String(addr.id), delivery_address: `${addr.street}, ${addr.city}, ${addr.state} ${addr.zip_code}` }))}
                                                    className="sr-only" />
                                                <p className="font-medium text-gray-900 capitalize">{addr.type}</p>
                                                <p className="text-gray-600">{addr.street}</p>
                                                <p className="text-gray-600">{addr.city}, {addr.state} {addr.zip_code}</p>
                                            </label>
                                        ))}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Delivery address *</label>
                                    <textarea value={form.delivery_address} onChange={(e) => setForm(f => ({ ...f, delivery_address: e.target.value }))}
                                        required rows={3} placeholder="Enter your full delivery address..."
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="bg-white rounded-xl border border-gray-200 p-6">
                                <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                                    <CreditCard size={18} className="text-blue-600" /> Payment Method
                                </h2>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    {PAYMENT_METHODS.map(m => (
                                        <label key={m.id} className={`cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-colors ${form.payment_method === m.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                            <input type="radio" name="payment" value={m.id} checked={form.payment_method === m.id}
                                                onChange={() => setForm(f => ({ ...f, payment_method: m.id }))} className="text-blue-600" />
                                            <span className="text-sm font-medium text-gray-700">{m.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="bg-white rounded-xl border border-gray-200 p-6">
                                <h2 className="font-semibold text-gray-900 mb-4">Order Notes (Optional)</h2>
                                <textarea value={form.notes} onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
                                    rows={3} placeholder="Any special instructions for your order..."
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                            </div>
                        </div>

                        {/* Right: Order Summary */}
                        <div>
                            <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24">
                                <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
                                <div className="space-y-2 max-h-48 overflow-y-auto mb-4">
                                    {items.map(item => (
                                        <div key={item.id} className="flex items-center gap-3">
                                            <img src={item.medicine_detail.image_display} alt={item.medicine_detail.name}
                                                className="w-10 h-10 rounded-lg object-cover bg-gray-50" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium text-gray-900 line-clamp-1">{item.medicine_detail.name}</p>
                                                <p className="text-xs text-gray-500">×{item.quantity}</p>
                                            </div>
                                            <span className="text-xs font-medium">{formatCurrency(item.subtotal)}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Coupon */}
                                <div className="flex gap-2 mb-4">
                                    <input type="text" value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        placeholder="Coupon code" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    <button type="button" onClick={applyCoupon} disabled={applyingCoupon}
                                        className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-xs font-medium rounded-lg transition-colors disabled:opacity-60">
                                        {applyingCoupon ? <Loader2 size={12} className="animate-spin" /> : 'Apply'}
                                    </button>
                                </div>

                                <div className="space-y-2.5 text-sm border-t border-gray-100 pt-4">
                                    <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600">Delivery</span>
                                        <span className={deliveryCharge === 0 ? 'text-green-600' : ''}>{deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}</span>
                                    </div>
                                    <div className="flex justify-between"><span className="text-gray-600">Tax (5%)</span><span>{formatCurrency(tax)}</span></div>
                                    {couponDiscount > 0 && (
                                        <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatCurrency(couponDiscount)}</span></div>
                                    )}
                                    <div className="border-t border-gray-100 pt-2.5 flex justify-between font-bold text-base">
                                        <span>Total</span><span>{formatCurrency(total)}</span>
                                    </div>
                                </div>

                                <button type="submit" disabled={placing}
                                    className="mt-5 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-60">
                                    {placing ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                                    {placing ? 'Placing Order...' : 'Place Order'}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
