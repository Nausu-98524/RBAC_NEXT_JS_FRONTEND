'use client'
import React, { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { usePathname, useRouter } from 'next/navigation'
import { FiMenu, FiClock, FiBell, FiLock, FiLogOut } from 'react-icons/fi'

interface AdminHeaderProps {
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
}

const AdminHeader: React.FC<AdminHeaderProps> = ({ sidebarOpen, setSidebarOpen }) => {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const [currentTime, setCurrentTime] = useState<string>('');
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    // Live clock update
    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
                weekday: 'short',
                month: 'short',
                day: 'numeric'
            }));
        };
        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <header className="flex h-16 shrink-0 items-center justify-between px-4 bg-white border-b border-slate-200">
            {/* Left side actions */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="rounded-lg p-1.5 text-secondary hover:text-primary cursor-pointer transition-colors"
                    aria-label="Toggle Sidebar"
                >
                    <FiMenu size={20} />
                </button>
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-6">
                {/* Live Clock */}
                {currentTime && (
                    <div className="hidden items-center gap-2 text-xs text-slate-400 md:flex">
                        <FiClock size={14} className="text-slate-500" />
                        <span>{currentTime}</span>
                    </div>
                )}


                {/* User Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-primary font-bold text-xl hover:bg-blue-100 transition-all text-left cursor-pointer"
                    >
                        {user?.username.charAt(0).toUpperCase()}
                    </button>

                    {profileDropdownOpen && (
                        <>
                            {/* Click backdrop to close dropdown */}
                            <div className="fixed inset-0 z-10" onClick={() => setProfileDropdownOpen(false)}></div>

                            <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-lg bg-white border border-slate-200 p-2 shadow-xl focus:outline-none z-20">
                                <div className="px-3 py-2 border-b border-slate-200 text-secondary mb-1">
                                    <p className="text-sm font-semibold text-secondary truncate">{user?.username}</p>
                                    <p className="text-sm font-semibold text-secondary truncate">Code: {user?.user_code}</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setProfileDropdownOpen(false);
                                        router.push('/change-password');
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-secondary hover:bg-blue-50 hover:text-primary transition-all text-left cursor-pointer"
                                >
                                    <FiLock size={15} />
                                    Change Password
                                </button>
                                <button
                                    onClick={() => {
                                        setProfileDropdownOpen(false);
                                        logout();
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-100 hover:text-red-700 transition-all text-left cursor-pointer"
                                >
                                    <FiLogOut size={15} />
                                    Sign Out
                                </button>
                            </div>
                        </>
                    )}
                </div>

            </div>
        </header>
    )
}

export default AdminHeader