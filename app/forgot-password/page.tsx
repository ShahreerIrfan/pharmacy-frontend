'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Heart, Loader2, ArrowLeft, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Placeholder — backend endpoint not yet implemented in spec
        await new Promise(r => setTimeout(r, 800));
        setLoading(false);
        setSubmitted(true);
        toast.success('If an account exists, a reset link has been sent.');
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Heart size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">MediCare</h1>
                    <p className="text-gray-500 mt-1">Reset your password</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {!submitted ? (
                        <>
                            <h2 className="text-xl font-semibold text-gray-900 mb-2">Forgot password?</h2>
                            <p className="text-sm text-gray-500 mb-6">
                                Enter your email and we&apos;ll send you instructions to reset it.
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                                >
                                    {loading && <Loader2 size={16} className="animate-spin" />}
                                    {loading ? 'Sending...' : 'Send Reset Link'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-4">
                            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Mail size={28} className="text-green-600" />
                            </div>
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">Check your email</h2>
                            <p className="text-sm text-gray-500 mb-6">
                                We&apos;ve sent password reset instructions to <span className="font-medium text-gray-700">{email}</span>
                            </p>
                        </div>
                    )}

                    <Link href="/login"
                        className="mt-6 flex items-center justify-center gap-1.5 text-sm text-blue-600 hover:underline">
                        <ArrowLeft size={14} />
                        Back to login
                    </Link>
                </div>
            </div>
        </div>
    );
}
