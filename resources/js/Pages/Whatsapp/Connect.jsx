import React, { useState, useEffect } from 'react';
import Layout from '../../Layouts/Layout';
import { Head } from '@inertiajs/react';
import QRCode from 'react-qr-code';
import axios from 'axios';

// Use Laravel proxy to avoid CORS issues
const STATUS_ENDPOINT = '/api/whatsapp/status';

export default function Connect() {
    const [status, setStatus] = useState('loading');
    const [qrValue, setQrValue] = useState(null);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => {
        let intervalId;

        const checkStatus = async () => {
            try {
                // Gunakan timestamp untuk cache busting
                const response = await axios.get(`${STATUS_ENDPOINT}?t=${Date.now()}`);
                const data = response.data;

                // Update state berdasarkan respons service
                setStatus(data.status);
                setQrValue(data.qr);
                setLastUpdated(new Date().toLocaleTimeString());
                setError(null);
            } catch (err) {
                console.error('Error fetching WA status:', err);
                setStatus('error');
                setError('Gagal menghubungi WhatsApp Service. Pastikan service berjalan (port 3000).');
            }
        };

        // Check immediately
        checkStatus();

        // Poll every 2 seconds
        intervalId = setInterval(checkStatus, 2000);

        return () => clearInterval(intervalId);
    }, []);

    const renderContent = () => {
        if (status === 'loading') {
            return (
                <div className="flex flex-col items-center justify-center p-12">
                    <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                    <p className="text-gray-500">Memuat status layanan...</p>
                </div>
            );
        }

        if (status === 'error') {
            return (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-bold text-red-800 mb-2">Service Tidak Terhubung</h3>
                    <p className="text-red-600 mb-4">{error}</p>
                    <div className="text-sm text-gray-500 bg-white p-4 rounded-lg border border-gray-200 inline-block text-left">
                        <p className="font-bold mb-1">Troubleshooting:</p>
                        <ol className="list-decimal pl-5 space-y-1">
                            <li>Buka terminal server</li>
                            <li>Masuk ke folder <code>whatsapp-service</code></li>
                            <li>Jalankan <code>npm start</code></li>
                            <li>Pastikan tidak ada error di terminal</li>
                        </ol>
                    </div>
                </div>
            );
        }

        if (status === 'warming_up') {
            return (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center max-w-lg mx-auto">
                    <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <svg className="w-10 h-10 text-yellow-600 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-yellow-800 mb-2">WhatsApp Warming Up...</h2>
                    <p className="text-yellow-700 mb-4">Koneksi berhasil! Sistem sedang dalam proses warming up.</p>
                    
                    <div className="bg-white p-4 rounded-xl border border-yellow-100 shadow-sm mb-4">
                        <p className="text-sm text-gray-500 mb-1">Status</p>
                        <div className="flex items-center justify-center gap-2">
                            <span className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></span>
                            <span className="font-semibold text-gray-800">Warming Up (±2 menit)</span>
                        </div>
                    </div>

                    <div className="bg-yellow-100 p-3 rounded-lg">
                        <p className="text-sm text-yellow-800">
                            ⚠️ <strong>Jangan assign tugas dulu!</strong><br/>
                            Tunggu sampai status menjadi "Ready" untuk menghindari kegagalan pengiriman.
                        </p>
                    </div>
                </div>
            );
        }

        if (status === 'ready' || status === 'connected') {
            return (
                <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center max-w-lg mx-auto">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-green-800 mb-2">WhatsApp Terhubung!</h2>
                    <p className="text-green-600 mb-6">Service siap mengirim notifikasi dan menerima balasan.</p>
                    
                    <div className="bg-white p-4 rounded-xl border border-green-100 shadow-sm">
                        <p className="text-sm text-gray-500 mb-1">Status</p>
                        <div className="flex items-center justify-center gap-2">
                            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                            <span className="font-semibold text-gray-800">Online & Ready</span>
                        </div>
                    </div>
                </div>
            );
        }

        if (status === 'scan_qr' || (status === 'disconnected' && qrValue)) {
            return (
                <div className="flex flex-col md:flex-row gap-8 items-start justify-center">
                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-blue-100 flex-shrink-0 mx-auto md:mx-0">
                        <div className="mb-4 text-center">
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Scan Code</p>
                            <h3 className="text-lg font-bold text-gray-800">Tautkan Perangkat</h3>
                        </div>
                        
                        <div className="bg-white p-4 border-2 border-dashed border-gray-200 rounded-xl">
                            {qrValue ? (
                                <div style={{ height: "auto", margin: "0 auto", maxWidth: 256, width: "100%" }}>
                                    <QRCode
                                        size={256}
                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                        value={qrValue}
                                        viewBox={`0 0 256 256`}
                                    />
                                </div>
                            ) : (
                                <div className="w-64 h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                                    <p className="text-gray-400">Menunggu QR...</p>
                                </div>
                            )}
                        </div>
                        
                        <p className="text-center text-xs text-blue-500 font-medium mt-4 animate-pulse">
                            QR Code akan refresh otomatis
                        </p>
                    </div>

                    <div className="flex-1 max-w-md">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Cara Menghubungkan WhatsApp</h3>
                        <ol className="space-y-4">
                            <li className="flex gap-4">
                                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">1</div>
                                <div>
                                    <p className="font-semibold text-gray-800">Buka WhatsApp</p>
                                    <p className="text-sm text-gray-600">Buka aplikasi WhatsApp di HP Anda (Nomor Bot).</p>
                                </div>
                            </li>
                            <li className="flex gap-4">
                                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">2</div>
                                <div>
                                    <p className="font-semibold text-gray-800">Buka Menu Perangkat Tertaut</p>
                                    <p className="text-sm text-gray-600">
                                        Android: Titik tiga <code>⋮</code> &gt; Perangkat tertaut<br/>
                                        iOS: Pengaturan &gt; Perangkat tertaut
                                    </p>
                                </div>
                            </li>
                            <li className="flex gap-4">
                                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">3</div>
                                <div>
                                    <p className="font-semibold text-gray-800">Scan QR Code</p>
                                    <p className="text-sm text-gray-600">Klik "Tautkan Perangkat" dan arahkan kamera ke QR Code di layar ini.</p>
                                </div>
                            </li>
                        </ol>

                        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                            <div className="flex gap-3">
                                <svg className="w-6 h-6 text-yellow-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                    <h4 className="font-bold text-yellow-800 text-sm">Penting</h4>
                                    <p className="text-xs text-yellow-700 mt-1">
                                        Jangan gunakan nomor pribadi utama Anda. Gunakan nomor khusus untuk Bot agar nomor pribadi tidak terblokir jika terdeteksi spam.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="text-center p-8">
                <p className="text-gray-500">Status tidak dikenal: {status}</p>
            </div>
        );
    };

    return (
        <Layout>
            <Head title="WhatsApp Connect" />
            
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
                    Koneksi <span className="text-blue-600">WhatsApp</span>
                </h1>
                <p className="text-gray-500 mt-2">
                    Kelola koneksi bot WhatsApp untuk notifikasi otomatis.
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-blue-50 p-6 min-h-[400px]">
                {/* Header status bar */}
                <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-8">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status Service</span>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span>Last updated: {lastUpdated || '-'}</span>
                    </div>
                </div>

                {renderContent()}
            </div>
        </Layout>
    );
}
