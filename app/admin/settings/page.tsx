'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Settings as SettingsIcon, User as UserIcon, Lock, Bell, Globe } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { useAuthStore } from '@/lib/store';
import { authAPI } from '@/lib/api';
import { getErrorMessage } from '@/lib/axios';
import toast from 'react-hot-toast';

type Tab = 'profile' | 'password' | 'preferences' | 'system';

export default function AdminSettingsPage() {
    const { user, isAuthenticated, updateUser } = useAuthStore();
    const router = useRouter();
    const [tab, setTab] = useState<Tab>('profile');

    useEffect(() => {
        if (!isAuthenticated || (user && user.role !== 'admin')) {
            router.push('/login');
        }
    }, [isAuthenticated, user, router]);

    if (!user) return null;

    return (
        <AdminLayout role="admin">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <SettingsIcon size={24} /> Settings
                </h1>
                <p className="text-sm text-gray-500 mt-1">Manage your account and system preferences</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar tabs */}
                <div className="bg-white rounded-xl border border-gray-100 p-3 h-fit">
                    {([
                        { key: 'profile', label: 'Profile', icon: UserIcon },
                        { key: 'password', label: 'Password', icon: Lock },
                        { key: 'preferences', label: 'Preferences', icon: Bell },
                        { key: 'system', label: 'System Info', icon: Globe },
                    ] as { key: Tab; label: string; icon: typeof UserIcon }[]).map(t => (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${tab === t.key
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <t.icon size={16} />
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 p-6">
                    {tab === 'profile' && <ProfileTab user={user} updateUser={updateUser} />}
                    {tab === 'password' && <PasswordTab />}
                    {tab === 'preferences' && <PreferencesTab />}
                    {tab === 'system' && <SystemInfoTab />}
                </div>
            </div>
        </AdminLayout>
    );
}

function ProfileTab({ user, updateUser }: { user: any; updateUser: (u: any) => void }) {
    const [form, setForm] = useState({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
    });
    const [saving, setSaving] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await authAPI.updateProfile(form);
            updateUser(data);
            toast.success('Profile updated');
        } catch (err) {
            toast.error(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
                    <input type="text" value={form.first_name}
                        onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
                    <input type="text" value={form.last_name}
                        onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input type="email" value={user.email} disabled
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500 cursor-not-allowed" />
                <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                <input type="tel" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            <button type="submit" disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Changes
            </button>
        </form>
    );
}

function PasswordTab() {
    const [form, setForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
    const [saving, setSaving] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.new_password !== form.confirm_password) {
            toast.error('Passwords do not match');
            return;
        }
        setSaving(true);
        try {
            await authAPI.changePassword(form);
            toast.success('Password changed successfully');
            setForm({ old_password: '', new_password: '', confirm_password: '' });
        } catch (err) {
            toast.error(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-5 max-w-md">
            <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
                <input type="password" required value={form.old_password}
                    onChange={(e) => setForm({ ...form, old_password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                <input type="password" required minLength={8} value={form.new_password}
                    onChange={(e) => setForm({ ...form, new_password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <p className="text-xs text-gray-400 mt-1">Minimum 8 characters</p>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
                <input type="password" required value={form.confirm_password}
                    onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            <button type="submit" disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                Update Password
            </button>
        </form>
    );
}

function PreferencesTab() {
    const [emailNotif, setEmailNotif] = useState(true);
    const [orderAlert, setOrderAlert] = useState(true);
    const [stockAlert, setStockAlert] = useState(true);

    return (
        <div className="space-y-5">
            <h2 className="text-lg font-semibold text-gray-900">Notification Preferences</h2>

            {[
                { label: 'Email notifications', desc: 'Receive email updates about activity', state: emailNotif, set: setEmailNotif },
                { label: 'New order alerts', desc: 'Get notified when a new order is placed', state: orderAlert, set: setOrderAlert },
                { label: 'Low stock alerts', desc: 'Alert when medicines fall below threshold', state: stockAlert, set: setStockAlert },
            ].map(item => (
                <div key={item.label} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                    <div>
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                    </div>
                    <button
                        onClick={() => item.set(!item.state)}
                        className={`relative w-11 h-6 rounded-full transition-colors ${item.state ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${item.state ? 'translate-x-5' : ''}`} />
                    </button>
                </div>
            ))}

            <p className="text-xs text-gray-400 mt-2">
                Note: Preferences are stored locally. Email delivery requires SMTP configuration on the backend.
            </p>
        </div>
    );
}

function SystemInfoTab() {
    return (
        <div className="space-y-5">
            <h2 className="text-lg font-semibold text-gray-900">System Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {[
                    { label: 'Application', value: 'MediCare Pharmacy v1.0' },
                    { label: 'Frontend', value: 'Next.js 16 + TypeScript' },
                    { label: 'Backend', value: 'Django 5.2 + DRF' },
                    { label: 'Database', value: 'SQLite (dev)' },
                    { label: 'Currency', value: '৳ Bangladeshi Taka' },
                    { label: 'Tax Rate', value: '5%' },
                    { label: 'Free Delivery Threshold', value: '৳1000' },
                    { label: 'Standard Delivery Fee', value: '৳60' },
                ].map(row => (
                    <div key={row.label} className="p-3 border border-gray-100 rounded-lg">
                        <p className="text-xs text-gray-500">{row.label}</p>
                        <p className="font-medium text-gray-900 mt-0.5">{row.value}</p>
                    </div>
                ))}
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <p className="text-sm text-blue-900 font-medium">Demo credentials</p>
                <ul className="text-xs text-blue-800 mt-2 space-y-1 font-mono">
                    <li>Admin: admin@medicare.com / admin123</li>
                    <li>Pharmacist: pharmacist@medicare.com / pharma123</li>
                    <li>Customer: customer@medicare.com / customer123</li>
                    <li>Delivery: delivery@medicare.com / delivery123</li>
                </ul>
            </div>
        </div>
    );
}
