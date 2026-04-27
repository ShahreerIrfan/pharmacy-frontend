'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
export default function DeliveryOrdersRedirect() {
    const router = useRouter();
    useEffect(() => { router.replace('/delivery'); }, []);
    return null;
}
