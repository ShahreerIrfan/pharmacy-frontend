'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, X, Eye } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { prescriptionAPI } from '@/lib/api';
import type { Prescription } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const STATUS_STYLES: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

export default function AdminPrescriptionsPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('pending');
    const [selected, setSelected] = useState<Prescription | null>(null);
    const [reviewNote, setReviewNote] = useState('');
    const [reviewing, setReviewing] = useState(false);

    useEffect(() => {
        if (!isAuthenticated || (user && !['admin', 'pharmacist'].includes(user.role))) { router.push('/login'); return; }
    }, [isAuthenticated, user]);

    useEffect(() => { load(); }, [statusFilter]);

    const load = async () => {
        setLoading(true);
        try {
            const params: Record<string, string> = {};
            if (statusFilter) params.status = statusFilter;
            const { data } = await prescriptionAPI.list(params);
            setPrescriptions(data.results);
        } finally { setLoading(false); }
    };

    const handleReview = async (status: 'approved' | 'rejected') => {
        if (!selected) return;
        setReviewing(true);
        try {
            await prescriptionAPI.review(selected.id, { status, review_note: reviewNote });
            toast.success(`Prescription ${status}`);
            setSelected(null);
            setReviewNote('');
            load();
        } catch { toast.error('Review failed'); }
        finally { setReviewing(false); }
    };

    const role = user?.role === 'pharmacist' ? 'pharmacist' : 'admin';

    return (
        <AdminLayout role={role}>
            <div className="space-y-5">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Prescriptions</h1>
                    <p className="text-gray-500 text-sm">Review and approve customer prescriptions</p>
                </div>

                {/* Status Tabs */}
                <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
                    {['pending', 'approved', 'rejected', ''].map(s => (
                        <button key={s || 'all'} onClick={() => setStatusFilter(s)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}>
                            {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
                    </div>
                ) : prescriptions.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                        <p className="text-gray-400">No prescriptions found</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {prescriptions.map(rx => (
                            <div key={rx.id} className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4">
                                {rx.image_url && (
                                    <img src={rx.image_url} alt="Prescription" className="w-20 h-20 rounded-lg object-cover bg-gray-50 flex-shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-medium text-gray-900">{rx.customer_name}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[rx.status]}`}>{rx.status}</span>
                                            </div>
                                            <p className="text-sm text-gray-500">{rx.customer_email} · {formatDateTime(rx.created_at)}</p>
                                            {rx.notes && <p className="text-sm text-gray-600 mt-1">{rx.notes}</p>}
                                            {rx.review_note && <p className="text-sm text-gray-500 italic mt-1">Review: {rx.review_note}</p>}
                                        </div>
                                        {rx.status === 'pending' && (
                                            <button onClick={() => { setSelected(rx); setReviewNote(''); }}
                                                className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg font-medium transition-colors flex-shrink-0">
                                                <Eye size={14} /> Review
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold">Review Prescription</h2>
                            <button onClick={() => setSelected(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            {selected.image_url && (
                                <img src={selected.image_url} alt="Prescription" className="w-full rounded-xl object-contain max-h-60 bg-gray-50" />
                            )}
                            <div>
                                <p className="text-sm font-medium text-gray-900">{selected.customer_name}</p>
                                <p className="text-xs text-gray-500">{selected.customer_email}</p>
                                {selected.notes && <p className="text-sm text-gray-600 mt-2">{selected.notes}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Review Note (optional)</label>
                                <textarea value={reviewNote} onChange={e => setReviewNote(e.target.value)} rows={3}
                                    placeholder="Add a note for the customer..."
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                            </div>
                            <div className="flex gap-3 pt-2 border-t border-gray-100">
                                <button onClick={() => handleReview('rejected')} disabled={reviewing}
                                    className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 disabled:opacity-60">
                                    <X size={14} /> Reject
                                </button>
                                <button onClick={() => handleReview('approved')} disabled={reviewing}
                                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-60">
                                    <CheckCircle size={14} /> Approve
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
