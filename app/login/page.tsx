'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Heart, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { getErrorMessage } from '@/lib/axios';
import toast from 'react-hot-toast';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const { login, isLoading } = useAuthStore();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await login(email, password);
            const user = useAuthStore.getState().user;
            toast.success(`Welcome back, ${user?.first_name}!`);
            const redirects: Record<string, string> = {
                admin: '/admin', pharmacist: '/pharmacist', delivery: '/delivery', customer: '/customer',
            };
            router.push(redirects[user?.role || 'customer'] || '/customer');
        } catch (err) {
            toast.error(getErrorMessage(err));
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Heart size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">MediCare</h1>
                    <p className="text-gray-500 mt-1">Your trusted online pharmacy</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Sign in to your account</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                            <div className="relative">
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                                />
                                <button type="button" onClick={() => setShowPass(!showPass)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading && <Loader2 size={16} className="animate-spin" />}
                            {isLoading ? 'Signing in...' : 'Sign In'}
                        </button>

                        <div className="text-right -mt-2">
                            <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline">
                                Forgot password?
                            </Link>
                        </div>
                    </form>

                    <div className="mt-4 p-4 bg-gray-50 rounded-lg text-xs text-gray-500 space-y-1">
                        <p className="font-medium text-gray-600 mb-2">Demo credentials:</p>
                        <p>Admin: <code>admin@medicare.com</code> / <code>admin123</code></p>
                        <p>Pharmacist: <code>pharmacist@medicare.com</code> / <code>pharma123</code></p>
                        <p>Customer: <code>customer@medicare.com</code> / <code>customer123</code></p>
                    </div>

                    <p className="mt-4 text-center text-sm text-gray-600">
                        Don&apos;t have an account?{' '}
                        <Link href="/register" className="text-blue-600 font-medium hover:underline">Create one</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
