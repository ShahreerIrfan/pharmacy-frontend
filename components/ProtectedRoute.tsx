'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/types';
import { useAuthStore } from '@/lib/store';

interface Props {
    children: React.ReactNode;
    requiredRole?: User['role'] | User['role'][];
}

export default function ProtectedRoute({ children, requiredRole }: Props) {
    const { isAuthenticated, user, loadUser } = useAuthStore();
    const router = useRouter();
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const check = async () => {
            if (!isAuthenticated) {
                await loadUser();
            }
            setChecking(false);
        };
        check();
    }, []);

    useEffect(() => {
        if (!checking) {
            const { user: u, isAuthenticated: auth } = useAuthStore.getState();
            if (!auth) {
                router.replace('/login');
                return;
            }
            if (requiredRole) {
                const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
                if (u && !roles.includes(u.role)) {
                    const redirects: Record<string, string> = {
                        admin: '/admin', pharmacist: '/pharmacist',
                        customer: '/customer', delivery: '/delivery',
                    };
                    router.replace(redirects[u.role] || '/');
                }
            }
        }
    }, [checking]);

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-500 text-sm">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !user) return null;
    if (requiredRole) {
        const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        if (!roles.includes(user.role)) return null;
    }

    return <>{children}</>;
}
