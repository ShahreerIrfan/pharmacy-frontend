'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Edit2, X, Loader2, Plus } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { authAPI } from '@/lib/api';
import type { User } from '@/lib/types';
import { formatDateTime, formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';

export default function AdminCustomersPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!isAuthenticated || (user && user.role !== 'admin')) { router.push('/login'); return; }
    }, [isAuthenticated, user]);

    useEffect(() => { load(); }, [page, search]);

    const load = async () => {
        setLoading(true);
        try {
            const params: Record<string, string> = { role: 'customer' };
            if (search) params.search = search;
            params.page = String(page);
            const { data } = await authAPI.getUsers(params);
            setCustomers(data.results);
            setTotalCount(data.count);
        } finally { setLoading(false); }
    };

    const totalPages = Math.ceil(totalCount / 20);

    return (
        <AdminLayout role="admin">
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
                        <p className="text-gray-500 text-sm">{totalCount} registered customers</p>
                    </div>
                </div>

                <div className="relative max-w-sm">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                        placeholder="Search customers..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Name', 'Email', 'Phone', 'Joined', 'Orders', 'Total Spent'].map(h => (
                                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    [...Array(8)].map((_, i) => (
                                        <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>
                                    ))
                                ) : customers.map(c => (
                                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-xs">
                                                    {c.first_name?.[0]}{c.last_name?.[0]}
                                                </div>
                                                <span className="font-medium text-gray-900">{c.first_name} {c.last_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{c.email}</td>
                                        <td className="px-4 py-3 text-gray-600">{c.phone || '—'}</td>
                                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDateTime(c.date_joined)}</td>
                                        <td className="px-4 py-3">
                                            <span className="font-medium text-gray-900">{c.profile?.total_orders ?? 0}</span>
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-gray-900">
                                            {c.profile?.total_spent ? formatCurrency(c.profile.total_spent) : '৳0'}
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
        </AdminLayout>
    );
}
