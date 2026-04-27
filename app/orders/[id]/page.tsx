'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, MapPin, CreditCard, CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { orderAPI } from '@/lib/api';
import type { Order } from '@/lib/types';
import { formatCurrency, formatDateTime, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';

export default function OrderDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        orderAPI.get(Number(id)).then(r => setOrder(r.data)).catch(() => router.push('/orders')).finally(() => setLoading(false));
    }, [id, isAuthenticated]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50"><Navbar />
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 mb-6">
                    <ArrowLeft size={16} /> Back to Orders
                </Link>

                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Order #{order.order_number}</h1>
                        <p className="text-gray-500 text-sm mt-1">{formatDateTime(order.created_at)}</p>
                    </div>
                    <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                    </span>
                </div>

                <div className="grid md:grid-cols-3 gap-5">
                    {/* Items */}
                    <div className="md:col-span-2 space-y-4">
                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <div className="px-5 py-4 border-b border-gray-100">
                                <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Package size={16} /> Order Items</h2>
                            </div>
                            <div className="divide-y divide-gray-50">
                                {order.items.map(item => (
                                    <div key={item.id} className="p-5 flex gap-4">
                                        <img src={item.medicine_detail.image_display} alt={item.medicine_detail.name}
                                            className="w-16 h-16 rounded-lg object-cover bg-gray-50" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-gray-900">{item.medicine_detail.name}</p>
                                            <p className="text-sm text-gray-500">{item.medicine_detail.dosage_form} · {item.medicine_detail.strength}</p>
                                            <p className="text-sm text-gray-600 mt-1">Qty: {item.quantity} × {formatCurrency(item.price)}</p>
                                        </div>
                                        <span className="font-semibold text-gray-900">{formatCurrency(item.subtotal)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Status Timeline */}
                        {order.status_history?.length > 0 && (
                            <div className="bg-white rounded-xl border border-gray-200 p-5">
                                <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4"><CheckCircle size={16} /> Order Timeline</h2>
                                <div className="space-y-4">
                                    {order.status_history.map((h, i) => (
                                        <div key={h.id} className="flex gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className={`w-3 h-3 rounded-full mt-1 ${i === 0 ? 'bg-blue-600' : 'bg-gray-300'}`} />
                                                {i < order.status_history.length - 1 && <div className="w-0.5 h-8 bg-gray-200 mt-1" />}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 capitalize">{ORDER_STATUS_LABELS[h.status] || h.status}</p>
                                                {h.note && <p className="text-xs text-gray-500 mt-0.5">{h.note}</p>}
                                                <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(h.created_at)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Summary */}
                    <div className="space-y-4">
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
                            <div className="space-y-2.5 text-sm">
                                <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
                                <div className="flex justify-between"><span className="text-gray-600">Delivery</span><span>{formatCurrency(order.delivery_charge)}</span></div>
                                <div className="flex justify-between"><span className="text-gray-600">Tax</span><span>{formatCurrency(order.tax)}</span></div>
                                {parseFloat(order.discount) > 0 && (
                                    <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatCurrency(order.discount)}</span></div>
                                )}
                                <div className="border-t border-gray-100 pt-2.5 flex justify-between font-bold text-base">
                                    <span>Total</span><span>{formatCurrency(order.total)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-3"><MapPin size={15} /> Delivery Address</h2>
                            <p className="text-sm text-gray-600">{order.delivery_address}</p>
                        </div>

                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-3"><CreditCard size={15} /> Payment</h2>
                            <p className="text-sm text-gray-600 capitalize">{order.payment_method.replace('_', ' ')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
