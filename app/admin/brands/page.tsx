'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, X, Loader2, Trash2 } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { medicineAPI } from '@/lib/api';
import type { Brand } from '@/lib/types';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function AdminBrandsPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState<null | 'create' | Brand>(null);
    const [form, setForm] = useState({ name: '', country: '', description: '' });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);

    useEffect(() => {
        if (!isAuthenticated || (user && user.role !== 'admin')) { router.push('/login'); return; }
        load();
    }, [isAuthenticated, user]);

    const load = async () => {
        setLoading(true);
        try {
            const { data } = await medicineAPI.getBrands();
            setBrands(data.results || data);
        } finally { setLoading(false); }
    };

    const openCreate = () => { setForm({ name: '', country: '', description: '' }); setModal('create'); };
    const openEdit = (b: Brand) => { setForm({ name: b.name, country: b.country || '', description: b.description || '' }); setModal(b); };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (modal === 'create') {
                await medicineAPI.createBrand(form);
                toast.success('Brand created');
            } else {
                await medicineAPI.updateBrand((modal as Brand).id, form);
                toast.success('Brand updated');
            }
            setModal(null);
            load();
        } catch { toast.error('Save failed'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this brand?')) return;
        setDeleting(id);
        try {
            await medicineAPI.deleteBrand(id);
            toast.success('Brand deleted');
            load();
        } catch { toast.error('Delete failed'); }
        finally { setDeleting(null); }
    };

    return (
        <AdminLayout role="admin">
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Brands</h1>
                        <p className="text-gray-500 text-sm">{brands.length} brands</p>
                    </div>
                    <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">
                        <Plus size={16} /> Add Brand
                    </button>
                </div>

                {loading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {brands.map(brand => (
                            <div key={brand.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-start justify-between">
                                <div>
                                    <p className="font-semibold text-gray-900">{brand.name}</p>
                                    {brand.country && <p className="text-xs text-gray-500 mt-0.5">{brand.country}</p>}
                                    {brand.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{brand.description}</p>}
                                </div>
                                <div className="flex gap-1 ml-3">
                                    <button onClick={() => openEdit(brand)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700">
                                        <Edit2 size={14} />
                                    </button>
                                    <button onClick={() => handleDelete(brand.id)} disabled={deleting === brand.id}
                                        className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600">
                                        {deleting === brand.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold">{modal === 'create' ? 'Add Brand' : 'Edit Brand'}</h2>
                            <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            {[{ label: 'Name', key: 'name', required: true }, { label: 'Country', key: 'country' }, { label: 'Description', key: 'description' }].map(({ label, key, required }) => (
                                <div key={key}>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">{label}{required && ' *'}</label>
                                    {key === 'description' ? (
                                        <textarea rows={3} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                                    ) : (
                                        <input type="text" value={(form as any)[key]} required={required}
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
