'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
export default function PharmacistPrescriptionsRedirect() {
    const router = useRouter();
    useEffect(() => { router.replace('/admin/prescriptions'); }, []);
    return null;
}
