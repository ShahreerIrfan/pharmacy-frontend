'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, FileText, Boxes, ShoppingCart, CheckCircle, Clock } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { orderAPI, prescriptionAPI, inventoryAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function PharmacistDashboardPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [stats, setStats] = useState({ pendingOrders: 0, pendingPrescriptions: 0, lowStock: 0, processingOrders: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        if (user && user.role !== 'pharmacist') { router.push('/'); return; }
        Promise.all([
            orderAPI.list({ status: 'pending' }),
            prescriptionAPI.list({ status: 'pending' }),
            inventoryAPI.getLowStock(),
            orderAPI.list({ status: 'processing' }),
        ]).then(([orders, rxs, lowStock, processing]) => {
            setStats({
                pendingOrders: orders.data.count,
                pendingPrescriptions: rxs.data.count,
                lowStock: (lowStock.data.results || lowStock.data).length,
                processingOrders: processing.data.count,
            });
        }).catch(() => toast.error('Failed to load stats')).finally(() => setLoading(false));
    }, [isAuthenticated, user]);

    if (loading) {
        return (
            <AdminLayout role="pharmacist">
                <div className="flex items-center justify-center h-64">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout role="pharmacist">
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Pharmacist Dashboard</h1>
                    <p className="text-gray-500 text-sm mt-1">Welcome, {user?.first_name}!</p>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Pending Orders', value: stats.pendingOrders, icon: ShoppingCart, color: 'bg-yellow-500', href: '/pharmacist/orders' },
                        { label: 'Processing Orders', value: stats.processingOrders, icon: Package, color: 'bg-blue-500', href: '/pharmacist/orders' },
                        { label: 'Pending Prescriptions', value: stats.pendingPrescriptions, icon: FileText, color: 'bg-orange-500', href: '/pharmacist/prescriptions' },
                        { label: 'Low Stock Alerts', value: stats.lowStock, icon: Boxes, color: 'bg-red-500', href: '/pharmacist/inventory' },
                    ].map(({ label, value, icon: Icon, color, href }) => (
                        <a key={label} href={href} className="bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-200 hover:shadow-sm transition-all block">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs text-gray-500 font-medium">{label}</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
                                </div>
                                <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                                    <Icon size={18} className="text-white" />
                                </div>
                            </div>
                        </a>
                    ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    {[
                        { icon: FileText, label: 'Review Prescriptions', desc: 'Approve or reject pending prescriptions', href: '/pharmacist/prescriptions', color: 'text-orange-600 bg-orange-100' },
                        { icon: Boxes, label: 'Manage Inventory', desc: 'Check stock levels and add batches', href: '/pharmacist/inventory', color: 'text-blue-600 bg-blue-100' },
                        { icon: ShoppingCart, label: 'Process Orders', desc: 'Update order status and processing', href: '/pharmacist/orders', color: 'text-green-600 bg-green-100' },
                        { icon: Package, label: 'Medicines Catalog', desc: 'View and manage medicine listings', href: '/pharmacist/medicines', color: 'text-purple-600 bg-purple-100' },
                    ].map(({ icon: Icon, label, desc, href, color }) => (
                        <a key={label} href={href}
                            className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4 hover:border-blue-200 hover:shadow-sm transition-all">
                            <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">{label}</p>
                                <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
