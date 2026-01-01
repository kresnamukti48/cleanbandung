import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import Layout from '../Layouts/Layout';
import axios from 'axios';

export default function CreateTask() {
    const [rawText, setRawText] = useState('');
    const [parsing, setParsing] = useState(false);
    const [parseError, setParseError] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        customer_name: '',
        address: '',
        booking_date: '',
        start_time: '',
        end_time: '',
        duration: '',
        package_type: '',
        moving_service_note: '',
    });

    const sampleText = `Nama : John Doe
Alamat detail : Jl. Merdeka No. 123, Bandung
Hari tanggal : 25 November 2024
Jam pesanan : 09:00 - 12:00
Durasi : 3 jam
Paket clean : Kosan
Jasa pindahan : Tidak ada`;

    // Helper function to calculate end time (used by both parsing and manual input)
    const calculateEndTimeFromParsed = (startTime, duration) => {
        if (!startTime || !duration) return '';
        
        const durationLower = duration.toLowerCase();
        let hours = 0;
        
        if (durationLower.includes('jam')) {
            const match = durationLower.match(/([\d.]+)/);
            if (match) hours = parseFloat(match[1]);
        } else if (durationLower.includes('menit')) {
            const match = durationLower.match(/([\d.]+)/);
            if (match) hours = parseFloat(match[1]) / 60;
        } else {
            const match = durationLower.match(/([\d.]+)/);
            if (match) hours = parseFloat(match[1]);
        }
        
        if (hours <= 0) return '';
        
        // Handle different time formats (HH:mm or HH.mm)
        const timeParts = startTime.replace('.', ':').split(':');
        if (timeParts.length < 2) return '';
        
        const [startHour, startMinute] = timeParts.map(Number);
        const totalMinutes = startHour * 60 + startMinute + hours * 60;
        
        const endHour = Math.floor(totalMinutes / 60) % 24;
        const endMinute = Math.round(totalMinutes % 60);
        
        return `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`;
    };

    const handleParse = async () => {
        if (!rawText.trim()) {
            setParseError('Silakan masukkan teks chat WhatsApp');
            return;
        }

        setParsing(true);
        setParseError('');

        try {
            const response = await axios.post('/api/parser/extract', {
                text: rawText,
            });

            if (response.data.success) {
                const extracted = response.data.data;
                
                // Calculate end_time if not provided but start_time and duration exist
                let endTime = extracted.end_time || '';
                if (!endTime && extracted.start_time && extracted.duration) {
                    endTime = calculateEndTimeFromParsed(extracted.start_time, extracted.duration);
                }
                
                setData({
                    customer_name: extracted.customer_name || '',
                    address: extracted.address || '',
                    booking_date: extracted.booking_date || '',
                    start_time: extracted.start_time || '',
                    end_time: endTime,
                    duration: extracted.duration || '',
                    package_type: extracted.package_type || '',
                    moving_service_note: extracted.moving_service_note || '',
                });
                setParseError('');
            } else {
                setParseError(response.data.error || 'Gagal parsing data');
            }
        } catch (error) {
            console.error('Parse error:', error);
            setParseError(
                error.response?.data?.error || 
                'Terjadi kesalahan saat parsing. Pastikan format chat sesuai.'
            );
        } finally {
            setParsing(false);
        }
    };

    // Update end time when start time or duration changes
    const handleStartTimeChange = (value) => {
        setData('start_time', value);
        const calculatedEnd = calculateEndTimeFromParsed(value, data.duration);
        if (calculatedEnd) setData('end_time', calculatedEnd);
    };

    const handleDurationChange = (value) => {
        setData('duration', value);
        const calculatedEnd = calculateEndTimeFromParsed(data.start_time, value);
        if (calculatedEnd) setData('end_time', calculatedEnd);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/tasks');
    };

    return (

        <Layout>
            <div className="px-4 sm:px-0">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">Buat Pesanan Baru</h2>
                    <p className="mt-1 text-gray-500">
                        Paste chat WhatsApp pelanggan untuk ekstraksi data otomatis
                    </p>
                </div>

                {/* Parsing Section */}
                <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">
                            Input Chat WhatsApp
                        </h3>
                    </div>
                    
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Teks Chat WhatsApp
                        </label>
                        <textarea
                            value={rawText}
                            onChange={(e) => setRawText(e.target.value)}
                            placeholder={sampleText}
                            className="w-full h-48 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm bg-gray-50"
                        />
                        <p className="mt-2 text-xs text-gray-400">
                            Format: Nama, Alamat detail, Hari tanggal, Jam pesanan, Durasi, Paket clean, Jasa pindahan
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleParse}
                        disabled={parsing || !rawText.trim()}
                        className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {parsing ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Memproses...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                </svg>
                                Generate Form via AI
                            </>
                        )}
                    </button>

                    {parseError && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3">
                            <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700 text-sm">{parseError}</p>
                        </div>
                    )}
                </div>

                {/* Form Section */}
                <form onSubmit={handleSubmit}>
                    <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800">
                                Data Pesanan
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Customer Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Nama Pelanggan *
                                </label>
                                <input
                                    type="text"
                                    value={data.customer_name}
                                    onChange={(e) => setData('customer_name', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                />
                                {errors.customer_name && (
                                    <p className="mt-1 text-sm text-red-600">{errors.customer_name}</p>
                                )}
                            </div>

                            {/* Booking Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tanggal Booking *
                                </label>
                                <input
                                    type="date"
                                    value={data.booking_date}
                                    onChange={(e) => setData('booking_date', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                />
                                {errors.booking_date && (
                                    <p className="mt-1 text-sm text-red-600">{errors.booking_date}</p>
                                )}
                            </div>

                            {/* Address - Full Width */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Alamat Detail *
                                </label>
                                <textarea
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    rows="3"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                />
                                {errors.address && (
                                    <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                                )}
                            </div>

                            {/* Start Time */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Jam Mulai *
                                </label>
                                <input
                                    type="time"
                                    value={data.start_time}
                                    onChange={(e) => handleStartTimeChange(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                />
                                {errors.start_time && (
                                    <p className="mt-1 text-sm text-red-600">{errors.start_time}</p>
                                )}
                            </div>

                            {/* End Time */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Jam Selesai
                                </label>
                                <input
                                    type="time"
                                    value={data.end_time}
                                    onChange={(e) => setData('end_time', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                {errors.end_time && (
                                    <p className="mt-1 text-sm text-red-600">{errors.end_time}</p>
                                )}
                            </div>

                            {/* Duration */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Durasi *
                                </label>
                                <input
                                    type="text"
                                    value={data.duration}
                                    onChange={(e) => handleDurationChange(e.target.value)}
                                    placeholder="Contoh: 3 jam"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                />
                                {errors.duration && (
                                    <p className="mt-1 text-sm text-red-600">{errors.duration}</p>
                                )}
                            </div>

                            {/* Package Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Paket Clean *
                                </label>
                                <input
                                    type="text"
                                    value={data.package_type}
                                    onChange={(e) => setData('package_type', e.target.value)}
                                    placeholder="Contoh: Kosan, Rumah, Kantor"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                />
                                {errors.package_type && (
                                    <p className="mt-1 text-sm text-red-600">{errors.package_type}</p>
                                )}
                            </div>

                            {/* Moving Service Note - Full Width */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Catatan Jasa Pindahan
                                </label>
                                <textarea
                                    value={data.moving_service_note}
                                    onChange={(e) => setData('moving_service_note', e.target.value)}
                                    rows="2"
                                    placeholder="Opsional - informasi jasa pindahan jika ada"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                {errors.moving_service_note && (
                                    <p className="mt-1 text-sm text-red-600">{errors.moving_service_note}</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end space-x-4">
                            <a
                                href="/tasks"
                                className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </a>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                                </svg>
                                {processing ? 'Menyimpan...' : 'Simpan Pesanan'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
