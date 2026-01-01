import React from 'react';
import { Link, router } from '@inertiajs/react';
import Layout from '../Layouts/Layout';

export default function TaskDetail({ task }) {
    const statusColors = {
        unassigned: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        assigned: 'bg-blue-100 text-blue-800 border-blue-300',
        accepted: 'bg-green-100 text-green-800 border-green-300',
        rejected: 'bg-red-100 text-red-800 border-red-300',
        done: 'bg-purple-100 text-purple-800 border-purple-300',
        cancelled: 'bg-gray-100 text-gray-800 border-gray-300',
    };

    const statusLabels = {
        unassigned: '⏳ Belum Ditugaskan',
        assigned: '📤 Sudah Ditugaskan',
        accepted: '✅ Diterima',
        rejected: '❌ Ditolak',
        done: '🎉 Selesai',
        cancelled: '🚫 Dibatalkan',
    };

    return (
        <Layout>
            <div className="px-4 sm:px-0">
                {/* Header / Breadcrumb */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                            <Link href="/tasks" className="hover:text-blue-600 transition-colors">
                                Daftar Tugas
                            </Link>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                            <span>Detail Tugas</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                            {task.customer_name}
                            <span className={`px-3 py-1 text-sm font-semibold rounded-full border ${statusColors[task.status]}`}>
                                {statusLabels[task.status].replace(/^[^\s]+\s/, '')}
                            </span>
                        </h2>
                        <p className="text-gray-500 font-mono mt-1">
                            #{task.order_code}
                        </p>
                    </div>
                    
                    <div className="flex gap-3">
                         <Link
                            href="/tasks"
                            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Kembali
                        </Link>
                        {/* Placeholder for Edit/Delete buttons if needed later */}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Info Card */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="font-semibold text-gray-800">Informasi Pesanan</h3>
                            </div>
                            <div className="p-6 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tanggal & Waktu</label>
                                        <div className="mt-1 flex items-center gap-2 text-gray-700">
                                            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span className="font-medium">
                                                {new Date(task.booking_date).toLocaleDateString('id-ID', {
                                                    weekday: 'long',
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex items-center gap-2 text-gray-700 ml-7">
                                            <span className="text-sm text-gray-500">
                                                {task.start_time} {task.end_time ? `- ${task.end_time}` : ''} ({task.duration})
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Paket Layanan</label>
                                        <div className="mt-1 flex items-center gap-2 text-gray-700">
                                            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                            </svg>
                                            <span className="font-medium">{task.package_type}</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Alamat Lengkap</label>
                                    <div className="mt-2 flex items-start gap-3 bg-blue-50 p-4 rounded-lg border border-blue-100">
                                        <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <p className="text-gray-700 leading-relaxed">{task.address}</p>
                                    </div>
                                </div>

                                {task.moving_service_note && (
                                    <div>
                                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Catatan Pindahan</label>
                                        <div className="mt-1 p-3 bg-yellow-50 border border-yellow-100 rounded-lg text-yellow-800 text-sm">
                                            {task.moving_service_note}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info Card */}
                    <div className="space-y-6">
                        {/* Agent Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                <h3 className="font-semibold text-gray-800">Agen Bertugas</h3>
                            </div>
                            <div className="p-6">
                                {task.agent ? (
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-lg font-bold text-blue-600">
                                            {task.agent.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{task.agent.name}</p>
                                            <p className="text-sm text-gray-500">{task.agent.whatsapp_number}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-4">
                                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                        </div>
                                        <p className="text-gray-500 text-sm mb-4">Belum ada agen yang ditugaskan</p>
                                        {/* Note: Assignment logic is in TaskList, could be moved here if needed */}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* WhatsApp Logs (Simplified) */}
                        {task.wa_logs && task.wa_logs.length > 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    <h3 className="font-semibold text-gray-800">Riwayat WhatsApp</h3>
                                </div>
                                <div className="p-4 space-y-3">
                                    {task.wa_logs.map((log) => (
                                        <div key={log.id} className={`text-sm border-l-2 pl-3 py-1 ${
                                            log.status === 'sent' ? 'border-green-500' : 
                                            log.status === 'failed' ? 'border-red-500' : 'border-yellow-500'
                                        }`}>
                                            <div className="flex justify-between items-center text-xs text-gray-500 mb-1">
                                                <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                                                <div className="flex items-center gap-2">
                                                    <span className={`uppercase font-bold ${
                                                        log.status === 'sent' ? 'text-green-600' : 
                                                        log.status === 'failed' ? 'text-red-600' : 'text-yellow-600'
                                                    }`}>
                                                        {log.status}
                                                    </span>
                                                    {log.status === 'failed' && (
                                                        <button
                                                            onClick={() => {
                                                                if (confirm('Kirim ulang pesan ini?')) {
                                                                    router.post(`/wa-logs/${log.id}/resend`);
                                                                }
                                                            }}
                                                            className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded text-xs font-medium hover:bg-blue-200 transition-colors"
                                                        >
                                                            Kirim Ulang
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-gray-700 line-clamp-2">{log.message}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
