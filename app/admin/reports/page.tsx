'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart2, TrendingUp, Package, Users } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { reportAPI } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function AdminReportsPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [salesData, setSalesData] = useState<any>(null);
    const [inventoryData, setInventoryData] = useState<any>(null);
    const [customerData, setCustomerData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [days, setDays] = useState(30);

    useEffect(() => {
        if (!isAuthenticated || (user && user.role !== 'admin')) { router.push('/login'); return; }
        loadAll();
    }, [isAuthenticated, user]);

    useEffect(() => { loadSales(); }, [days]);

    const loadAll = async () => {
        setLoading(true);
        try {
            const [s, inv, c] = await Promise.all([reportAPI.getSales(days), reportAPI.getInventory(), reportAPI.getCustomers()]);
            setSalesData(s.data);
            setInventoryData(inv.data);
            setCustomerData(c.data);
        } catch { toast.error('Failed to load reports'); }
        finally { setLoading(false); }
    };

    const loadSales = async () => {
        try {
            const { data } = await reportAPI.getSales(days);
            setSalesData(data);
        } catch { }
    };

    if (loading) {
        return (
            <AdminLayout role="admin">
                <div className="flex items-center justify-center h-64">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout role="admin">
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
                    <p className="text-gray-500 text-sm">Business insights and performance metrics</p>
                </div>

                {/* Summary Cards */}
                {salesData && (
                    <div className="grid sm:grid-cols-3 gap-4">
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <TrendingUp size={16} className="text-blue-600" />
                                </div>
                                <span className="text-sm text-gray-500 font-medium">Total Revenue</span>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{formatCurrency(salesData.total_revenue || 0)}</p>
                            <p className="text-xs text-gray-400 mt-1">Last {days} days</p>
                        </div>
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                                    <BarChart2 size={16} className="text-green-600" />
                                </div>
                                <span className="text-sm text-gray-500 font-medium">Total Orders</span>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{salesData.total_orders || 0}</p>
                            <p className="text-xs text-gray-400 mt-1">Last {days} days</p>
                        </div>
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
                                    <TrendingUp size={16} className="text-purple-600" />
                                </div>
                                <span className="text-sm text-gray-500 font-medium">Avg Order Value</span>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{formatCurrency(salesData.avg_order_value || 0)}</p>
                            <p className="text-xs text-gray-400 mt-1">Last {days} days</p>
                        </div>
                    </div>
                )}

                {/* Sales Chart */}
                {salesData?.daily_sales && (
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-900">Daily Sales</h2>
                            <div className="flex gap-1">
                                {[7, 30, 90].map(d => (
                                    <button key={d} onClick={() => setDays(d)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${days === d ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                        {d}d
                                    </button>
                                ))}
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={250}>
                            <AreaChart data={salesData.daily_sales}>
                                <defs>
                                    <linearGradient id="colRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d?.slice(5)} />
                                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `৳${(v / 1000).toFixed(0)}k`} />
                                <Tooltip formatter={(v: number) => [`৳${v.toLocaleString()}`, 'Revenue']} />
                                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#colRev)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}

                <div className="grid lg:grid-cols-2 gap-5">
                    {/* Inventory */}
                    {inventoryData && (
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                                <Package size={16} className="text-blue-600" /> Inventory Summary
                            </h2>
                            <div className="space-y-3">
                                {[
                                    { label: 'Total Medicines', value: inventoryData.total_medicines },
                                    { label: 'Active', value: inventoryData.active_medicines, color: 'text-green-600' },
                                    { label: 'Low Stock', value: inventoryData.low_stock, color: 'text-orange-600' },
                                    { label: 'Out of Stock', value: inventoryData.out_of_stock, color: 'text-red-600' },
                                    { label: 'Near Expiry', value: inventoryData.near_expiry, color: 'text-yellow-600' },
                                    { label: 'Expired', value: inventoryData.expired, color: 'text-red-700' },
                                ].map(({ label, value, color }) => (
                                    <div key={label} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                                        <span className="text-sm text-gray-600">{label}</span>
                                        <span className={`font-semibold text-sm ${color || 'text-gray-900'}`}>{value ?? '—'}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Top Customers */}
                    {customerData?.top_customers && (
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                                <Users size={16} className="text-blue-600" /> Top Customers
                            </h2>
                            <div className="space-y-3">
                                {customerData.top_customers.map((c: any, i: number) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xs flex-shrink-0">
                                            {c.first_name?.[0]}{c.last_name?.[0]}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900">{c.first_name} {c.last_name}</p>
                                            <p className="text-xs text-gray-500">{c.order_count} orders</p>
                                        </div>
                                        <span className="text-sm font-semibold text-gray-900">{formatCurrency(c.total_spent)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
