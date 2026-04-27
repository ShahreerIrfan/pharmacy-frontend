'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Upload, AlertCircle, CheckCircle, Clock, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { prescriptionAPI } from '@/lib/api';
import type { Prescription } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

const STATUS_STYLES: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
    pending: <Clock size={12} />,
    approved: <CheckCircle size={12} />,
    rejected: <X size={12} />,
};

export default function PrescriptionsPage() {
    const { isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [notes, setNotes] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isAuthenticated) { router.push('/login'); return; }
        loadPrescriptions();
    }, [isAuthenticated]);

    const loadPrescriptions = async () => {
        setLoading(true);
        try {
            const { data } = await prescriptionAPI.list();
            setPrescriptions(data.results);
        } catch { toast.error('Failed to load prescriptions'); }
        finally { setLoading(false); }
    };

    const uploadPrescription = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) { toast.error('Please select an image'); return; }
        const formData = new FormData();
        formData.append('image', selectedFile);
        if (notes) formData.append('notes', notes);
        setUploading(true);
        try {
            await prescriptionAPI.upload(formData);
            toast.success('Prescription uploaded successfully!');
            setSelectedFile(null);
            setNotes('');
            loadPrescriptions();
        } catch { toast.error('Failed to upload prescription'); }
        finally { setUploading(false); }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Prescriptions</h1>

                {/* Upload Form */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                    <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Upload size={18} className="text-blue-600" /> Upload New Prescription
                    </h2>
                    <form onSubmit={uploadPrescription} className="space-y-4">
                        <div>
                            <div
                                onClick={() => fileRef.current?.click()}
                                className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-blue-300 transition-colors"
                            >
                                {selectedFile ? (
                                    <div>
                                        <CheckCircle size={24} className="text-green-500 mx-auto mb-2" />
                                        <p className="text-sm font-medium text-gray-700">{selectedFile.name}</p>
                                        <p className="text-xs text-gray-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                ) : (
                                    <div>
                                        <FileText size={32} className="text-gray-300 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">Click to upload prescription image</p>
                                        <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG up to 5MB</p>
                                    </div>
                                )}
                                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes (Optional)</label>
                            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                                placeholder="Any additional notes for the pharmacist..."
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                        </div>
                        <button type="submit" disabled={uploading || !selectedFile}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center gap-2">
                            {uploading ? (
                                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Uploading...</>
                            ) : (
                                <><Upload size={14} />Upload Prescription</>
                            )}
                        </button>
                    </form>
                </div>

                {/* Prescriptions List */}
                <div>
                    <h2 className="font-semibold text-gray-900 mb-4">My Prescriptions</h2>
                    {loading ? (
                        <div className="space-y-3">
                            {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
                        </div>
                    ) : prescriptions.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                            <FileText size={40} className="text-gray-200 mx-auto mb-2" />
                            <p className="text-gray-500">No prescriptions uploaded yet</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {prescriptions.map(rx => (
                                <div key={rx.id} className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4">
                                    {rx.image_url && (
                                        <img src={rx.image_url} alt="Prescription" className="w-20 h-20 rounded-lg object-cover bg-gray-50 flex-shrink-0" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-medium text-gray-900">Prescription #{rx.id}</span>
                                            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[rx.status]}`}>
                                                {STATUS_ICONS[rx.status]}{rx.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">{formatDateTime(rx.created_at)}</p>
                                        {rx.notes && <p className="text-sm text-gray-600 mt-1">{rx.notes}</p>}
                                        {rx.review_note && (
                                            <div className={`mt-2 flex items-start gap-2 text-sm p-2.5 rounded-lg ${rx.status === 'approved' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                                                <span>{rx.review_note}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
