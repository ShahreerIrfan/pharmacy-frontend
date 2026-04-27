'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, CheckCircle, Truck, Package } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { deliveryAPI, dashboardAPI } from '@/lib/api';
import type { Delivery } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const DELIVERY_STATUS_COLORS: Record<string, string> = {
    assigned: 'bg-blue-100 text-blue-800',
    picked_up: 'bg-indigo-100 text-indigo-800',
    in_transit: 'bg-yellow-100 text-yellow-800',
    delivered: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    returned: 'bg-gray-100 text-gray-800',
};

export default function DeliveryDashboardPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [dashStats, setDashStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<number | null>(null);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        if (user && user.role !== 'delivery') { router.push('/'); return; }
        Promise.all([deliveryAPI.list(), dashboardAPI.getDelivery()])
            .then(([d, stats]) => {
                setDeliveries(d.data.results);
                setDashStats(stats.data);
            })
            .catch(() => toast.error('Failed to load data'))
            .finally(() => setLoading(false));
    }, [isAuthenticated, user]);

    const handleStatusUpdate = async (id: number, status: string) => {
        setUpdating(id);
        try {
            await deliveryAPI.updateStatus(id, status);
            toast.success('Status updated');
            const { data } = await deliveryAPI.list();
            setDeliveries(data.results);
        } catch { toast.error('Update failed'); }
        finally { setUpdating(null); }
    };

    const NEXT_STATUS: Record<string, string | null> = {
        assigned: 'picked_up',
        picked_up: 'in_transit',
        in_transit: 'delivered',
        delivered: null,
        failed: null,
        returned: null,
    };

    if (loading) {
        return (
            <AdminLayout role="delivery">
                <div className="flex items-center justify-center h-64">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout role="delivery">
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Delivery Dashboard</h1>
                    <p className="text-gray-500 text-sm">Welcome, {user?.first_name}!</p>
                </div>

                {dashStats && (
                    <div className="grid sm:grid-cols-3 gap-4">
                        {[
                            { label: 'Assigned', value: dashStats.assigned_deliveries || 0, icon: Package, color: 'bg-blue-500' },
                            { label: 'In Transit', value: dashStats.in_transit_deliveries || 0, icon: Truck, color: 'bg-yellow-500' },
                            { label: 'Delivered Today', value: dashStats.delivered_today || 0, icon: CheckCircle, color: 'bg-green-500' },
                        ].map(({ label, value, icon: Icon, color }) => (
                            <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-xs text-gray-500 font-medium">{label}</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
                                    </div>
                                    <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                                        <Icon size={18} className="text-white" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div>
                    <h2 className="font-semibold text-gray-900 mb-4">My Assigned Deliveries</h2>
                    {deliveries.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                            <Truck size={40} className="text-gray-200 mx-auto mb-2" />
                            <p className="text-gray-500">No deliveries assigned yet</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {deliveries.map(delivery => (
                                <div key={delivery.id} className="bg-white rounded-xl border border-gray-200 p-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="font-semibold text-gray-900">#{delivery.order_number}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DELIVERY_STATUS_COLORS[delivery.status]}`}>
                                                    {delivery.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                            <p className="text-sm font-medium text-gray-700">{delivery.customer_name}</p>
                                            {delivery.customer_phone && (
                                                <p className="text-sm text-gray-500">{delivery.customer_phone}</p>
                                            )}
                                            <div className="flex items-start gap-1.5 mt-2">
                                                <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                                                <p className="text-sm text-gray-600">{delivery.order_address}</p>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">Total: <strong>{delivery.order_total}</strong></p>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            {delivery.tracking_number && (
                                                <p className="text-xs text-gray-400">Track: {delivery.tracking_number}</p>
                                            )}
                                            {NEXT_STATUS[delivery.status] && (
                                                <button
                                                    onClick={() => handleStatusUpdate(delivery.id, NEXT_STATUS[delivery.status]!)}
                                                    disabled={updating === delivery.id}
                                                    className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg font-medium hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
                                                >
                                                    {updating === delivery.id ? 'Updating...' : `Mark ${NEXT_STATUS[delivery.status]?.replace('_', ' ')}`}
                                                </button>
                                            )}
                                            {delivery.status !== 'delivered' && delivery.status !== 'returned' && (
                                                <button onClick={() => handleStatusUpdate(delivery.id, 'failed')}
                                                    disabled={updating === delivery.id}
                                                    className="px-3 py-1.5 border border-red-200 text-red-600 text-xs rounded-lg font-medium hover:bg-red-50 disabled:opacity-60">
                                                    Mark Failed
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    {delivery.estimated_date && (
                                        <p className="text-xs text-gray-400 mt-3">Est. delivery: {formatDateTime(delivery.estimated_date)}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
