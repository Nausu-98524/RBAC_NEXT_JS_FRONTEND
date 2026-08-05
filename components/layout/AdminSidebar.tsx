'use client'
import { useAuth } from '@/context/AuthContext';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react'
import toast from 'react-hot-toast';
import { BiShield } from 'react-icons/bi';
import { BsCartPlus, BsDatabase } from 'react-icons/bs';
import { CiImport } from 'react-icons/ci';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa';
import { FiBarChart2, FiUsers } from 'react-icons/fi';
import { IoClose, IoSettingsOutline } from 'react-icons/io5';
import { LuCircleUserRound, LuLayoutDashboard, LuShield } from 'react-icons/lu';
import { SlCalender } from 'react-icons/sl';


const navigation = [
    {
        "folder": "Dashboard",
        "icon": "DashboardOutlined",
        "sequence": 1,
        "pages": [
            { "name": "Dashboard", "route_path": "/dashboard", "sequence": 1 }
        ]
    },
    {
        "folder": "User & Permission",
        "icon": "SafetyCertificateOutlined",
        "sequence": 2,
        "pages": [
            { "name": "User Master", "route_path": "/user-master", "sequence": 1 },
            { "name": "Group Master", "route_path": "/group-master", "sequence": 2 },
            { "name": "Group Menu Access", "route_path": "/group-menu-access", "sequence": 3 },
            { "name": "User Menu Access", "route_path": "/user-menu-access", "sequence": 4 },
            { "name": "Change Password", "route_path": "/change-password", "sequence": 5 },
            { "name": "Reset Password", "route_path": "/reset-password", "sequence": 6 },
            { "name": "User Log Report", "route_path": "/user-log-report", "sequence": 7 }
        ]
    },
    {
        "folder": "Customer",
        "icon": "UserOutlined",
        "sequence": 3,
        "pages": [
            { "name": "Customer Master", "route_path": "/customer-master", "sequence": 1 }
        ]
    },
    {
        "folder": "Plan",
        "icon": "ScheduleOutlined",
        "sequence": 4,
        "pages": [
            { "name": "Plan Master", "route_path": "/plan-master", "sequence": 1 }
        ]
    },
    {
        "folder": "Order",
        "icon": "ShoppingCartOutlined",
        "sequence": 5,
        "pages": [
            { "name": "Order Master", "route_path": "/order-master", "sequence": 1 }
        ]
    },
    {
        "folder": "Settings",
        "icon": "SettingOutlined",
        "sequence": 6,
        "pages": [
            { "name": "General Settings", "route_path": "/general-settings", "sequence": 1 }
        ]
    },
    {
        "folder": "Master",
        "icon": "DatabaseOutlined",
        "sequence": 7,
        "pages": [
            { "name": "Master Config", "route_path": "/master-config", "sequence": 1 }
        ]
    },
    {
        "folder": "Import",
        "icon": "ImportOutlined",
        "sequence": 8,
        "pages": [
            { "name": "Data Import", "route_path": "/data-import", "sequence": 1 }
        ]
    },
    {
        "folder": "Reports",
        "icon": "BarChartOutlined",
        "sequence": 9,
        "pages": [
            { "name": "Report Analytics", "route_path": "/report-analytics", "sequence": 1 }
        ]
    },
    {
        "folder": "Affiliates",
        "icon": "TeamOutlined",
        "sequence": 10,
        "pages": [
            { "name": "Affiliates List", "route_path": "/affiliates-list", "sequence": 1 }
        ]
    }
]

const iconMap: Record<string, React.ComponentType<any>> = {
    DashboardOutlined: LuLayoutDashboard,
    SafetyCertificateOutlined: LuShield,
    UserOutlined: LuCircleUserRound,
    ScheduleOutlined: SlCalender,
    ShoppingCartOutlined: BsCartPlus,
    SettingOutlined: IoSettingsOutline,
    DatabaseOutlined: BsDatabase,
    ImportOutlined: CiImport,
    BarChartOutlined: FiBarChart2,
    TeamOutlined: FiUsers,
};

interface AdminSidebarProps {
    sidebarOpen?: boolean;
    setSidebarOpen?: (open: boolean) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({
    sidebarOpen: propSidebarOpen,
    setSidebarOpen: propSetSidebarOpen
}) => {
    const { user } = useAuth();
    const pathname = usePathname();
    const router = useRouter();

    const [localSidebarOpen, setLocalSidebarOpen] = useState(true);
    const sidebarOpen = propSidebarOpen !== undefined ? propSidebarOpen : localSidebarOpen;
    const setSidebarOpen = propSetSidebarOpen || setLocalSidebarOpen;

    const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

    const toggleFolder = (folderName: string, hasPages: boolean) => {
        if (!hasPages) {
            toast.error(`${folderName} folder is under construction.`);
            return;
        }
        setExpandedFolders(prev => ({ ...prev, [folderName]: !prev[folderName] }));
    };

    return (
        <>
            {/* Mobile Sidebar Backdrop Overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-20 bg-slate-950/60 backdrop-blur-xs md:hidden"
                />
            )}

            <aside
                className={`${sidebarOpen
                    ? 'w-64 translate-x-0'
                    : 'w-0 -translate-x-full md:w-20 md:translate-x-0'
                    } fixed inset-y-0 left-0 z-30 flex flex-col border-r border-slate-200 bg-white transition-all duration-300 md:static`}
            >
                {/* Sidebar Header */}
                <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 shrink-0">
                    <div className="flex items-center gap-2">

                        {sidebarOpen ? (
                            <Image
                                src="/images/Roinet-logo.svg"
                                alt="Roinet"
                                width={180}
                                height={90}
                                className="w-full object-contain"
                                priority
                            />
                        ) : (
                            <Image
                                src="/images/Roinet-logo-icon.png"
                                alt="Roinet"
                                width={100}
                                height={100}
                                className="w-12 h-12 object-contain"
                                priority
                            />
                        )
                        }
                    </div>
                    {sidebarOpen && (
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="rounded-lg p-1 text-slate-400 hover:bg-red-800 md:hidden"
                        >
                            <IoClose size={20} />
                        </button>
                    )}
                </div>

                {/* Sidebar Menu items */}
                <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                    {navigation?.map(folder => {
                        const FolderIcon = folder.icon && iconMap[folder.icon] ? iconMap[folder.icon] : IoSettingsOutline;
                        const hasPages = folder.pages.length > 0;
                        const isExpanded = !!expandedFolders[folder.folder];
                        const isFolderActive = folder.pages.some(p => p.route_path === pathname);

                        return (
                            <div key={folder.folder} className="space-y-1">
                                <button
                                    onClick={() => toggleFolder(folder.folder, hasPages)}
                                    className={`flex w-full items-center cursor-pointer ${sidebarOpen ? 'justify-between px-3' : 'justify-center px-0'
                                        } rounded-lg py-2 text-sm font-medium transition-all ${isFolderActive
                                            ? 'bg-blue-50 text-primary'
                                            : 'text-secondary '
                                        } hover:bg-blue-50 hover:text-primary`}
                                >
                                    <div className="flex items-center gap-3">
                                        <FolderIcon size={16} className={`${isFolderActive ? 'text-primary' : 'text-secondary'} hover:text-primary`} />
                                        {sidebarOpen && <span>{folder.folder}</span>}
                                    </div>
                                    {sidebarOpen && hasPages && (
                                        isExpanded ? <FaChevronDown size={12} className="text-slate-500" /> : <FaChevronRight size={12} className="text-slate-500" />
                                    )}
                                </button>

                                {/* Sub pages dropdown */}
                                {sidebarOpen && hasPages && isExpanded && (
                                    <div className="pl-4 space-y-1 py-1 ml-4">
                                        {folder.pages.map(page => {
                                            const isPageActive = pathname === page.route_path;
                                            return (
                                                <button
                                                    key={page.route_path}
                                                    onClick={() => router.push(page.route_path)}
                                                    className={`flex w-full rounded-md px-3 py-1 text-xs transition-all text-left cursor-pointer ${isPageActive
                                                        ? 'text-primary font-medium'
                                                        : 'text-secondary hover:text-primary'
                                                        }`}
                                                >
                                                    {page.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Sidebar Footer */}
                {/* <div className="border-t border-slate-800 p-4 bg-slate-950/40 shrink-0">
                    <div className="flex items-center gap-3 justify-center">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-blue-400 font-bold">
                            {user?.username ? user.username.substring(0, 2).toUpperCase() : 'US'}
                        </div>
                        {sidebarOpen && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-200 truncate">{user?.username || 'Guest'}</p>
                                <p className="text-xs text-slate-500 truncate">{user?.group_name || 'No Group'}</p>
                            </div>
                        )}
                    </div>
                </div> */}
            </aside>
        </>
    )
}

export default AdminSidebar
