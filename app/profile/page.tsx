'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Plus, Trash2, MapPin } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { authAPI } from '@/lib/api';
import type { Address } from '@/lib/types';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function ProfilePage() {
    const { user, isAuthenticated, updateUser, loadUser } = useAuthStore();
    const router = useRouter();
    const [tab, setTab] = useState<'profile' | 'addresses' | 'password'>('profile');
    const [profile, setProfile] = useState({ first_name: '', last_name: '', phone: '' });
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [addrForm, setAddrForm] = useState({ label: 'Home', address_line_1: '', address_line_2: '', city: '', state: '', postal_code: '', country: 'Bangladesh', is_default: false });
    const [addingAddr, setAddingAddr] = useState(false);
    const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm_password: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        if (user) {
            setProfile({ first_name: user.first_name, last_name: user.last_name, phone: user.phone || '' });
            loadAddresses();
        }
    }, [isAuthenticated, user]);

    const loadAddresses = async () => {
        try {
            const { data } = await authAPI.getAddresses();
            setAddresses(data.results || data);
        } catch { }
    };

    const handleProfileSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await authAPI.updateProfile(profile);
            updateUser(data);
            toast.success('Profile updated');
        } catch { toast.error('Update failed'); }
        finally { setSaving(false); }
    };

    const handleAddAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await authAPI.createAddress(addrForm);
            toast.success('Address added');
            setAddingAddr(false);
            setAddrForm({ label: 'Home', address_line_1: '', address_line_2: '', city: '', state: '', postal_code: '', country: 'Bangladesh', is_default: false });
            loadAddresses();
        } catch { toast.error('Failed to add address'); }
        finally { setSaving(false); }
    };

    const handleDeleteAddress = async (id: number) => {
        if (!confirm('Delete this address?')) return;
        try {
            await authAPI.deleteAddress(id);
            toast.success('Address removed');
            loadAddresses();
        } catch { toast.error('Delete failed'); }
    };

    const handleSetDefault = async (id: number) => {
        try {
            await authAPI.updateAddress(id, { is_default: true });
            loadAddresses();
        } catch { toast.error('Failed'); }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwords.new_password !== passwords.confirm_password) { toast.error('Passwords do not match'); return; }
        setSaving(true);
        try {
            await authAPI.changePassword({ old_password: passwords.current_password, new_password: passwords.new_password, confirm_password: passwords.confirm_password });
            toast.success('Password changed');
            setPasswords({ current_password: '', new_password: '', confirm_password: '' });
        } catch (e: any) { toast.error(e?.response?.data?.current_password?.[0] || 'Change failed'); }
        finally { setSaving(false); }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="max-w-3xl mx-auto px-4 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">My Account</h1>

                {/* Tabs */}
                <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit mb-6">
                    {(['profile', 'addresses', 'password'] as const).map(t => (
                        <button key={t} onClick={() => setTab(t)}
                            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}>
                            {t}
                        </button>
                    ))}
                </div>

                {/* Profile Tab */}
                {tab === 'profile' && (
                    <form onSubmit={handleProfileSave} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                        <h2 className="font-semibold text-gray-900">Personal Information</h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            {[{ label: 'First Name', key: 'first_name', required: true }, { label: 'Last Name', key: 'last_name', required: true }].map(({ label, key, required }) => (
                                <div key={key}>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">{label}{required && ' *'}</label>
                                    <input type="text" value={(profile as any)[key]} required={required}
                                        onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            ))}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                            <input type="email" value={user?.email} disabled className="w-full border border-gray-100 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                            <input type="tel" value={profile.phone}
                                onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <button type="submit" disabled={saving}
                            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save Changes
                        </button>
                    </form>
                )}

                {/* Addresses Tab */}
                {tab === 'addresses' && (
                    <div className="space-y-4">
                        {addresses.map(addr => (
                            <div key={addr.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <MapPin size={14} className="text-blue-600" />
                                            <span className="font-medium text-gray-900">{addr.label}</span>
                                            {addr.is_default && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Default</span>}
                                        </div>
                                        <p className="text-sm text-gray-600">{addr.address_line_1}{addr.address_line_2 && `, ${addr.address_line_2}`}</p>
                                        <p className="text-sm text-gray-600">{addr.city}, {addr.state} {addr.postal_code}</p>
                                        <p className="text-sm text-gray-500">{addr.country}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {!addr.is_default && (
                                            <button onClick={() => handleSetDefault(addr.id)}
                                                className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">Set Default</button>
                                        )}
                                        <button onClick={() => handleDeleteAddress(addr.id)}
                                            className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600"><Trash2 size={14} /></button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {addingAddr ? (
                            <form onSubmit={handleAddAddress} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                                <h2 className="font-semibold text-gray-900">Add New Address</h2>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {[
                                        { label: 'Label', key: 'label', required: true },
                                        { label: 'Address Line 1', key: 'address_line_1', required: true },
                                        { label: 'Address Line 2', key: 'address_line_2' },
                                        { label: 'City', key: 'city', required: true },
                                        { label: 'State', key: 'state' },
                                        { label: 'Postal Code', key: 'postal_code' },
                                        { label: 'Country', key: 'country', required: true },
                                    ].map(({ label, key, required }) => (
                                        <div key={key} className={key === 'address_line_1' || key === 'address_line_2' ? 'sm:col-span-2' : ''}>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">{label}{required && ' *'}</label>
                                            <input type="text" value={(addrForm as any)[key]} required={required}
                                                onChange={e => setAddrForm(f => ({ ...f, [key]: e.target.value }))}
                                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                    ))}
                                </div>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={addrForm.is_default} onChange={e => setAddrForm(f => ({ ...f, is_default: e.target.checked }))}
                                        className="w-4 h-4 text-blue-600 rounded border-gray-300" />
                                    <span className="text-sm text-gray-700">Set as default</span>
                                </label>
                                <div className="flex gap-3">
                                    <button type="submit" disabled={saving}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                                        {saving && <Loader2 size={14} className="animate-spin" />} Save Address
                                    </button>
                                    <button type="button" onClick={() => setAddingAddr(false)}
                                        className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <button onClick={() => setAddingAddr(true)}
                                className="flex items-center gap-2 w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-sm font-medium text-gray-500 hover:border-blue-300 hover:text-blue-600 transition-colors justify-center">
                                <Plus size={16} /> Add New Address
                            </button>
                        )}
                    </div>
                )}

                {/* Password Tab */}
                {tab === 'password' && (
                    <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                        <h2 className="font-semibold text-gray-900">Change Password</h2>
                        {[{ label: 'Current Password', key: 'current_password' }, { label: 'New Password', key: 'new_password' }, { label: 'Confirm New Password', key: 'confirm_password' }].map(({ label, key }) => (
                            <div key={key}>
                                <label className="block text-xs font-medium text-gray-600 mb-1">{label} *</label>
                                <input type="password" value={(passwords as any)[key]} required
                                    onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                        ))}
                        <button type="submit" disabled={saving}
                            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Change Password
                        </button>
                    </form>
                )}
            </main>
        </div>
    );
}
