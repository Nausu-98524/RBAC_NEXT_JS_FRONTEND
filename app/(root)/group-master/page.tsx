"use client";

import InputBox from "@/components/ui/InputBox";
import Switch from "@/components/ui/Switch";
import Button from "@/components/ui/Button";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { API } from "@/services/api.services";
import { ApiResponse } from "@/types/apiResponseTypes";
import { GroupResponse } from "@/types/user-permission/groupMaster";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { BiPencil, BiTrash, BiPlus } from "react-icons/bi";
import { FiChevronLeft, FiChevronRight, FiRefreshCw } from "react-icons/fi";
import { setFocus } from "@/components/common/commonValidation";
import SelectBox from "@/components/ui/SelectBox";

const GroupMaster = () => {
    // List state
    const [groups, setGroups] = useState<GroupResponse[]>([]);
    const [loading, setLoading] = useState(true);

    // Pagination state
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // Search and filter state (drafts)
    const [searchQuery, setSearchQuery] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");

    // Applied search and filter state
    const [appliedSearchQuery, setAppliedSearchQuery] = useState("");
    const [appliedActiveFilter, setAppliedActiveFilter] = useState("all");

    // Modal state
    const [isModalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"create" | "edit">("create");
    const [groupName, setGroupName] = useState("");
    const [groupActive, setGroupActive] = useState(true);
    const [currentGroupId, setCurrentGroupId] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Confirmation modal state
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<{ id: number; name: string } | null>(null);

    // Permissions
    const { getPagePermissions } = useAuth();
    const { can_add: canAdd, can_edit: canEdit, can_delete: canDelete } = getPagePermissions('/group-master');

    // Fetch groups
    const getGroups = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {
                page,
                limit: pageSize
            };

            if (appliedSearchQuery.trim()) {
                params.search_field = "name";
                params.search_match = "contains";
                params.search_value = appliedSearchQuery.trim();
            }

            if (appliedActiveFilter === "active") {
                params.active = true;
            } else if (appliedActiveFilter === "inactive") {
                params.active = false;
            }

            const response = await API.get<ApiResponse<GroupResponse[]>>('/groups/get-all-groups', params);

            if (response.success) {
                setGroups(response.data || []);
                if (response.meta) {
                    setTotalPages(response.meta.total_pages || 1);
                    setTotal(response.meta.total || 0);
                }
            } else {
                toast.error(response.message || "Failed to retrieve groups.");
            }
        } catch (error: any) {
            toast.error(error.message || "Error fetching groups.");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, appliedSearchQuery, appliedActiveFilter]);

    // Fetch on filters change, page size, or pagination
    useEffect(() => {
        getGroups();
    }, [page, pageSize, appliedSearchQuery, appliedActiveFilter, getGroups]);

    // Reset pagination to page 1 on filter or page size changes
    useEffect(() => {
        setPage(1);
    }, [appliedSearchQuery, appliedActiveFilter, pageSize]);

    // Open Modal for creation
    const handleOpenCreateModal = () => {
        setModalMode("create");
        setGroupName("");
        setGroupActive(true);
        setCurrentGroupId(null);
        setModalOpen(true);
    };

    // Open Modal for editing
    const handleOpenEditModal = (group: GroupResponse) => {
        setModalMode("edit");
        setGroupName(group.name);
        setGroupActive(group.is_active);
        setCurrentGroupId(group.id);
        setModalOpen(true);
    };

    useEffect(() => {
        if (isModalOpen) {
            setFocus("group-name")
        }
    }, [isModalOpen])

    // Reset form fields to default/original values
    const handleReset = () => {
        if (modalMode === "create") {
            setGroupName("");
            setGroupActive(true);
        } else if (currentGroupId) {
            const group = groups.find(g => g.id === currentGroupId);
            if (group) {
                setGroupName(group.name);
                setGroupActive(group.is_active);
            }
        }
    };

    // Filter action handlers
    const handleApplyFilters = () => {
        setAppliedSearchQuery(searchQuery);
        setAppliedActiveFilter(activeFilter);
        setPage(1);
    };

    const handleClearFilters = () => {
        setSearchQuery("");
        setActiveFilter("all");
        setAppliedSearchQuery("");
        setAppliedActiveFilter("all");
        setPage(1);
    };

    const isFilterChanged = searchQuery !== appliedSearchQuery || activeFilter !== appliedActiveFilter;
    const isFilterApplied = appliedSearchQuery !== "" || appliedActiveFilter !== "all";

    // Submit group changes (create or edit)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!groupName.trim()) {
            toast.error("Please enter a valid group name");
            return;
        }

        try {
            setSubmitting(true);
            if (modalMode === "create") {
                const response = await API.post<ApiResponse<GroupResponse>>('/groups/create-group', {
                    name: groupName.trim(),
                    is_active: groupActive
                });

                if (response.success) {
                    toast.success(response.message || "Group created successfully.");
                    setModalOpen(false);
                    getGroups();
                } else {
                    toast.error(response.message || "Failed to create group.");
                }
            } else if (modalMode === "edit" && currentGroupId) {
                const response = await API.put<ApiResponse<GroupResponse>>(`/groups/update-group/${currentGroupId}`, {
                    name: groupName.trim(),
                    is_active: groupActive
                });

                if (response.success) {
                    toast.success(response.message || "Group updated successfully.");
                    setModalOpen(false);
                    getGroups();
                } else {
                    toast.error(response.message || "Failed to update group.");
                }
            }
        } catch (error: any) {
            toast.error(error.message || "An unexpected error occurred.");
        } finally {
            setSubmitting(false);
        }
    };

    // Delete group trigger (opens confirmation modal)
    const handleDeleteGroup = (id: number, name: string) => {
        setGroupToDelete({ id, name });
        setConfirmOpen(true);
    };

    // Confirm deletion action
    const handleConfirmDelete = async () => {
        if (!groupToDelete) return;

        try {
            setSubmitting(true);
            const response = await API.delete<ApiResponse<any>>(`/groups/delete-group/${groupToDelete.id}`);
            if (response.success) {
                toast.success(response.message || "Group deleted successfully.");
                getGroups();
            } else {
                toast.error(response.message || "Failed to delete group.");
            }
        } catch (error: any) {
            toast.error(error.message || "Error deleting group.");
        } finally {
            setSubmitting(false);
            setConfirmOpen(false);
            setGroupToDelete(null);
        }
    };


    return (
        <div className="space-y-4">
            {/* Header section */}
            <div
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Group Master</h2>

                </div>
                <div className="flex items-center gap-4">
                    <Button
                        onClick={() => getGroups()}
                        color={"close"}
                        text="Refresh"
                        icon={<FiRefreshCw size={18} />}
                    />
                    {canAdd && (
                        <Button
                            onClick={() => {
                                if (!isModalOpen) {
                                    handleOpenCreateModal();
                                } else {
                                    setModalOpen(false);
                                }
                            }}
                            color={isModalOpen ? "close" : "primary"}
                            text={isModalOpen ? 'Hide Form' : 'Create Group'}
                        />
                    )}
                </div>

            </div>

            {isModalOpen && (
                <form onSubmit={handleSubmit} className="p-4 bg-white rounded-xl border border-slate-200">

                    <h3 className="text-lg font-bold text-slate-800 mb-4">
                        {modalMode === 'create' ? 'Create New Group' : 'Edit Group Details'}
                    </h3>

                    <div className="space-y-2 grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
                        <InputBox
                            id="group-name"
                            label="Group Name"
                            placeholder="e.g. Sales, Operations"
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            disabled={submitting}
                            required
                        />
                        <Switch
                            id="is_active"
                            checked={groupActive}
                            onChange={(checked) => setGroupActive(checked)}
                            disabled={submitting}
                            label="Active"
                        />
                    </div>
                    <div className="flex justify-start gap-3 pt-4">
                        <Button
                            type="submit"
                            color="primary"
                            disabled={submitting}
                            text={submitting ? 'Saving...' : 'Save Changes'}
                        />
                        <Button
                            type="button"
                            color="red"
                            disabled={submitting}
                            text={'Reset'}
                            onClick={handleReset}
                        />
                    </div>
                </form>
            )}
            <div>
                {/* Filter section */}
                <div className=" bg-white p-4 mb-2 rounded-xl border border-slate-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-2">
                        Filter
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
                        <InputBox
                            id="filter-group-name"
                            placeholder="Search by group name..."
                            className="py-1"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={submitting}
                        />

                        <SelectBox
                            id="filter-group-active"
                            value={activeFilter}
                            onChange={(e) => setActiveFilter(e.target.value)}
                            disabled={submitting}
                        >
                            <option value="all">All Statuses</option>
                            <option value="active">Active Only</option>
                            <option value="inactive">Inactive Only</option>
                        </SelectBox>

                        <div className="flex items-center gap-2 col-span-1">
                            <Button
                                color="green"
                                disabled={!isFilterChanged || submitting}
                                text={'Apply'}
                                onClick={handleApplyFilters}
                            />
                            {isFilterApplied && (
                                <Button
                                    color="red"
                                    disabled={submitting}
                                    text={'Clear'}
                                    onClick={handleClearFilters}
                                />
                            )}
                        </div>

                    </div>

                </div>

                {/* Data list Table */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Total Records: <span className="text-slate-800 font-bold">{total}</span>
                        </p>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 font-medium">Page Size:</span>
                            <div className="w-20">
                                <SelectBox
                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                    value={pageSize.toString()}
                                    disabled={submitting}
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
                        {loading ? (
                            <div className="flex h-48 items-center justify-center text-primary text-sm font-medium">
                                <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent mr-2"></div>
                            </div>
                        ) : groups.length === 0 ? (
                            <div className="flex h-48 flex-col items-center justify-center text-slate-400 text-xs gap-1">
                                No user groups matched search criteria.
                            </div>
                        ) : (
                            <div>

                                <table className="common-table">
                                    <thead>
                                        <tr>
                                            {(canEdit || canDelete) && <th>Action</th>}
                                            <th>Group Name</th>
                                            <th>Status</th>
                                            <th>Created By</th>
                                            <th>Created At</th>
                                            <th>Modified By</th>
                                            <th>Modified At</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {groups.map((item) => (
                                            <tr key={item.id}>
                                                {(canEdit || canDelete) && (
                                                    <td>
                                                        <div className="flex gap-2">
                                                            {canEdit && (
                                                                <button
                                                                    onClick={() => handleOpenEditModal(item)}
                                                                    className="text-sm font-normal text-blue-500 cursor-pointer hover:text-blue-700"
                                                                    title="Edit group details"
                                                                  >
                                                                    <BiPencil size={16} />
                                                                </button>
                                                            )}
                                                            {canDelete && item.name !== 'Admin' && (
                                                                <button
                                                                    onClick={() => handleDeleteGroup(item.id, item.name)}
                                                                    className="text-sm font-normal text-red-500 cursor-pointer hover:text-red-700"
                                                                    title="Delete user group"
                                                                  >
                                                                    <BiTrash size={16} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                                <td>{item.name}</td>
                                                <td>
                                                    {item.is_active ? (
                                                        <span className="inline-flex items-center rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-600 ring-1 ring-inset ring-green-600">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-md bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </td>
                                                <td>{item.created_by_name || 'System'}</td>
                                                <td>
                                                    {item.created_at ? new Date(item.created_at).toLocaleString() : 'N/A'}
                                                </td>
                                                <td>{item.modified_by_name || 'System'}</td>
                                                <td>
                                                    {item.modified_at ? new Date(item.modified_at).toLocaleString() : 'N/A'}
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Pagination controls */}
                    {!loading && groups.length > pageSize && (
                        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 bg-slate-50/50">
                            <span className="text-xs text-slate-500 font-medium">
                                Showing page <strong className="text-slate-800">{page}</strong> of <strong className="text-slate-800">{totalPages}</strong> ({total} records total)
                            </span>
                            <div className="flex gap-2">
                                <button
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer shadow-xs"
                                >
                                    <FiChevronLeft size={16} />
                                </button>
                                <button
                                    disabled={page >= totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer shadow-xs"
                                >
                                    <FiChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmationModal
                isOpen={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Group"
                message={`Are you sure you want to delete the group "${groupToDelete?.name}"? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                type="danger"
                loading={submitting}
            />
        </div>
    )
};

export default GroupMaster;