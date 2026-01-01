import React from 'react';
import { Link, usePage, router } from '@inertiajs/react';

export default function Layout({ children }) {
    const { url, props } = usePage();
    const user = props.auth?.user;

    const isActive = (path) => url.startsWith(path);

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="flex min-h-screen bg-blue-50 font-sans text-gray-800">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-xl fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300">
                {/* Logo Area */}
                <div className="h-20 flex items-center px-8 border-b border-blue-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-blue-200 shadow-lg">
                            C
                        </div>
                        <h1 className="text-xl font-bold text-gray-800 tracking-tight">
                            Clean<span className="text-blue-600">Bandung</span>
                        </h1>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                    <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                        Menu Utama
                    </p>
                    
                    <Link
                        href="/dashboard"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                            isActive('/dashboard')
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                                : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                        }`}
                    >
                        <svg className={`w-5 h-5 ${isActive('/dashboard') ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                        <span className="font-medium">Dashboard</span>
                    </Link>

                    <Link
                        href="/tasks/create"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                            isActive('/tasks/create')
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                                : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                        }`}
                    >
                        {/* Flat Plus Icon */}
                        <svg className={`w-5 h-5 ${isActive('/tasks/create') ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="font-medium">Buat Pesanan</span>
                    </Link>
                    <Link
                        href="/tasks"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                            url === '/tasks' || url.startsWith('/tasks?') 
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                                : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                        }`}
                    >
                        {/* Flat List Icon */}
                        <svg className={`w-5 h-5 ${url === '/tasks' || url.startsWith('/tasks?') ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                        <span className="font-medium">Daftar Tugas</span>
                    </Link>

                    <Link
                        href="/agents"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                            url.startsWith('/agents')
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                                : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                        }`}
                    >
                        <svg className={`w-5 h-5 ${url.startsWith('/agents') ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="font-medium">Data Agen</span>
                    </Link>

                    <Link
                        href="/whatsapp-connect"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                            url.startsWith('/whatsapp-connect')
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                                : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                        }`}
                    >
                        <svg className={`w-5 h-5 ${url.startsWith('/whatsapp-connect') ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        <span className="font-medium">WhatsApp Connect</span>
                    </Link>
                </nav>

                {/* User Profile / Footer Area */}
                <div className="p-4 border-t border-blue-100 bg-blue-50/50">
                    <div className="flex items-center gap-3 px-4 py-2">
                        <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold">
                            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-gray-800">{user?.name || 'Admin'}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email || 'CleanBandung'}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full mt-3 flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Keluar
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 ml-64 p-8 transition-all duration-300">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
