'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, X, Loader2, Trash2, Building2 } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { medicineAPI } from '@/lib/api';
import type { Supplier } from '@/lib/types';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const EMPTY = { name: '', contact_person: '', phone: '', email: '', address: '' };

export default function AdminSuppliersPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState<null | 'create' | Supplier>(null);
    const [form, setForm] = useState({ ...EMPTY });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);

    useEffect(() => {
        if (!isAuthenticated || (user && user.role !== 'admin')) { router.push('/login'); return; }
        load();
    }, [isAuthenticated, user]);

    const load = async () => {
        setLoading(true);
        try {
            const { data } = await medicineAPI.getSuppliers();
            setSuppliers(data.results || data);
        } finally { setLoading(false); }
    };

    const openCreate = () => { setForm({ ...EMPTY }); setModal('create'); };
    const openEdit = (s: Supplier) => {
        setForm({ name: s.name, contact_person: s.contact_person || '', phone: s.phone || '', email: s.email || '', address: s.address || '' });
        setModal(s);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (modal === 'create') {
                await medicineAPI.createSupplier(form);
                toast.success('Supplier created');
            } else {
                await medicineAPI.updateSupplier((modal as Supplier).id, form);
                toast.success('Supplier updated');
            }
            setModal(null);
            load();
        } catch { toast.error('Save failed'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this supplier?')) return;
        setDeleting(id);
        try {
            await medicineAPI.deleteSupplier(id);
            toast.success('Supplier deleted');
            load();
        } catch { toast.error('Delete failed'); }
        finally { setDeleting(null); }
    };

    const FIELDS = [
        { label: 'Company Name', key: 'name', required: true },
        { label: 'Contact Person', key: 'contact_person' },
        { label: 'Phone', key: 'phone' },
        { label: 'Email', key: 'email', type: 'email' },
        { label: 'Address', key: 'address', textarea: true },
    ];

    return (
        <AdminLayout role="admin">
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
                        <p className="text-gray-500 text-sm">{suppliers.length} suppliers</p>
                    </div>
                    <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">
                        <Plus size={16} /> Add Supplier
                    </button>
                </div>

                {loading ? (
                    <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}</div>
                ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                        {suppliers.map(s => (
                            <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                                    <Building2 size={18} className="text-blue-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-900">{s.name}</p>
                                    {s.contact_person && <p className="text-sm text-gray-600">{s.contact_person}</p>}
                                    <div className="flex flex-wrap gap-x-4 mt-1">
                                        {s.phone && <p className="text-xs text-gray-500">{s.phone}</p>}
                                        {s.email && <p className="text-xs text-gray-500">{s.email}</p>}
                                    </div>
                                    {s.address && <p className="text-xs text-gray-400 mt-1 line-clamp-1">{s.address}</p>}
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => openEdit(s)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700"><Edit2 size={14} /></button>
                                    <button onClick={() => handleDelete(s.id)} disabled={deleting === s.id}
                                        className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600">
                                        {deleting === s.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold">{modal === 'create' ? 'Add Supplier' : 'Edit Supplier'}</h2>
                            <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            {FIELDS.map(({ label, key, required, type, textarea }) => (
                                <div key={key}>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">{label}{required && ' *'}</label>
                                    {textarea ? (
                                        <textarea rows={3} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                                    ) : (
                                        <input type={type || 'text'} value={(form as any)[key]} required={required}
                                            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    )}
                                </div>
                            ))}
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
