'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
    LayoutDashboard, Package, Layers, Tag, Truck,
    ShoppingCart, FileText, Users, UserCog, Ticket,
    BarChart2, Settings, Menu, X, LogOut, Bell,
    ChevronRight, Boxes, Heart
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const adminNav = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Medicines', href: '/admin/medicines', icon: Package },
    { label: 'Categories', href: '/admin/categories', icon: Layers },
    { label: 'Brands', href: '/admin/brands', icon: Tag },
    { label: 'Suppliers', href: '/admin/suppliers', icon: Truck },
    { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { label: 'Prescriptions', href: '/admin/prescriptions', icon: FileText },
    { label: 'Customers', href: '/admin/customers', icon: Users },
    { label: 'Staff', href: '/admin/staff', icon: UserCog },
    { label: 'Coupons', href: '/admin/coupons', icon: Ticket },
    { label: 'Reports', href: '/admin/reports', icon: BarChart2 },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
];

const pharmacistNav = [
    { label: 'Dashboard', href: '/pharmacist', icon: LayoutDashboard },
    { label: 'Prescriptions', href: '/pharmacist/prescriptions', icon: FileText },
    { label: 'Medicines', href: '/pharmacist/medicines', icon: Package },
    { label: 'Inventory', href: '/pharmacist/inventory', icon: Boxes },
    { label: 'Orders', href: '/pharmacist/orders', icon: ShoppingCart },
];

const deliveryNav = [
    { label: 'Dashboard', href: '/delivery', icon: LayoutDashboard },
    { label: 'Assigned Orders', href: '/delivery/orders', icon: ShoppingCart },
    { label: 'History', href: '/delivery/history', icon: BarChart2 },
];

export default function AdminLayout({ children, role = 'admin' }: { children: React.ReactNode; role?: string }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();

    const nav = role === 'pharmacist' ? pharmacistNav : role === 'delivery' ? deliveryNav : adminNav;

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-slate-700', collapsed && 'justify-center px-2')}>
                <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Heart size={18} className="text-white" />
                </div>
                {!collapsed && <span className="text-white font-bold text-lg tracking-tight">MediCare</span>}
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
                {nav.map(({ label, href, icon: Icon }) => {
                    const active = pathname === href || (href !== '/admin' && href !== '/pharmacist' && href !== '/delivery' && pathname.startsWith(href));
                    return (
                        <Link
                            key={href}
                            href={href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group',
                                active
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-300 hover:bg-slate-700 hover:text-white',
                                collapsed && 'justify-center px-2'
                            )}
                            title={collapsed ? label : undefined}
                        >
                            <Icon size={18} className="flex-shrink-0" />
                            {!collapsed && <span>{label}</span>}
                            {!collapsed && active && <ChevronRight size={14} className="ml-auto" />}
                        </Link>
                    );
                })}
            </nav>

            {/* User */}
            <div className={cn('border-t border-slate-700 p-3', collapsed && 'flex justify-center')}>
                {!collapsed ? (
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                            {user?.first_name?.[0]}{user?.last_name?.[0]}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-white text-sm font-medium truncate">{user?.full_name}</p>
                            <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
                        </div>
                        <button onClick={handleLogout} title="Logout" className="text-slate-400 hover:text-red-400 transition-colors">
                            <LogOut size={16} />
                        </button>
                    </div>
                ) : (
                    <button onClick={handleLogout} title="Logout" className="text-slate-400 hover:text-red-400 transition-colors p-1">
                        <LogOut size={18} />
                    </button>
                )}
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className={cn(
                'hidden lg:flex flex-col bg-slate-800 transition-all duration-300 flex-shrink-0',
                collapsed ? 'w-16' : 'w-64'
            )}>
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar Overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
                    <aside className="relative w-64 h-full bg-slate-800 flex flex-col">
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top Bar */}
                <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 flex-shrink-0">
                    <button onClick={() => { setCollapsed(!collapsed); setMobileOpen(!mobileOpen); }}
                        className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600">
                        <Menu size={20} />
                    </button>
                    <div className="flex-1" />
                    <button className="p-2 rounded-lg hover:bg-gray-100 relative text-gray-600">
                        <Bell size={20} />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">
                            {user?.first_name?.[0]}{user?.last_name?.[0]}
                        </div>
                        <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.full_name}</span>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
