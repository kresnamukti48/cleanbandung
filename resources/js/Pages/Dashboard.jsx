import React from 'react';
import { Link, Head } from '@inertiajs/react';
import Layout from '../Layouts/Layout';

export default function Dashboard({ stats, recent_tasks }) {
    const statCards = [
        { title: 'Total Tugas', value: stats.total_tasks, icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01', color: 'bg-blue-500' },
        { title: 'Belum Ditugaskan', value: stats.unassigned_tasks, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'bg-yellow-500' },
        { title: 'Sedang Berjalan', value: stats.assigned_tasks, icon: 'M13 10V3L4 14h7v7l9-11h-7z', color: 'bg-indigo-500' },
        { title: 'Selesai', value: stats.completed_tasks, icon: 'M5 13l4 4L19 7', color: 'bg-green-500' },
    ];

    return (
        <Layout>
            <Head title="Dashboard" />

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-500">Ringkasan aktivitas CleanBandung</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, index) => (
                    <div key={index} className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 flex items-center gap-4 transition-transform hover:scale-105">
                        <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center text-white shadow-lg shadow-blue-100`}>
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Tasks */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
                    <div className="p-6 border-b border-blue-50 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-800">Tugas Terbaru</h2>
                        <Link href="/tasks" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Lihat Semua</Link>
                    </div>
                    <div className="divide-y divide-blue-50">
                        {recent_tasks.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">Belum ada tugas terbaru.</div>
                        ) : (
                            recent_tasks.map((task) => (
                                <div key={task.id} className="p-4 hover:bg-blue-50/50 transition-colors flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                                            {task.customer_name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800">{task.customer_name}</p>
                                            <p className="text-xs text-gray-500">{task.order_code} • {task.created_at}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            task.status === 'done' ? 'bg-green-100 text-green-800' :
                                            task.status === 'unassigned' ? 'bg-yellow-100 text-yellow-800' :
                                            task.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                            'bg-blue-100 text-blue-800'
                                        }`}>
                                            {task.status}
                                        </span>
                                        <p className="text-xs text-gray-500 mt-1">{task.agent_name}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Agent Summary */}
                <div className="bg-white rounded-xl shadow-sm border border-blue-100 h-fit">
                    <div className="p-6 border-b border-blue-50">
                        <h2 className="text-lg font-bold text-gray-800">Status Agen</h2>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="font-medium text-gray-800">Agen Aktif</p>
                                    <p className="text-xs text-gray-500">Siap menerima tugas</p>
                                </div>
                            </div>
                            <span className="text-2xl font-bold text-gray-800">{stats.active_agents}</span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="font-medium text-gray-800">Total Agen</p>
                                    <p className="text-xs text-gray-500">Terdaftar di sistem</p>
                                </div>
                            </div>
                            <span className="text-2xl font-bold text-gray-800">{stats.total_agents}</span>
                        </div>
                        
                        <div className="pt-4 border-t border-blue-50">
                            <Link href="/agents" className="block w-full py-2 px-4 bg-blue-50 text-blue-600 rounded-lg text-center font-medium hover:bg-blue-100 transition-colors">
                                Kelola Agen
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
