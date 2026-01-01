import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import Layout from '../Layouts/Layout';
import AssignModal from '../Components/AssignModal';

export default function TaskList({ tasks, currentStatus }) {
    const [selectedTask, setSelectedTask] = useState(null);
    const [statusFilter, setStatusFilter] = useState(currentStatus || 'all');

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

    const handleFilterChange = (status) => {
        setStatusFilter(status);
        router.get('/tasks', { status }, { preserveState: true });
    };

    const handleAssignSuccess = () => {
        router.reload();
    };

    return (
        <Layout>

            <div className="px-4 sm:px-0">
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Daftar Tugas</h2>
                        <p className="mt-1 text-gray-500">
                            Total: <span className="font-semibold text-blue-600">{tasks.length}</span> tugas
                        </p>
                    </div>
                    <a
                        href="/tasks/create"
                        className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 transition-all flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Buat Tugas Baru
                    </a>
                </div>

                {/* Filter Tabs */}
                {/* Filter Tabs */}
                <div className="mb-6 overflow-x-auto pb-2 sm:pb-0">
                    <div className="bg-gray-100/80 p-1 rounded-xl inline-flex items-center">
                        {['all', 'unassigned', 'assigned', 'accepted', 'rejected', 'done', 'cancelled'].map((status) => (
                            <button
                                key={status}
                                onClick={() => handleFilterChange(status)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                                    statusFilter === status
                                        ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                                }`}
                            >
                                {status === 'all' ? 'Semua' : statusLabels[status].replace(/^[^\s]+\s/, '')}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tasks Grid */}
                {tasks.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-12 text-center">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-400">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">Tidak Ada Tugas</h3>
                        <p className="text-gray-500 text-sm">
                            {statusFilter === 'all' 
                                ? 'Belum ada tugas yang dibuat'
                                : `Tidak ada tugas dengan status ${statusLabels[statusFilter].replace(/^[^\s]+\s/, '')}`
                            }
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tasks.map((task) => (
                            <div
                                key={task.id}
                                className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden hover:shadow-md transition-all group"
                            >
                                <div className="p-5">
                                    {/* Header */}
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-base font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                                                {task.customer_name}
                                            </h3>
                                            <p className="text-xs text-gray-400 font-mono mt-0.5">
                                                {task.order_code}
                                            </p>
                                        </div>
                                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${statusColors[task.status]}`}>
                                            {statusLabels[task.status].replace(/^[^\s]+\s/, '')}
                                        </span>
                                    </div>

                                    {/* Details */}
                                    <div className="space-y-2.5 mb-5">
                                        <div className="flex items-start gap-3">
                                            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <p className="text-sm text-gray-600 line-clamp-2">{task.address}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <p className="text-sm text-gray-600">
                                                {new Date(task.booking_date).toLocaleDateString('id-ID', {
                                                    weekday: 'long',
                                                    day: 'numeric',
                                                    month: 'long'
                                                })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <p className="text-sm text-gray-600">
                                                {task.start_time} ({task.duration})
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                            </svg>
                                            <p className="text-sm text-gray-600">{task.package_type}</p>
                                        </div>
                                        {task.agent && (
                                            <div className="flex items-center gap-3 pt-2 border-t border-gray-50">
                                                <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                                                    {task.agent.name.charAt(0)}
                                                </div>
                                                <p className="text-sm text-gray-700 font-medium">
                                                    {task.agent.name}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        {(task.status === 'unassigned' || task.status === 'rejected') && (
                                            <button
                                                onClick={() => setSelectedTask(task)}
                                                className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                                                    task.status === 'rejected' 
                                                        ? 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                                                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                                }`}
                                            >
                                                {task.status === 'rejected' ? 'Assign Ulang' : 'Assign Agen'}
                                            </button>
                                        )}
                                        {task.status === 'accepted' && (
                                            <button
                                                onClick={() => {
                                                    if (confirm('Tandai tugas ini sebagai selesai?')) {
                                                        router.patch(`/tasks/${task.id}/status`, { status: 'done' }, {
                                                            preserveScroll: true,
                                                            onSuccess: () => router.reload()
                                                        });
                                                    }
                                                }}
                                                className="flex-1 px-3 py-2 bg-green-50 text-green-600 text-sm font-medium rounded-lg hover:bg-green-100 transition-colors"
                                            >
                                                ✓ Selesai
                                            </button>
                                        )}
                                        <a
                                            href={`/tasks/${task.id}`}
                                            className={`${['unassigned', 'rejected', 'accepted'].includes(task.status) ? 'flex-none w-10' : 'flex-1'} flex items-center justify-center px-3 py-2 border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 hover:text-gray-700 transition-colors`}
                                            title="Detail"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Assign Modal */}
            {selectedTask && (
                <AssignModal
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onSuccess={handleAssignSuccess}
                />
            )}
        </Layout>
    );
}
