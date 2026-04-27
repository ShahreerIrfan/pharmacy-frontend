'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Package, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { orderAPI } from '@/lib/api';
import type { Order } from '@/lib/types';
import { formatCurrency, formatDateTime, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function OrdersPage() {
    const { isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        orderAPI.list().then(r => setOrders(r.data.results)).catch(() => toast.error('Failed to load orders')).finally(() => setLoading(false));
    }, [isAuthenticated]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50"><Navbar />
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>
                {orders.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                        <Package size={64} className="text-gray-200 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
                        <p className="text-gray-500 mb-6">Start shopping and your orders will appear here</p>
                        <Link href="/medicines" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700">
                            Browse Medicines
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map(order => (
                            <Link key={order.id} href={`/orders/${order.id}`}
                                className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-200 hover:shadow-sm transition-all group">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-semibold text-gray-900">#{order.order_number}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                                                {ORDER_STATUS_LABELS[order.status]}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">{formatDateTime(order.created_at)}</p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-bold text-gray-900">{formatCurrency(order.total)}</span>
                                        <ChevronRight size={18} className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                                    </div>
                                </div>
                                <div className="flex gap-2 mt-3 overflow-x-auto">
                                    {order.items.slice(0, 4).map(item => (
                                        <img key={item.id} src={item.medicine_detail.image_display} alt={item.medicine_detail.name}
                                            className="w-12 h-12 rounded-lg object-cover bg-gray-50 flex-shrink-0" />
                                    ))}
                                    {order.items.length > 4 && (
                                        <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500 flex-shrink-0">
                                            +{order.items.length - 4}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
