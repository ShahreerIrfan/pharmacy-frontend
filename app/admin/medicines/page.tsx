'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit2, Trash2, X, Loader2, AlertCircle } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { medicineAPI } from '@/lib/api';
import type { Medicine, Category, Brand } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function AdminMedicinesPage() {
    const { user, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Medicine | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);
    const [form, setForm] = useState<Record<string, string>>({});
    const [imageFile, setImageFile] = useState<File | null>(null);

    useEffect(() => {
        if (!isAuthenticated || (user && !['admin', 'pharmacist'].includes(user.role))) { router.push('/login'); return; }
        Promise.all([medicineAPI.getCategories(), medicineAPI.getBrands()]).then(([c, b]) => { setCategories(c.data); setBrands(b.data); });
    }, [isAuthenticated, user]);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, string | number> = { page };
            if (search) params.search = search;
            const { data } = await medicineAPI.manage(params);
            setMedicines(data.results);
            setTotalCount(data.count);
        } finally { setLoading(false); }
    }, [page, search]);

    useEffect(() => { load(); }, [load]);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', generic_name: '', description: '', price: '', strength: '', dosage_form: 'tablet', stock_quantity: '0', status: 'active', prescription_required: 'false', is_featured: 'false', manufacturer: '', sku: '' });
        setImageFile(null);
        setShowModal(true);
    };

    const openEdit = (med: Medicine) => {
        setEditing(med);
        setForm({
            name: med.name, generic_name: med.generic_name || '', description: med.description || '',
            price: med.price, discount_price: med.discount_price || '', strength: med.strength || '',
            dosage_form: med.dosage_form || 'tablet', stock_quantity: String(med.stock_quantity),
            status: med.status, prescription_required: String(med.prescription_required),
            is_featured: String(med.is_featured), manufacturer: med.manufacturer || '',
            sku: med.sku || '', category: med.category ? String(med.category) : '',
            brand: med.brand ? String(med.brand) : '', usage_instructions: med.usage_instructions || '',
            side_effects: med.side_effects || '', storage_instructions: med.storage_instructions || '',
        });
        setImageFile(null);
        setShowModal(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const fd = new FormData();
            Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
            if (imageFile) fd.append('image', imageFile);
            if (editing) {
                await medicineAPI.update(editing.id, fd);
                toast.success('Medicine updated');
            } else {
                await medicineAPI.create(fd);
                toast.success('Medicine created');
            }
            setShowModal(false);
            load();
        } catch (e: any) {
            toast.error(e?.response?.data?.name?.[0] || e?.response?.data?.error || 'Save failed');
        } finally { setSaving(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this medicine?')) return;
        setDeleting(id);
        try {
            await medicineAPI.delete(id);
            toast.success('Deleted');
            load();
        } catch { toast.error('Delete failed'); }
        finally { setDeleting(null); }
    };

    const totalPages = Math.ceil(totalCount / 20);

    return (
        <AdminLayout role={user?.role === 'pharmacist' ? 'pharmacist' : 'admin'}>
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Medicines</h1>
                        <p className="text-gray-500 text-sm">{totalCount} medicines total</p>
                    </div>
                    <button onClick={openCreate} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                        <Plus size={16} /> Add Medicine
                    </button>
                </div>

                {/* Search */}
                <div className="relative max-w-sm">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        placeholder="Search medicines..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Medicine', 'Category', 'Price', 'Stock', 'Status', 'Rx', 'Actions'].map(h => (
                                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    [...Array(8)].map((_, i) => (
                                        <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>
                                    ))
                                ) : medicines.map(med => (
                                    <tr key={med.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <img src={med.image_display} alt={med.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                                                <div>
                                                    <p className="font-medium text-gray-900 line-clamp-1">{med.name}</p>
                                                    <p className="text-xs text-gray-400">{med.dosage_form} · {med.strength}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{med.category_name || '—'}</td>
                                        <td className="px-4 py-3">
                                            <span className="font-medium">{formatCurrency(med.effective_price)}</span>
                                            {med.discount_price && <span className="text-xs text-gray-400 line-through ml-1">{formatCurrency(med.price)}</span>}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${med.is_out_of_stock ? 'bg-red-100 text-red-700' : med.is_low_stock ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                                                {med.stock_quantity}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${med.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                {med.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {med.prescription_required ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">Rx</span> : '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => openEdit(med)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                                    <Edit2 size={14} />
                                                </button>
                                                <button onClick={() => handleDelete(med.id)} disabled={deleting === med.id}
                                                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                    {deleting === med.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                                </button>
                                            </div>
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
                                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40">Prev</button>
                                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40">Next</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold">{editing ? 'Edit Medicine' : 'Add Medicine'}</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 grid grid-cols-2 gap-4">
                            {[
                                { key: 'name', label: 'Name *', required: true },
                                { key: 'generic_name', label: 'Generic Name' },
                                { key: 'manufacturer', label: 'Manufacturer' },
                                { key: 'sku', label: 'SKU' },
                                { key: 'price', label: 'Price (৳) *', type: 'number', required: true },
                                { key: 'discount_price', label: 'Discount Price (৳)', type: 'number' },
                                { key: 'stock_quantity', label: 'Stock Quantity *', type: 'number', required: true },
                                { key: 'strength', label: 'Strength' },
                            ].map(({ key, label, type = 'text', required }) => (
                                <div key={key}>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                                    <input type={type} value={form[key] || ''} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                        required={required} min={type === 'number' ? '0' : undefined}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            ))}

                            {/* Selects */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                                <select value={form.category || ''} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Select category</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Brand</label>
                                <select value={form.brand || ''} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Select brand</option>
                                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Dosage Form</label>
                                <select value={form.dosage_form || 'tablet'} onChange={e => setForm(f => ({ ...f, dosage_form: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    {['tablet', 'capsule', 'syrup', 'injection', 'cream', 'ointment', 'drops', 'inhaler', 'powder', 'gel'].map(d => (
                                        <option key={d} value={d} className="capitalize">{d}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                                <select value={form.status || 'active'} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    {['active', 'inactive', 'discontinued'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                                </select>
                            </div>

                            {/* Checkboxes */}
                            <div className="flex items-center gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.prescription_required === 'true'} className="w-4 h-4 text-blue-600 rounded"
                                        onChange={e => setForm(f => ({ ...f, prescription_required: String(e.target.checked) }))} />
                                    <span className="text-sm text-gray-700">Prescription Required</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.is_featured === 'true'} className="w-4 h-4 text-blue-600 rounded"
                                        onChange={e => setForm(f => ({ ...f, is_featured: String(e.target.checked) }))} />
                                    <span className="text-sm text-gray-700">Featured</span>
                                </label>
                            </div>

                            {/* Description full width */}
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                                <textarea value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                    rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                            </div>

                            {/* Image Upload */}
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-600 mb-1">Product Image</label>
                                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)}
                                    className="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                            </div>

                            <div className="col-span-2 flex justify-end gap-3 pt-2 border-t border-gray-100">
                                <button type="button" onClick={() => setShowModal(false)}
                                    className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                                <button type="submit" disabled={saving}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors">
                                    {saving && <Loader2 size={14} className="animate-spin" />}
                                    {saving ? 'Saving...' : editing ? 'Update Medicine' : 'Create Medicine'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
