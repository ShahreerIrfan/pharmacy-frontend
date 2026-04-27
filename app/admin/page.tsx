'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    ShoppingCart, Package, Users, TrendingUp, AlertTriangle,
    FileText, DollarSign, ArrowUpRight
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { dashboardAPI } from '@/lib/api';
import type { DashboardData } from '@/lib/types';
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#6366f1', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

export default function AdminDashboardPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        if (user && user.role !== 'admin') { router.push('/'); return; }
        dashboardAPI.getAdmin().then(r => setData(r.data)).finally(() => setLoading(false));
    }, [isAuthenticated, user]);

    if (loading || !data) {
        return (
            <AdminLayout role="admin">
                <div className="flex items-center justify-center h-64">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    const { stats, monthly_sales, order_status_distribution, recent_orders } = data;

    const statCards = [
        { label: 'Total Revenue', value: formatCurrency(stats.total_revenue), icon: DollarSign, color: 'bg-blue-500', sub: `Monthly: ${formatCurrency(stats.monthly_revenue)}` },
        { label: 'Total Orders', value: stats.total_orders, icon: ShoppingCart, color: 'bg-indigo-500', sub: `Pending: ${stats.pending_orders}` },
        { label: 'Total Customers', value: stats.total_customers, icon: Users, color: 'bg-green-500', sub: 'Registered users' },
        { label: 'Active Medicines', value: stats.active_medicines, icon: Package, color: 'bg-purple-500', sub: `Low stock: ${stats.low_stock}` },
        { label: 'Pending Orders', value: stats.pending_orders, icon: TrendingUp, color: 'bg-yellow-500', sub: `Processing: ${stats.processing_orders}` },
        { label: 'Low Stock', value: stats.low_stock, icon: AlertTriangle, color: 'bg-orange-500', sub: `Out of stock: ${stats.out_of_stock}` },
        { label: 'Near Expiry', value: stats.near_expiry, icon: AlertTriangle, color: 'bg-red-500', sub: `Expired: ${stats.expired}` },
        { label: 'Prescriptions', value: stats.pending_prescriptions, icon: FileText, color: 'bg-pink-500', sub: 'Pending review' },
    ];

    return (
        <AdminLayout role="admin">
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.first_name}! Here's what's happening.</p>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {statCards.map(({ label, value, icon: Icon, color, sub }) => (
                        <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs text-gray-500 font-medium">{label}</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                                    <p className="text-xs text-gray-400 mt-1">{sub}</p>
                                </div>
                                <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                                    <Icon size={18} className="text-white" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Charts Row */}
                <div className="grid lg:grid-cols-3 gap-5">
                    {/* Revenue Chart */}
                    <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
                        <h2 className="font-semibold text-gray-900 mb-4">Revenue (Last 12 months)</h2>
                        <ResponsiveContainer width="100%" height={240}>
                            <AreaChart data={monthly_sales}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                                <Tooltip formatter={(v: number) => [`৳${v.toLocaleString()}`, 'Revenue']} />
                                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#colorRev)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Order Status Pie */}
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <h2 className="font-semibold text-gray-900 mb-4">Order Status</h2>
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie data={order_status_distribution} dataKey="count" nameKey="status" cx="50%" cy="45%" outerRadius={70} label={({ status, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                    {order_status_distribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                </Pie>
                                <Legend formatter={(val) => ORDER_STATUS_LABELS[val] || val} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Orders Chart */}
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <h2 className="font-semibold text-gray-900 mb-4">Monthly Orders</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={monthly_sales}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Bar dataKey="orders" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Recent Orders */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="font-semibold text-gray-900">Recent Orders</h2>
                        <a href="/admin/orders" className="text-sm text-blue-600 flex items-center gap-1 hover:gap-2 transition-all">
                            View all <ArrowUpRight size={14} />
                        </a>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Order #', 'Customer', 'Status', 'Total', 'Date'].map(h => (
                                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {recent_orders.map(order => (
                                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3.5 font-medium text-gray-900">#{order.order_number}</td>
                                        <td className="px-5 py-3.5 text-gray-600">{order.customer_name}</td>
                                        <td className="px-5 py-3.5">
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                                                {ORDER_STATUS_LABELS[order.status]}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 font-medium">{formatCurrency(order.total)}</td>
                                        <td className="px-5 py-3.5 text-gray-500">{formatDateTime(order.created_at)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
