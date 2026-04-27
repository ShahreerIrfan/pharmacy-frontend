'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import {
    Heart, ShoppingCart, User, Menu, X, Search,
    LogOut, Package, ChevronDown, Bell
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();
    const { user, isAuthenticated, logout } = useAuthStore();
    const userMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/medicines?search=${encodeURIComponent(searchQuery.trim())}`);
            setMenuOpen(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        router.push('/');
        setUserMenuOpen(false);
    };

    const roleHome: Record<string, string> = {
        admin: '/admin', pharmacist: '/pharmacist', delivery: '/delivery', customer: '/customer',
    };

    return (
        <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex items-center justify-between h-16 gap-4">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Heart size={16} className="text-white" />
                        </div>
                        <span className="text-blue-600 font-bold text-xl">MediCare</span>
                    </Link>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-xl">
                        <div className="flex w-full border border-gray-200 rounded-full overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search medicines, brands..."
                                className="flex-1 px-4 py-2 text-sm outline-none bg-white"
                            />
                            <button type="submit" className="bg-blue-600 text-white px-4 py-2 hover:bg-blue-700 transition-colors">
                                <Search size={16} />
                            </button>
                        </div>
                    </form>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        {isAuthenticated && user ? (
                            <>
                                {/* Cart (customers only) */}
                                {user.role === 'customer' && (
                                    <Link href="/cart" className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors">
                                        <ShoppingCart size={22} />
                                    </Link>
                                )}

                                {/* Dashboard link for all roles */}
                                <Link
                                    href={roleHome[user.role] || '/'}
                                    className="hidden sm:flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                                >
                                    <Package size={16} />
                                    Dashboard
                                </Link>

                                {/* User menu */}
                                <div className="relative" ref={userMenuRef}>
                                    <button
                                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                                        className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">
                                            {user.first_name?.[0]}{user.last_name?.[0]}
                                        </div>
                                        <ChevronDown size={14} className="text-gray-500 hidden sm:block" />
                                    </button>

                                    {userMenuOpen && (
                                        <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                                            <div className="px-4 py-2 border-b border-gray-100">
                                                <p className="text-sm font-medium text-gray-900">{user.full_name}</p>
                                                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                                            </div>
                                            {user.role === 'customer' && (
                                                <>
                                                    <Link href="/customer" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                        onClick={() => setUserMenuOpen(false)}>
                                                        <Package size={15} /> My Dashboard
                                                    </Link>
                                                    <Link href="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                        onClick={() => setUserMenuOpen(false)}>
                                                        <User size={15} /> My Profile
                                                    </Link>
                                                    <Link href="/orders" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                        onClick={() => setUserMenuOpen(false)}>
                                                        <Package size={15} /> My Orders
                                                    </Link>
                                                    <Link href="/prescriptions" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                        onClick={() => setUserMenuOpen(false)}>
                                                        <Bell size={15} /> Prescriptions
                                                    </Link>
                                                </>
                                            )}
                                            {user.role !== 'customer' && (
                                                <Link href={roleHome[user.role] || '/'} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                    onClick={() => setUserMenuOpen(false)}>
                                                    <Package size={15} /> Dashboard
                                                </Link>
                                            )}
                                            <button onClick={handleLogout}
                                                className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 mt-1 border-t border-gray-100">
                                                <LogOut size={15} /> Sign Out
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link href="/login"
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                                    Sign In
                                </Link>
                                <Link href="/register"
                                    className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors">
                                    Register
                                </Link>
                            </div>
                        )}

                        {/* Mobile menu toggle */}
                        <button onClick={() => setMenuOpen(!menuOpen)} className="sm:hidden p-2 text-gray-600">
                            {menuOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>

                {/* Mobile search + nav */}
                {menuOpen && (
                    <div className="sm:hidden border-t border-gray-100 py-3 space-y-3">
                        <form onSubmit={handleSearch} className="flex border border-gray-200 rounded-full overflow-hidden">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search medicines..."
                                className="flex-1 px-4 py-2 text-sm outline-none"
                            />
                            <button type="submit" className="bg-blue-600 text-white px-4">
                                <Search size={15} />
                            </button>
                        </form>
                        <div className="flex flex-col gap-1">
                            <Link href="/medicines" onClick={() => setMenuOpen(false)}
                                className="px-2 py-2 text-sm text-gray-700 hover:text-blue-600">Medicines</Link>
                            {isAuthenticated && user?.role !== 'customer' && (
                                <Link href={roleHome[user!.role] || '/'} onClick={() => setMenuOpen(false)}
                                    className="px-2 py-2 text-sm text-gray-700 hover:text-blue-600">Dashboard</Link>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
