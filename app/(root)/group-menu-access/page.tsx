'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { API } from '@/services/api.services';
import { ApiResponse } from '@/types/apiResponseTypes';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import SelectBox from '@/components/ui/SelectBox';
import { FiShield, FiKey, FiSave, FiLock, FiRefreshCw } from 'react-icons/fi';

// Define structures matching backend schemas and user-permission responses
interface GroupResponse {
    id: number;
    name: string;
    is_active: boolean;
}

interface PermissionItem {
    page_id: number;
    page_name: string;
    folder_name: string;
    can_view: boolean;
    can_add: boolean;
    can_edit: boolean;
    can_delete: boolean;
}

export default function GroupMenuAccessPage() {
    const { user } = useAuth();

    // Permissions check - placeholder until dynamic RBAC routing is unified in AuthContext
    const canView = true;
    const canEdit = true;

    // Component State
    const [groups, setGroups] = useState<GroupResponse[]>([]);
    const [selectedGroupId, setSelectedGroupId] = useState<number | '0'>('0');
    const [permissions, setPermissions] = useState<PermissionItem[]>([]);

    const [loadingGroups, setLoadingGroups] = useState(true);
    const [loadingMatrix, setLoadingMatrix] = useState(false);
    const [saving, setSaving] = useState(false);

    /**
     * Fetch active security groups for the dropdown selector
     */
    const loadGroups = useCallback(async () => {
        try {
            setLoadingGroups(true);
            const response = await API.get<ApiResponse<GroupResponse[]>>('/groups/get-all-groups');

            if (response.success) {
                setGroups(response.data || []);
            } else {
                toast.error(response.message || 'Failed to load security groups');
            }
        } catch (err) {
            console.error('Failed to load groups:', err);
            setGroups([]);
        } finally {
            setLoadingGroups(false);
        }
    }, []);

    /**
     * Fetch the permission grid matrix for the selected security group
     */
    const loadPermissions = useCallback(async (groupId: number) => {
        try {
            setLoadingMatrix(true);
            const response = await API.get<ApiResponse<PermissionItem[]>>(`/permissions/get-group-permission/${groupId}`);

            if (response.success && response.data) {
                setPermissions(response.data);
            } else {
                toast.error(response.message || 'Failed to fetch group permissions');
            }
        } catch (err: any) {
            console.error('Failed to load permissions:', err);
            toast.error(err.message || 'Error loading permissions matrix');
        } finally {
            setLoadingMatrix(false);
        }
    }, []);

    // Load groups on initial mount
    useEffect(() => {
        loadGroups();
    }, [loadGroups]);

    // Reload permission matrix whenever the selected group changes
    useEffect(() => {
        if (selectedGroupId !== 0 && selectedGroupId !== '0') {
            loadPermissions(Number(selectedGroupId));
        } else {
            setPermissions([]);
        }
    }, [selectedGroupId, loadPermissions]);

    // Check if a group is currently selected
    const isGroupSelected = selectedGroupId !== 0 && selectedGroupId !== '0';

    /**
     * Toggle a single permission cell checkbox
     */
    const handleToggleCell = (pageId: number, field: keyof Omit<PermissionItem, 'page_id' | 'page_name' | 'folder_name'>) => {
        setPermissions(prev =>
            prev.map(item => {
                if (item.page_id === pageId) {
                    return { ...item, [field]: !item[field] };
                }
                return item;
            })
        );
    };

    /**
     * Group permissions list by folder names to display them organized in sections
     */
    const getGroupedPermissions = () => {
        const grouped: Record<string, PermissionItem[]> = {};
        permissions.forEach(item => {
            if (!grouped[item.folder_name]) {
                grouped[item.folder_name] = [];
            }
            grouped[item.folder_name].push(item);
        });
        return grouped;
    };

    /**
     * Bulk Action 1: Toggle an entire column (e.g. Can View) for all pages
     */
    const handleToggleColumn = (field: keyof Omit<PermissionItem, 'page_id' | 'page_name' | 'folder_name'>) => {
        const allChecked = permissions.every(p => p[field]);
        setPermissions(prev =>
            prev.map(p => ({ ...p, [field]: !allChecked }))
        );
    };

    /**
     * Bulk Action 2: Toggle all actions (row-wise) for a specific page
     */
    const handleToggleRow = (pageId: number) => {
        const item = permissions.find(p => p.page_id === pageId);
        if (!item) return;
        const allChecked = item.can_view && item.can_add && item.can_edit && item.can_delete;
        setPermissions(prev =>
            prev.map(p => {
                if (p.page_id === pageId) {
                    return {
                        ...p,
                        can_view: !allChecked,
                        can_add: !allChecked,
                        can_edit: !allChecked,
                        can_delete: !allChecked
                    };
                }
                return p;
            })
        );
    };

    /**
     * Bulk Action 3: Toggle a specific action (column-wise) or all actions under a menu folder category
     */
    const handleToggleFolder = (folderName: string, field?: keyof Omit<PermissionItem, 'page_id' | 'page_name' | 'folder_name'>) => {
        const folderItems = permissions.filter(p => p.folder_name === folderName);
        if (folderItems.length === 0) return;

        if (field) {
            const allChecked = folderItems.every(p => p[field]);
            setPermissions(prev =>
                prev.map(p => {
                    if (p.folder_name === folderName) {
                        return { ...p, [field]: !allChecked };
                    }
                    return p;
                })
            );
        } else {
            const allChecked = folderItems.every(p => p.can_view && p.can_add && p.can_edit && p.can_delete);
            setPermissions(prev =>
                prev.map(p => {
                    if (p.folder_name === folderName) {
                        return {
                            ...p,
                            can_view: !allChecked,
                            can_add: !allChecked,
                            can_edit: !allChecked,
                            can_delete: !allChecked
                        };
                    }
                    return p;
                })
            );
        }
    };

    /**
     * Save the updated permission matrix back to the server database
     */
    const handleSave = async () => {
        if (selectedGroupId === '0') return;
        setSaving(true);
        try {
            const payload = {
                permissions: permissions.map(p => ({
                    page_id: p.page_id,
                    can_view: p.can_view,
                    can_add: p.can_add,
                    can_edit: p.can_edit,
                    can_delete: p.can_delete
                }))
            };
            const response = await API.post<ApiResponse<any>>(`/permissions/create-group-permission/${selectedGroupId}`, payload);

            if (response.success) {
                toast.success('Group access permissions saved successfully!');
                loadPermissions(Number(selectedGroupId));
            } else {
                toast.error(response.message || 'Failed to update permissions.');
            }
        } catch (err: any) {
            console.error('Failed to save permissions:', err);
            toast.error(err.message || 'Failed to update group permissions matrix.');
        } finally {
            setSaving(false);
        }
    };

    const groupedPermissions = getGroupedPermissions();

    // Render access denied message if user permissions are insufficient
    if (!canView) {
        return (
            <div className="flex h-[60vh] flex-col items-center justify-center bg-white border border-slate-200 rounded-xl p-8 text-center text-red-500 shadow-sm max-w-2xl mx-auto mt-10">
                <FiLock size={48} className="mb-4 text-red-400" />
                <h3 className="text-lg font-bold">Unauthorized Page Access</h3>
                <p className="text-sm text-slate-500 mt-2">You do not possess the view privileges for the Group Menu Access module.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">

            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Group Permissions Matrix</h2>
                    <p className="text-sm text-slate-500">Assign page access permissions (View, Add, Edit, Delete) to system security groups.</p>
                </div>

                {isGroupSelected && canEdit && (
                    <button
                        onClick={handleSave}
                        disabled={saving || loadingMatrix}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/95 text-white px-5 py-2.5 text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                        {saving ? <FiRefreshCw className="animate-spin" size={14} /> : <FiSave size={14} />}
                        Save Changes
                    </button>
                )}

            </div>

            {/* Selection Panel card */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 w-full">
                    <div className="p-3 rounded-lg bg-blue-50 text-primary border border-blue-100 shrink-0">
                        <FiShield size={20} />
                    </div>
                    <div className="flex-1 sm:flex-none">
                        {loadingGroups ? (
                            <div>
                                <label className="block text-sm mb-1 font-semibold text-[#222325]">Select Security Group</label>
                                <div className="animate-pulse bg-slate-100 border border-slate-200 rounded-md h-8.5 w-60 flex items-center justify-start px-4 text-sm text-slate-500">Loading Groups...</div>
                            </div>
                        ) : (
                            <SelectBox
                                label="Select Security Group"
                                value={String(selectedGroupId)}
                                onChange={(e) => setSelectedGroupId(Number(e.target.value))}
                                className="min-w-60"
                            >
                                <option value="0">Select Group</option>
                                {groups.map(g => (
                                    <option key={g.id} value={g.id}>{g.name}</option>
                                ))}
                            </SelectBox>
                        )}
                    </div>
                </div>
            </div>

            {/* Matrix Data Grid Table */}
            {isGroupSelected ? (
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto custom-scrollbar">
                        {loadingMatrix ? (
                            <div className="flex h-72 items-center justify-center text-primary text-sm font-medium">
                                <FiRefreshCw className="animate-spin mr-3" size={18} />
                                Loading permissions matrix data...
                            </div>
                        ) : (
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="py-4 px-6 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-[35%]">
                                            Module / Screen Pages
                                        </th>
                                        <th className="py-4 px-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[12%]">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleColumn('can_view')}
                                                className="hover:text-primary transition-colors font-bold cursor-pointer inline-flex items-center gap-1 focus:outline-none"
                                            >
                                                View Menu
                                            </button>
                                        </th>
                                        <th className="py-4 px-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[12%]">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleColumn('can_add')}
                                                className="hover:text-primary transition-colors font-bold cursor-pointer inline-flex items-center gap-1 focus:outline-none"
                                            >
                                                Add Action
                                            </button>
                                        </th>
                                        <th className="py-4 px-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[12%]">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleColumn('can_edit')}
                                                className="hover:text-primary transition-colors font-bold cursor-pointer inline-flex items-center gap-1 focus:outline-none"
                                            >
                                                Edit Action
                                            </button>
                                        </th>
                                        <th className="py-4 px-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[12%]">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleColumn('can_delete')}
                                                className="hover:text-primary transition-colors font-bold cursor-pointer inline-flex items-center gap-1 focus:outline-none"
                                            >
                                                Delete Action
                                            </button>
                                        </th>
                                        <th className="py-4 px-6 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[17%]">
                                            Toggle Row
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(groupedPermissions).map(([folderName, items]) => {
                                        const allView = items.every(i => i.can_view);
                                        const allAdd = items.every(i => i.can_add);
                                        const allEdit = items.every(i => i.can_edit);
                                        const allDelete = items.every(i => i.can_delete);

                                        return (
                                            <React.Fragment key={folderName}>

                                                {/* Category Header Row (Folders) */}
                                                <tr className="bg-slate-100/60 border-y border-slate-200/80">
                                                    <td className="py-3 px-6 text-sm font-bold text-slate-800 flex items-center gap-2">
                                                        <FiKey className="text-primary" size={14} />
                                                        {folderName}
                                                    </td>
                                                    {/* Bulk Toggle Folder-wise Action Buttons */}
                                                    <td className="py-2 px-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleFolder(folderName, 'can_view')}
                                                            className="text-slate-400 hover:text-primary text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            {allView ? 'None' : 'All'}
                                                        </button>
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleFolder(folderName, 'can_add')}
                                                            className="text-slate-400 hover:text-primary text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            {allAdd ? 'None' : 'All'}
                                                        </button>
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleFolder(folderName, 'can_edit')}
                                                            className="text-slate-400 hover:text-primary text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            {allEdit ? 'None' : 'All'}
                                                        </button>
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleFolder(folderName, 'can_delete')}
                                                            className="text-slate-400 hover:text-primary text-xs font-bold transition-colors cursor-pointer"
                                                        >
                                                            {allDelete ? 'None' : 'All'}
                                                        </button>
                                                    </td>
                                                    <td className="py-2 px-6 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={allView && allAdd && allEdit && allDelete}
                                                            onChange={() => handleToggleFolder(folderName)}
                                                            className="h-4.5 w-4.5 rounded border-slate-300 bg-white text-primary focus:ring-primary focus:ring-offset-white cursor-pointer"
                                                        />
                                                    </td>
                                                </tr>

                                                {/* Page Rows (Subpages inside Folder Category) */}
                                                {items.map(item => (
                                                    <tr
                                                        key={item.page_id}
                                                        className="border-b border-slate-200/50 hover:bg-slate-50/50 transition-colors"
                                                    >
                                                        <td className="py-3 px-10 text-sm font-medium text-slate-700">
                                                            {item.page_name}
                                                        </td>

                                                        {/* Checkbox columns */}
                                                        <td className="py-3 px-2 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={item.can_view}
                                                                onChange={() => handleToggleCell(item.page_id, 'can_view')}
                                                                className="h-4.5 w-4.5 rounded border-slate-300 bg-white text-primary focus:ring-primary focus:ring-offset-white cursor-pointer"
                                                            />
                                                        </td>
                                                        <td className="py-3 px-2 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={item.can_add}
                                                                onChange={() => handleToggleCell(item.page_id, 'can_add')}
                                                                className="h-4.5 w-4.5 rounded border-slate-300 bg-white text-primary focus:ring-primary focus:ring-offset-white cursor-pointer"
                                                            />
                                                        </td>
                                                        <td className="py-3 px-2 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={item.can_edit}
                                                                onChange={() => handleToggleCell(item.page_id, 'can_edit')}
                                                                className="h-4.5 w-4.5 rounded border-slate-300 bg-white text-primary focus:ring-primary focus:ring-offset-white cursor-pointer"
                                                            />
                                                        </td>
                                                        <td className="py-3 px-2 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={item.can_delete}
                                                                onChange={() => handleToggleCell(item.page_id, 'can_delete')}
                                                                className="h-4.5 w-4.5 rounded border-slate-300 bg-white text-primary focus:ring-primary focus:ring-offset-white cursor-pointer"
                                                            />
                                                        </td>

                                                        {/* Row Bulk Toggle Checkbox */}
                                                        <td className="py-3 px-6 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={item.can_view && item.can_add && item.can_edit && item.can_delete}
                                                                onChange={() => handleToggleRow(item.page_id)}
                                                                className="h-4.5 w-4.5 rounded border-slate-300 bg-white text-primary focus:ring-primary focus:ring-offset-white cursor-pointer"
                                                            />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </React.Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-12 text-center text-slate-500 w-full mx-auto">
                    <FiShield size={44} className="mx-auto mb-4 text-slate-300 animate-pulse" />
                    <h3 className="text-base font-semibold text-slate-700">No Security Group Selected</h3>
                    <p className="text-xs text-slate-400 mt-1.5 max-w-md mx-auto">
                        Please select a security group from the dropdown list above to fetch, edit, and configure its menu page access permission matrix.
                    </p>
                </div>
            )}

        </div>
    );
}
