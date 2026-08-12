'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { API } from '@/services/api.services';
import { ApiResponse } from '@/types/apiResponseTypes';
import InputBox from '@/components/ui/InputBox';
import Button from '@/components/ui/Button';
import SelectBox from '@/components/ui/SelectBox';
import toast from 'react-hot-toast';
import { FiSearch, FiRefreshCw, FiCalendar, FiActivity, FiUser, FiInfo, FiChevronDown, FiChevronUp, FiSliders, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

// Structure of user item returned by active list API
interface UserItem {
    id: number;
    user_code: string;
    username: string;
}

interface UserLogItem {
    id: number;
    user_id: number | null;
    user_name: string;
    user_code: string | null;
    action: string;
    details: string | null;
    ip_address: string | null;
    created_at: string;
}

interface LogReportResponse {
    total: number;
    page: number;
    limit: number;
    items: UserLogItem[];
}

// Preset standard log actions mapping to friendly titles
const COMMON_ACTIONS = [
    { value: 'LOGIN', label: 'User Login' },
    { value: 'LOGOUT', label: 'User Logout' },
    { value: 'CHANGE_PASSWORD', label: 'Change Password' },
    { value: 'RESET_PASSWORD', label: 'Forced Password Reset' },
    { value: 'USER_CREATED', label: 'User Creation' },
    { value: 'USER_UPDATED', label: 'User Update' },
    { value: 'USER_DELETED', label: 'User Deletion' },
    { value: 'GROUP_CREATED', label: 'Group Creation' },
    { value: 'GROUP_UPDATED', label: 'Group Update' },
    { value: 'GROUP_DELETED', label: 'Group Deletion' },
    { value: 'PERMISSION_UPDATED', label: 'Permission Matrix Save' },
];

export default function UserLogReportPage() {
    // Filter mode states
    const [userFilterType, setUserFilterType] = useState<'dropdown' | 'custom'>('dropdown');
    const [actionFilterType, setActionFilterType] = useState<'dropdown' | 'custom'>('dropdown');

    // Filter values - Dropdowns
    const [selectedUserCode, setSelectedUserCode] = useState('0');
    const [selectedAction, setSelectedAction] = useState('0');

    // Filter values - Custom Type overrides
    const [userCode, setUserCode] = useState('');
    const [action, setAction] = useState('');

    // Filter values - Date Range & Pagination
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    // List & UI Loading States
    const [users, setUsers] = useState<UserItem[]>([]);
    const [logs, setLogs] = useState<UserLogItem[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [loadingUsers, setLoadingUsers] = useState(false);

    // UI details accordion expand
    const [expandedLogId, setExpandedLogId] = useState<number | null>(null);

    /**
     * Load active users database list to populate the select dropdown
     */
    const loadUsers = useCallback(async () => {
        try {
            setLoadingUsers(true);
            const response = await API.get<ApiResponse<UserItem[]>>('/users/get-users');
            if (response.success && response.data) {
                setUsers(response.data);
            }
        } catch (err) {
            console.error('Failed to load users for filter dropdown:', err);
        } finally {
            setLoadingUsers(false);
        }
    }, []);

    /**
     * Fetch paginated activity log reports matching current parameters
     */
    const loadLogs = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, any> = {
                page,
                limit,
            };

            // Parse User Filter
            if (userFilterType === 'dropdown') {
                if (selectedUserCode !== '0') {
                    params.user_code = selectedUserCode;
                }
            } else {
                if (userCode.trim()) {
                    params.user_code = userCode.trim();
                }
            }

            // Parse Action Filter
            if (actionFilterType === 'dropdown') {
                if (selectedAction !== '0') {
                    params.action = selectedAction;
                }
            } else {
                if (action.trim()) {
                    params.action = action.trim();
                }
            }

            if (startDate) params.start_date = startDate;
            if (endDate) params.end_date = endDate;

            const response = await API.get<ApiResponse<LogReportResponse>>('/logs/get-log-reports', params);

            if (response.success && response.data) {
                setLogs(response.data.items || []);
                setTotal(response.data.total || 0);
            } else {
                toast.error(response.message || 'Failed to fetch log reports.');
            }
        } catch (err: any) {
            console.error('Failed to load logs:', err);
            toast.error(err.message || 'Error occurred while fetching logs list.');
        } finally {
            setLoading(false);
        }
    }, [page, limit, userFilterType, selectedUserCode, userCode, actionFilterType, selectedAction, action, startDate, endDate]);

    // Load static dropdown choices on mount
    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    // Re-fetch logs grid when pagination parameters change
    useEffect(() => {
        loadLogs();
    }, [page, limit]);

    /**
     * Trigger search query submission
     */
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();

        if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
            toast.error('Start date cannot be after end date.');
            return;
        }

        setPage(1);
        loadLogs();
    };

    /**
     * Clear all filters and reload logs
     */
    const handleReset = () => {
        setUserCode('');
        setSelectedUserCode('0');
        setUserFilterType('dropdown');

        setAction('');
        setSelectedAction('0');
        setActionFilterType('dropdown');

        setStartDate('');
        setEndDate('');
        setPage(1);
        setExpandedLogId(null);
        // Let component useEffect handle loading default list
    };

    const toggleExpandRow = (logId: number) => {
        setExpandedLogId(prev => (prev === logId ? null : logId));
    };

    // Pagination descriptors
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit + 1;
    const endIndex = Math.min(page * limit, total);

    return (
        <div className="space-y-4">

            {/* Header Title Board */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">User Activity Logs</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Audit trail of system events, logins, updates, deletions, and administrative actions.</p>
                </div>
                <div>
                    <Button
                        text="Refresh Logs"
                        color="close"
                        onClick={loadLogs}
                        disabled={loading}
                        icon={<FiRefreshCw className={loading ? 'animate-spin' : ''} size={16} />}
                    />
                </div>
            </div>

            {/* Filter Control panel */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                <form onSubmit={handleSearch} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">

                        {/* User Selection Filter */}
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="block text-xs font-semibold text-[#222325]">User Code</label>
                                <button
                                    type="button"
                                    onClick={() => setUserFilterType(prev => prev === 'dropdown' ? 'custom' : 'dropdown')}
                                    className="text-[10px] text-primary font-bold hover:underline focus:outline-none cursor-pointer"
                                >
                                    {userFilterType === 'dropdown' ? 'Custom Input' : 'Select List'}
                                </button>
                            </div>
                            {userFilterType === 'dropdown' ? (
                                <SelectBox
                                    value={selectedUserCode}
                                    onChange={(e) => setSelectedUserCode(e.target.value)}
                                    disabled={loadingUsers}
                                >
                                    <option value="0">All Users</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.user_code}>
                                            {u.username} ({u.user_code})
                                        </option>
                                    ))}
                                </SelectBox>
                            ) : (
                                <InputBox
                                    value={userCode}
                                    onChange={(e) => setUserCode(e.target.value)}
                                    placeholder="Type User Code (e.g. USR102)"
                                />
                            )}
                        </div>

                        {/* Action Event Filter */}
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="block text-xs font-semibold text-[#222325]">Action Event</label>
                                <button
                                    type="button"
                                    onClick={() => setActionFilterType(prev => prev === 'dropdown' ? 'custom' : 'dropdown')}
                                    className="text-[10px] text-primary font-bold hover:underline focus:outline-none cursor-pointer"
                                >
                                    {actionFilterType === 'dropdown' ? 'Custom Input' : 'Select List'}
                                </button>
                            </div>
                            {actionFilterType === 'dropdown' ? (
                                <SelectBox
                                    value={selectedAction}
                                    onChange={(e) => setSelectedAction(e.target.value)}
                                >
                                    <option value="0">All Actions</option>
                                    {COMMON_ACTIONS.map(act => (
                                        <option key={act.value} value={act.value}>
                                            {act.label} ({act.value})
                                        </option>
                                    ))}
                                </SelectBox>
                            ) : (
                                <InputBox
                                    value={action}
                                    onChange={(e) => setAction(e.target.value)}
                                    placeholder="Type Action (e.g. LOGIN)"
                                />
                            )}
                        </div>

                        {/* Date Range Start Filter */}
                        <InputBox
                            id="start_date"
                            type="date"
                            label="Start Date"
                            placeholder="YYYY-MM-DD"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />

                        {/* Date Range End Filter */}
                        <InputBox
                            id="end_date"
                            type="date"
                            label="End Date"
                            placeholder="YYYY-MM-DD"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />

                    </div>

                    {/* Filter Actions Buttons bar */}
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                        <Button
                            text="Clear Filters"
                            color="close"
                            onClick={handleReset}
                            disabled={loading}
                        />
                        <Button
                            type="submit"
                            text="Apply Search"
                            color="primary"
                            icon={<FiSearch size={16} />}
                            disabled={loading}
                        />
                    </div>
                </form>
            </div>

            {/* Audit Logs Table Matrix */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                {/* Table Header Bar matching User Master */}
                <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Total Records: <span className="text-slate-800 font-bold">{total}</span>
                    </p>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-medium">Page Size:</span>
                        <div className="w-20">
                            <SelectBox
                                onChange={(e) => {
                                    setLimit(Number(e.target.value));
                                    setPage(1);
                                }}
                                value={limit.toString()}
                                disabled={loading}
                                className="py-1 text-xs"
                            >
                                <option value="10">10</option>
                                <option value="20">20</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </SelectBox>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                    <table className="common-table">
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>User</th>
                                <th>Action Event</th>
                                <th>IP Address</th>
                                <th className="text-center">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: limit }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td><div className="h-4 bg-slate-100 rounded w-4/5"></div></td>
                                        <td><div className="h-4 bg-slate-100 rounded w-3/4"></div></td>
                                        <td><div className="h-4 bg-slate-100 rounded w-1/2"></div></td>
                                        <td><div className="h-4 bg-slate-100 rounded w-2/3"></div></td>
                                        <td><div className="h-8 bg-slate-100 rounded w-16 mx-auto"></div></td>
                                    </tr>
                                ))
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-slate-400">
                                        <FiActivity size={36} className="mx-auto mb-3 text-slate-300 animate-bounce" />
                                        <p className="text-sm font-medium">No activity log entries found matching your query.</p>
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <React.Fragment key={log.id}>
                                        <tr
                                            className="cursor-pointer"
                                            onClick={() => toggleExpandRow(log.id)}
                                        >
                                            <td className="text-xs font-semibold text-slate-800">
                                                {new Date(log.created_at).toLocaleString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    second: '2-digit'
                                                })}
                                            </td>
                                            <td>
                                                <div className="flex flex-col">
                                                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                                                        <FiUser className="text-slate-400" size={12} /> {log.user_name}
                                                    </span>
                                                    {log.user_code && <span className="text-xs text-slate-400 font-mono mt-0.5">{log.user_code}</span>}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-primary border border-blue-100 font-mono">
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="text-xs font-mono text-slate-500">
                                                {log.ip_address || 'Unknown'}
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleExpandRow(log.id);
                                                    }}
                                                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 focus:outline-none cursor-pointer"
                                                >
                                                    {expandedLogId === log.id ? (
                                                        <>Hide <FiChevronUp /></>
                                                    ) : (
                                                        <>Show <FiChevronDown /></>
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                        {/* Nested row container detailing actions description */}
                                        {expandedLogId === log.id && (
                                            <tr className="bg-slate-50/50">
                                                <td colSpan={5} className="py-4 px-6 border-b border-slate-200">
                                                    <div className="flex gap-2.5 items-start bg-white border border-slate-200 rounded-lg p-4 shadow-3xs">
                                                        <FiInfo size={16} className="text-blue-500 shrink-0 mt-0.5" />
                                                        <div className="space-y-1 text-xs text-slate-600 flex-1">
                                                            <h4 className="font-bold text-slate-800 text-sm">Audit Details log #{log.id}</h4>
                                                            <p className="leading-relaxed bg-slate-50/80 rounded p-2.5 border border-slate-100 font-medium text-slate-700 whitespace-pre-wrap">
                                                                {log.details || 'No details available.'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer / Pagination matching User Master */}
                {!loading && logs.length > 0 && (
                    <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 bg-slate-50/50">
                        <span className="text-xs text-slate-500 font-medium">
                            Showing page <strong className="text-slate-800">{page}</strong> of <strong className="text-slate-800">{totalPages}</strong> ({total} records total)
                        </span>
                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(p => p - 1)}
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer shadow-xs flex items-center justify-center"
                            >
                                <FiChevronLeft size={16} />
                            </button>
                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer shadow-xs flex items-center justify-center"
                            >
                                <FiChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
}