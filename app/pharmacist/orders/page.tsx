'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
export default function PharmacistOrdersRedirect() {
    const router = useRouter();
    useEffect(() => { router.replace('/admin/orders'); }, []);
    return null;
}
