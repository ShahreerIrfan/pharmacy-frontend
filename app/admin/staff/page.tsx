'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Users, Shield } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { authAPI } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';

const ROLE_COLORS: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-800',
    pharmacist: 'bg-blue-100 text-blue-800',
    delivery: 'bg-green-100 text-green-800',
};

export default function AdminStaffPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [staff, setStaff] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!isAuthenticated || (user && user.role !== 'admin')) { router.push('/login'); return; }
        load();
    }, [isAuthenticated, user]);

    useEffect(() => { load(); }, [search]);

    const load = async () => {
        setLoading(true);
        try {
            const params: Record<string, string> = {};
            if (search) params.search = search;
            const [admins, pharmacists, delivery] = await Promise.all([
                authAPI.getUsers({ role: 'admin', ...params }),
                authAPI.getUsers({ role: 'pharmacist', ...params }),
                authAPI.getUsers({ role: 'delivery', ...params }),
            ]);
            setStaff([
                ...admins.data.results,
                ...pharmacists.data.results,
                ...delivery.data.results,
            ]);
        } finally { setLoading(false); }
    };

    return (
        <AdminLayout role="admin">
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Staff Members</h1>
                        <p className="text-gray-500 text-sm">{staff.length} staff users</p>
                    </div>
                </div>

                <div className="relative max-w-sm">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search staff..."
                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Staff', 'Email', 'Role', 'Phone', 'Joined', 'Active'].map(h => (
                                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    [...Array(5)].map((_, i) => (
                                        <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>
                                    ))
                                ) : staff.map(s => (
                                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-semibold text-xs">
                                                    {s.first_name?.[0]}{s.last_name?.[0]}
                                                </div>
                                                <span className="font-medium text-gray-900">{s.first_name} {s.last_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{s.email}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${ROLE_COLORS[s.role] || 'bg-gray-100 text-gray-700'}`}>{s.role}</span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{s.phone || '—'}</td>
                                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDateTime(s.date_joined)}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                {s.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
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
