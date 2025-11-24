import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import Layout from '../../Layouts/Layout';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        whatsapp_number: '',
        is_active: true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/agents');
    };

    return (
        <Layout>
            <div className="px-4 sm:px-0 max-w-2xl mx-auto">
                <div className="mb-8 flex items-center gap-2 text-sm text-gray-500">
                    <Link href="/agents" className="hover:text-blue-600 transition-colors">
                        Data Agen
                    </Link>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <span>Tambah Agen</span>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">Tambah Agen Baru</h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nama Lengkap
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Contoh: Budi Santoso"
                            />
                            {errors.name && (
                                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nomor WhatsApp
                            </label>
                            <input
                                type="text"
                                value={data.whatsapp_number}
                                onChange={(e) => setData('whatsapp_number', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                                placeholder="Contoh: 628123456789"
                            />
                            <p className="mt-1 text-xs text-gray-500">Gunakan format internasional (62...)</p>
                            {errors.whatsapp_number && (
                                <p className="mt-1 text-sm text-red-600">{errors.whatsapp_number}</p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="is_active"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                                Status Aktif
                            </label>
                        </div>

                        <div className="pt-4 flex justify-end gap-3">
                            <Link
                                href="/agents"
                                className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Agen'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
