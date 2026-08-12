'use client'
import React, { useState, useEffect } from 'react'
import AdminHeader from '@/components/layout/AdminHeader'
import AdminSidebar from '@/components/layout/AdminSidebar'
import Unauthorized from '@/components/common/Unauthorized'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import GlobalLoader from '@/components/common/GlobalLoader'

const Layout = ({ children }: { children: React.ReactNode }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const pathname = usePathname();
    const router = useRouter();
    const { user, globalLoading, navItems, navLoading } = useAuth();
    const isLoginPage = pathname === '/login';

    useEffect(() => {
        if (!globalLoading && !user && !isLoginPage) {
            router.replace('/login');
        }
    }, [globalLoading, user, isLoginPage, router]);

    if (!user && !isLoginPage) {
        return null;
    }

    if (isLoginPage) {
        return <>{children}</>;
    }

    const hasPermission = pathname === '/dashboard' || pathname === '/' || navItems.some(folder =>
        folder.pages && folder.pages.some(page => page.route_path === pathname)
    );

    return (
        <div className="flex h-screen w-screen overflow-hidden">
            {/* Admin Sidebar */}
            <AdminSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Main Content Area */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Admin Header */}
                <AdminHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

                {/* Content Body */}
                <main className="flex-1 overflow-y-auto p-2">
                    {navLoading ? (
                        <div className="flex h-full items-center justify-center">
                            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#1649A2] border-t-white" />
                        </div>
                    ) : hasPermission ? (
                        children
                    ) : (
                        <Unauthorized />
                    )}
                </main>
            </div>
            {
                globalLoading && <GlobalLoader />
            }
        </div>
    )
}

export default Layout


