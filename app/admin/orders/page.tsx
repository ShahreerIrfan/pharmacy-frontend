'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, X, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { orderAPI } from '@/lib/api';
import type { Order } from '@/lib/types';
import { formatCurrency, formatDateTime, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const NEXT_STATUSES: Record<string, string[]> = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['packed', 'cancelled'],
    packed: ['shipped'],
    shipped: ['out_for_delivery'],
    out_for_delivery: ['delivered'],
    delivered: ['returned'],
    cancelled: [],
    returned: [],
};

export default function AdminOrdersPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [statusNote, setStatusNote] = useState('');
    const [newStatus, setNewStatus] = useState('');

    useEffect(() => {
        if (!isAuthenticated || (user && !['admin', 'pharmacist'].includes(user.role))) { router.push('/login'); return; }
    }, [isAuthenticated, user]);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, string> = {};
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            params.page = String(page);
            const { data } = await orderAPI.list(params);
            setOrders(data.results);
            setTotalCount(data.count);
        } finally { setLoading(false); }
    }, [page, search, statusFilter]);

    useEffect(() => { load(); }, [load]);

    const handleStatusUpdate = async () => {
        if (!selectedOrder || !newStatus) return;
        setUpdatingStatus(true);
        try {
            await orderAPI.updateStatus(selectedOrder.id, newStatus, statusNote);
            toast.success('Status updated');
            setSelectedOrder(null);
            setStatusNote('');
            setNewStatus('');
            load();
        } catch (e: any) {
            toast.error(e?.response?.data?.error || 'Update failed');
        } finally { setUpdatingStatus(false); }
    };

    const role = user?.role === 'pharmacist' ? 'pharmacist' : 'admin';
    const totalPages = Math.ceil(totalCount / 20);

    return (
        <AdminLayout role={role}>
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
                        <p className="text-gray-500 text-sm">{totalCount} total orders</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex gap-3 flex-wrap">
                    <div className="relative flex-1 min-w-[200px] max-w-sm">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                            placeholder="Search order #, customer..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                        className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">All Statuses</option>
                        {Object.entries(ORDER_STATUS_LABELS).map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
                    </select>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Order', 'Customer', 'Status', 'Payment', 'Total', 'Date', 'Action'].map(h => (
                                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    [...Array(8)].map((_, i) => (
                                        <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>
                                    ))
                                ) : orders.map(order => (
                                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 font-medium text-gray-900">#{order.order_number}</td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-900">{order.customer_name}</p>
                                            <p className="text-xs text-gray-500">{order.customer_email}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                                                {ORDER_STATUS_LABELS[order.status]}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600 capitalize">{order.payment_method.replace('_', ' ')}</td>
                                        <td className="px-4 py-3 font-semibold">{formatCurrency(order.total)}</td>
                                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDateTime(order.created_at)}</td>
                                        <td className="px-4 py-3">
                                            {NEXT_STATUSES[order.status]?.length > 0 && (
                                                <button onClick={() => { setSelectedOrder(order); setNewStatus(NEXT_STATUSES[order.status][0]); setStatusNote(''); }}
                                                    className="flex items-center gap-1 text-xs px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg font-medium transition-colors">
                                                    Update <ChevronDown size={12} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                            <div className="flex gap-2">
                                <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40">Prev</button>
                                <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}
                                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40">Next</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Status Update Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold">Update Order Status</h2>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Order <strong>#{selectedOrder.order_number}</strong></p>
                                <p className="text-sm text-gray-600">Current status: <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ORDER_STATUS_COLORS[selectedOrder.status]}`}>{ORDER_STATUS_LABELS[selectedOrder.status]}</span></p>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">New Status *</label>
                                <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    {NEXT_STATUSES[selectedOrder.status]?.map(s => (
                                        <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Note (optional)</label>
                                <textarea value={statusNote} onChange={e => setStatusNote(e.target.value)} rows={3}
                                    placeholder="Add a note for this status change..."
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                            </div>
                            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                                <button onClick={() => setSelectedOrder(null)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                                <button onClick={handleStatusUpdate} disabled={updatingStatus || !newStatus}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                                    {updatingStatus && <Loader2 size={14} className="animate-spin" />}
                                    Update Status
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
