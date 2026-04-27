'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
export default function PharmacistInventoryRedirect() {
    const router = useRouter();
    useEffect(() => { router.replace('/admin/inventory'); }, []);
    return null;
}
