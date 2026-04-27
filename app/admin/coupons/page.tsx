'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, X, Loader2, Trash2, Tag } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { orderAPI } from '@/lib/api';
import type { Coupon } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const EMPTY = { code: '', discount_type: 'percentage', discount_value: '', min_order_amount: '', max_discount_amount: '', valid_from: '', valid_until: '', usage_limit: '', is_active: true };

export default function AdminCouponsPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState<null | 'create' | Coupon>(null);
    const [form, setForm] = useState<any>({ ...EMPTY });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);

    useEffect(() => {
        if (!isAuthenticated || (user && user.role !== 'admin')) { router.push('/login'); return; }
        load();
    }, [isAuthenticated, user]);

    const load = async () => {
        setLoading(true);
        try {
            const { data } = await orderAPI.getCoupons();
            setCoupons(data.results || data);
        } finally { setLoading(false); }
    };

    const openCreate = () => { setForm({ ...EMPTY }); setModal('create'); };
    const openEdit = (c: Coupon) => {
        setForm({
            code: c.code, discount_type: c.discount_type, discount_value: c.discount_value,
            min_order_amount: c.min_order_amount || '', max_discount_amount: c.max_discount_amount || '',
            valid_from: c.valid_from?.slice(0, 10) || '', valid_until: c.valid_until?.slice(0, 10) || '',
            usage_limit: c.usage_limit || '', is_active: c.is_active,
        });
        setModal(c);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                discount_value: Number(form.discount_value),
                min_order_amount: form.min_order_amount ? Number(form.min_order_amount) : null,
                max_discount_amount: form.max_discount_amount ? Number(form.max_discount_amount) : null,
                usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
            };
            if (modal === 'create') {
                await orderAPI.createCoupon(payload);
                toast.success('Coupon created');
            } else {
                await orderAPI.updateCoupon((modal as Coupon).id, payload);
                toast.success('Coupon updated');
            }
            setModal(null);
            load();
        } catch (e: any) {
            toast.error(e?.response?.data?.code?.[0] || 'Save failed');
        }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this coupon?')) return;
        setDeleting(id);
        try {
            await orderAPI.deleteCoupon(id);
            toast.success('Coupon deleted');
            load();
        } catch { toast.error('Delete failed'); }
        finally { setDeleting(null); }
    };

    return (
        <AdminLayout role="admin">
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
                        <p className="text-gray-500 text-sm">{coupons.length} coupons</p>
                    </div>
                    <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">
                        <Plus size={16} /> Add Coupon
                    </button>
                </div>

                {loading ? (
                    <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}</div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {['Code', 'Type', 'Value', 'Min Order', 'Valid Until', 'Usage', 'Status', 'Actions'].map(h => (
                                            <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {coupons.map(c => (
                                        <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3">
                                                <span className="font-mono font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-xs">{c.code}</span>
                                            </td>
                                            <td className="px-4 py-3 capitalize text-gray-600">{c.discount_type.replace('_', ' ')}</td>
                                            <td className="px-4 py-3 font-semibold">{c.discount_type === 'percentage' ? `${c.discount_value}%` : formatCurrency(c.discount_value)}</td>
                                            <td className="px-4 py-3 text-gray-600">{c.min_order_amount ? formatCurrency(c.min_order_amount) : '—'}</td>
                                            <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{c.valid_until ? formatDate(c.valid_until) : '—'}</td>
                                            <td className="px-4 py-3 text-gray-600">{c.used_count}{c.usage_limit ? ` / ${c.usage_limit}` : ''}</td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                    {c.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-1">
                                                    <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700"><Edit2 size={13} /></button>
                                                    <button onClick={() => handleDelete(c.id)} disabled={deleting === c.id}
                                                        className="p-1.5 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600">
                                                        {deleting === c.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold">{modal === 'create' ? 'Add Coupon' : 'Edit Coupon'}</h2>
                            <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Code *</label>
                                <input type="text" value={form.code} required onChange={e => setForm((f: any) => ({ ...f, code: e.target.value.toUpperCase() }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Discount Type *</label>
                                <select value={form.discount_type} onChange={e => setForm((f: any) => ({ ...f, discount_type: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="percentage">Percentage</option>
                                    <option value="fixed">Fixed Amount</option>
                                </select>
                            </div>
                            {[
                                { label: 'Discount Value *', key: 'discount_value', required: true },
                                { label: 'Min Order Amount', key: 'min_order_amount' },
                                { label: 'Max Discount Amount', key: 'max_discount_amount' },
                                { label: 'Usage Limit', key: 'usage_limit' },
                            ].map(({ label, key, required }) => (
                                <div key={key}>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                                    <input type="number" min="0" value={form[key]} required={required}
                                        onChange={e => setForm((f: any) => ({ ...f, [key]: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            ))}
                            <div className="grid grid-cols-2 gap-4">
                                {[{ label: 'Valid From', key: 'valid_from' }, { label: 'Valid Until', key: 'valid_until' }].map(({ label, key }) => (
                                    <div key={key}>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                                        <input type="date" value={form[key]} onChange={e => setForm((f: any) => ({ ...f, [key]: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                ))}
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={form.is_active} onChange={e => setForm((f: any) => ({ ...f, is_active: e.target.checked }))}
                                    className="w-4 h-4 text-blue-600 rounded border-gray-300" />
                                <span className="text-sm text-gray-700">Active</span>
                            </label>
                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setModal(null)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                                <button type="submit" disabled={saving}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                                    {saving && <Loader2 size={14} className="animate-spin" />} Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
