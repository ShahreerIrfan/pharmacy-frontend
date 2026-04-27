'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, AlertTriangle, X, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { inventoryAPI, medicineAPI } from '@/lib/api';
import type { InventoryBatch, Medicine } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const TABS = [
    { id: 'batches', label: 'All Batches' },
    { id: 'low_stock', label: 'Low Stock' },
    { id: 'out_of_stock', label: 'Out of Stock' },
    { id: 'near_expiry', label: 'Near Expiry' },
    { id: 'expired', label: 'Expired' },
];

const TX_TYPES = [
    { value: 'stock_in', label: 'Stock In' },
    { value: 'stock_out', label: 'Stock Out' },
    { value: 'adjustment', label: 'Adjustment' },
    { value: 'return', label: 'Return' },
    { value: 'expired', label: 'Expired' },
];

export default function AdminInventoryPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [tab, setTab] = useState('batches');
    const [batches, setBatches] = useState<InventoryBatch[]>([]);
    const [alertMeds, setAlertMeds] = useState<Medicine[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [form, setForm] = useState<Record<string, string>>({ medicine: '', transaction_type: 'stock_in', quantity: '', batch_number: '', notes: '' });

    useEffect(() => {
        if (!isAuthenticated || (user && !['admin', 'pharmacist'].includes(user.role))) { router.push('/login'); return; }
        medicineAPI.manage({ page_size: '200' }).then(r => setMedicines(r.data.results));
    }, [isAuthenticated, user]);

    useEffect(() => {
        loadData();
    }, [tab]);

    const loadData = async () => {
        setLoading(true);
        try {
            if (tab === 'batches') {
                const { data } = await inventoryAPI.getBatches();
                setBatches(data.results);
            } else {
                const calls: Record<string, () => Promise<any>> = {
                    low_stock: inventoryAPI.getLowStock,
                    out_of_stock: inventoryAPI.getOutOfStock,
                    near_expiry: inventoryAPI.getNearExpiry,
                    expired: inventoryAPI.getExpired,
                };
                const { data } = await calls[tab]();
                setAlertMeds(data.results || data);
            }
        } catch { toast.error('Failed to load data'); }
        finally { setLoading(false); }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await inventoryAPI.createBatch({
                medicine: Number(form.medicine),
                transaction_type: form.transaction_type,
                quantity: Number(form.quantity),
                batch_number: form.batch_number || undefined,
                notes: form.notes || undefined,
                expiry_date: form.expiry_date || undefined,
                purchase_price: form.purchase_price || undefined,
            } as any);
            toast.success('Inventory record created');
            setShowModal(false);
            if (tab === 'batches') loadData();
        } catch (e: any) {
            toast.error(e?.response?.data?.error || 'Save failed');
        } finally { setSaving(false); }
    };

    const role = user?.role === 'pharmacist' ? 'pharmacist' : 'admin';

    return (
        <AdminLayout role={role}>
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
                        <p className="text-gray-500 text-sm">Manage stock levels and batches</p>
                    </div>
                    <button onClick={() => { setForm({ medicine: '', transaction_type: 'stock_in', quantity: '', batch_number: '', notes: '' }); setShowModal(true); }}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                        <Plus size={16} /> Add Transaction
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
                    {TABS.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${tab === t.id ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}>
                            {t.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="bg-white rounded-xl border border-gray-200 p-8 flex justify-center">
                        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : tab === 'batches' ? (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {['Medicine', 'Type', 'Qty', 'Batch #', 'Expiry', 'Purchase Price', 'Created'].map(h => (
                                            <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {batches.map(b => (
                                        <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3 font-medium text-gray-900">{b.medicine_name}</td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${b.transaction_type === 'stock_in' ? 'bg-green-100 text-green-700' : b.transaction_type === 'stock_out' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {b.transaction_type.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-semibold">{b.quantity}</td>
                                            <td className="px-4 py-3 text-gray-600">{b.batch_number || '—'}</td>
                                            <td className="px-4 py-3 text-gray-600">{b.expiry_date ? formatDate(b.expiry_date) : '—'}</td>
                                            <td className="px-4 py-3 text-gray-600">{b.purchase_price ? `৳${b.purchase_price}` : '—'}</td>
                                            <td className="px-4 py-3 text-gray-500">{formatDate(b.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {alertMeds.map((med: Medicine) => (
                            <div key={med.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                                    <AlertTriangle size={18} className="text-orange-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 line-clamp-1">{med.name}</p>
                                    <p className="text-sm text-gray-500">{med.dosage_form} · {med.strength}</p>
                                    <p className="text-sm font-medium mt-1">
                                        {tab === 'near_expiry' || tab === 'expired'
                                            ? `Expires: ${med.expiry_date ? formatDate(med.expiry_date) : 'N/A'}`
                                            : `Stock: ${med.stock_quantity}`}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {alertMeds.length === 0 && (
                            <div className="col-span-3 text-center py-12 text-gray-400">No items to show</div>
                        )}
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold">Add Inventory Transaction</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Medicine *</label>
                                <select required value={form.medicine} onChange={e => setForm(f => ({ ...f, medicine: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Select medicine</option>
                                    {medicines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Transaction Type *</label>
                                <select required value={form.transaction_type} onChange={e => setForm(f => ({ ...f, transaction_type: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    {TX_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Quantity *</label>
                                <input type="number" required min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Batch Number</label>
                                <input type="text" value={form.batch_number} onChange={e => setForm(f => ({ ...f, batch_number: e.target.value }))}
                                    placeholder="e.g. BATCH-001" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Expiry Date</label>
                                <input type="date" value={form.expiry_date || ''} onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Purchase Price (৳)</label>
                                <input type="number" step="0.01" min="0" value={form.purchase_price || ''} onChange={e => setForm(f => ({ ...f, purchase_price: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                                <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                            </div>
                            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                                <button type="button" onClick={() => setShowModal(false)}
                                    className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                                <button type="submit" disabled={saving}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                                    {saving && <Loader2 size={14} className="animate-spin" />}
                                    {saving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
