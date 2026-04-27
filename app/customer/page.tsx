'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ShoppingBag, ClipboardList, User, MapPin, Star,
    Package, TrendingUp, Clock, CheckCircle, XCircle,
    ChevronRight, ShoppingCart, Heart, Bell
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuthStore } from '@/lib/store';
import { orderAPI, cartAPI } from '@/lib/api';
import type { Order, Cart } from '@/lib/types';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function CustomerDashboardPage() {
    return (
        <ProtectedRoute requiredRole="customer">
            <CustomerDashboard />
        </ProtectedRoute>
    );
}

function CustomerDashboard() {
    const { user } = useAuthStore();
    const router = useRouter();
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [cart, setCart] = useState<Cart | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            orderAPI.list({ page_size: '5' }),
            cartAPI.get(),
        ]).then(([ordersRes, cartRes]) => {
            setRecentOrders(ordersRes.data.results || []);
            setCart(cartRes.data);
        }).catch(() => {
            // ignore errors — show empty state
        }).finally(() => setLoading(false));
    }, []);

    const profile = user?.customer_profile;
    const cartCount = cart?.items?.length ?? 0;

    const statusIcon = (status: string) => {
        if (status === 'delivered') return <CheckCircle size={14} className="text-green-500" />;
        if (status === 'cancelled') return <XCircle size={14} className="text-red-500" />;
        return <Clock size={14} className="text-blue-500" />;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Welcome Banner */}
                <div className="bg-linear-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white mb-8">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <p className="text-blue-100 text-sm mb-1">Welcome back,</p>
                            <h1 className="text-2xl font-bold">{user?.full_name || user?.first_name}</h1>
                            <p className="text-blue-200 text-sm mt-1">{user?.email}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            {user?.avatar_url ? (
                                <img src={user.avatar_url} alt="avatar" className="w-16 h-16 rounded-full border-2 border-white/40 object-cover" />
                            ) : (
                                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
                                    {user?.first_name?.[0]}{user?.last_name?.[0]}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Loyalty points */}
                    {profile && (
                        <div className="mt-4 flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2 w-fit">
                            <Star size={16} className="text-yellow-300 fill-yellow-300" />
                            <span className="text-sm font-medium">{profile.loyalty_points} Loyalty Points</span>
                        </div>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                <ShoppingBag size={20} className="text-blue-600" />
                            </div>
                            <span className="text-sm text-gray-500">Total Orders</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{profile?.total_orders ?? 0}</p>
                    </div>

                    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                                <TrendingUp size={20} className="text-green-600" />
                            </div>
                            <span className="text-sm text-gray-500">Total Spent</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(parseFloat(profile?.total_spent ?? '0'))}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                                <ShoppingCart size={20} className="text-purple-600" />
                            </div>
                            <span className="text-sm text-gray-500">Cart Items</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{cartCount}</p>
                    </div>

                    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                                <Star size={20} className="text-yellow-600" />
                            </div>
                            <span className="text-sm text-gray-500">Loyalty Pts</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{profile?.loyalty_points ?? 0}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Recent Orders */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
                            <Link href="/orders" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                                View all <ChevronRight size={14} />
                            </Link>
                        </div>

                        {loading ? (
                            <div className="space-y-3">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        ) : recentOrders.length === 0 ? (
                            <div className="text-center py-10">
                                <Package size={40} className="mx-auto text-gray-300 mb-3" />
                                <p className="text-gray-500 text-sm">No orders yet</p>
                                <Link href="/medicines"
                                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
                                    Shop Now
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {recentOrders.map(order => (
                                    <Link key={order.id} href={`/orders/${order.id}`}
                                        className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 border border-gray-100 transition-colors">
                                        <div className="flex items-center gap-3">
                                            {statusIcon(order.status)}
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">#{order.order_number}</p>
                                                <p className="text-xs text-gray-500">{formatDate(order.created_at)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                                                {ORDER_STATUS_LABELS[order.status] || order.status}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-900">
                                                {formatCurrency(parseFloat(String(order.total)))}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-4">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Links</h2>
                            <div className="space-y-2">
                                {[
                                    { href: '/medicines', icon: Heart, label: 'Browse Medicines', color: 'text-blue-600 bg-blue-50' },
                                    { href: '/cart', icon: ShoppingCart, label: 'My Cart', color: 'text-purple-600 bg-purple-50', badge: cartCount > 0 ? cartCount : null },
                                    { href: '/customer/wishlist', icon: Heart, label: 'My Wishlist', color: 'text-pink-600 bg-pink-50' },
                                    { href: '/orders', icon: ClipboardList, label: 'My Orders', color: 'text-green-600 bg-green-50' },
                                    { href: '/prescriptions', icon: Bell, label: 'Prescriptions', color: 'text-orange-600 bg-orange-50' },
                                    { href: '/profile', icon: User, label: 'Edit Profile', color: 'text-gray-600 bg-gray-100' },
                                ].map(item => (
                                    <Link key={item.href} href={item.href}
                                        className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color}`}>
                                                <item.icon size={16} />
                                            </div>
                                            <span className="text-sm font-medium text-gray-700">{item.label}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {item.badge && (
                                                <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-medium">
                                                    {item.badge}
                                                </span>
                                            )}
                                            <ChevronRight size={14} className="text-gray-400 group-hover:text-gray-600" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Cart preview */}
                        {cart && cart.items && cart.items.length > 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-base font-semibold text-gray-900">Cart</h2>
                                    <Link href="/cart" className="text-xs text-blue-600 hover:underline">View cart</Link>
                                </div>
                                <div className="space-y-2">
                                    {cart.items.slice(0, 3).map(item => (
                                        <div key={item.id} className="flex items-center justify-between text-sm">
                                            <span className="text-gray-700 truncate flex-1">{item.medicine_detail?.name}</span>
                                            <span className="text-gray-500 ml-2">×{item.quantity}</span>
                                        </div>
                                    ))}
                                    {cart.items.length > 3 && (
                                        <p className="text-xs text-gray-400">+{cart.items.length - 3} more items</p>
                                    )}
                                </div>
                                <Link href="/checkout"
                                    className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                                    Checkout — {formatCurrency(parseFloat(String(cart.subtotal || 0)))}
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
