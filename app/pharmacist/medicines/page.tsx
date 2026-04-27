'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Pharmacist uses the same medicines/inventory/orders/prescriptions views as admin
// These pages simply redirect to the shared admin component paths with role context embedded via AdminLayout

export default function PharmacistMedicinesRedirect() {
    const router = useRouter();
    useEffect(() => { router.replace('/admin/medicines'); }, []);
    return null;
}
