'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Heart, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { getErrorMessage } from '@/lib/axios';
import toast from 'react-hot-toast';

export default function RegisterPage() {
    const [form, setForm] = useState({
        first_name: '', last_name: '', email: '', phone: '', password: '', confirm_password: '',
    });
    const [showPass, setShowPass] = useState(false);
    const { register: registerUser, isLoading } = useAuthStore();
    const router = useRouter();

    const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.password !== form.confirm_password) {
            toast.error('Passwords do not match');
            return;
        }
        try {
            await registerUser(form);
            toast.success('Account created! Welcome to MediCare.');
            router.push('/');
        } catch (err) {
            toast.error(getErrorMessage(err));
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Heart size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">MediCare</h1>
                    <p className="text-gray-500 mt-1">Create your account</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Get started for free</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
                                <input type="text" required value={form.first_name} onChange={(e) => set('first_name', e.target.value)}
                                    placeholder="John" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
                                <input type="text" required value={form.last_name} onChange={(e) => set('last_name', e.target.value)}
                                    placeholder="Doe" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                            <input type="email" required value={form.email} onChange={(e) => set('email', e.target.value)}
                                placeholder="you@example.com" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                            <input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)}
                                placeholder="+880 1XX-XXXXXXX" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                            <div className="relative">
                                <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={(e) => set('password', e.target.value)}
                                    placeholder="Min. 8 characters" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10" />
                                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                            <input type="password" required value={form.confirm_password} onChange={(e) => set('confirm_password', e.target.value)}
                                placeholder="••••••••" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        <button type="submit" disabled={isLoading}
                            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                            {isLoading && <Loader2 size={16} className="animate-spin" />}
                            {isLoading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="mt-4 text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link href="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
