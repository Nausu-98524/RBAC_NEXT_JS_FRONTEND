"use client";

import InputBox from "@/components/ui/InputBox";
import Switch from "@/components/ui/Switch";
import Button from "@/components/ui/Button";
import SelectBox from "@/components/ui/SelectBox";
import MobileInput from "@/components/ui/MobileInput";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { API } from "@/services/api.services";
import { ApiResponse } from "@/types/apiResponseTypes";
import { UserResponse } from "@/types/userContextType";
import { GroupResponse } from "@/types/user-permission/groupMaster";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { BiPencil, BiTrash } from "react-icons/bi";
import { FiChevronLeft, FiChevronRight, FiRefreshCw } from "react-icons/fi";
import { checkMobileValidation, checkPinValidation, setFocus } from "@/components/common/commonValidation";

const UserMaster = () => {
    // List state
    const [users, setUsers] = useState<UserResponse[]>([]);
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

    // Modal / Form state
    const [isModalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"create" | "edit">("create");

    // User fields state
    const [userCode, setUserCode] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [groupId, setGroupId] = useState<string | number>("");
    const [dateOfJoining, setDateOfJoining] = useState("");
    const [mobileNo, setMobileNo] = useState("");
    const [address, setAddress] = useState("");
    const [pinCode, setPinCode] = useState("");
    const [city, setCity] = useState("");
    const [isActive, setIsActive] = useState(true);

    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Confirmation modal state
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<{ id: number; name: string } | null>(null);

    // Permissions
    const { getPagePermissions } = useAuth();
    const { can_add: canAdd, can_edit: canEdit, can_delete: canDelete } = getPagePermissions('/user-master');

    console.log(canAdd, canEdit, canDelete)
    console.log(getPagePermissions('/user-master'), 'hhhhhhhhhhhh')

    // Fetch groups for the dropdown select box options
    const fetchGroups = useCallback(async () => {
        try {
            const response = await API.get<ApiResponse<GroupResponse[]>>('/groups/get-all-groups', {
                limit: 100,
                active: true
            });
            if (response.success) {
                setGroups(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching active groups:", error);
        }
    }, []);

    // Fetch users list
    const getUsers = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {
                page,
                limit: pageSize
            };

            if (appliedSearchQuery.trim()) {
                params.search_field = "username";
                params.search_match = "contains";
                params.search_value = appliedSearchQuery.trim();
            }

            if (appliedActiveFilter === "active") {
                params.active = true;
            } else if (appliedActiveFilter === "inactive") {
                params.active = false;
            }

            const response = await API.get<ApiResponse<UserResponse[]>>('/users/get-users', params);

            if (response.success) {
                setUsers(response.data || []);
                if (response.meta) {
                    setTotalPages(response.meta.total_pages || 1);
                    setTotal(response.meta.total || 0);
                }
            } else {
                toast.error(response.message || "Failed to retrieve users.");
            }
        } catch (error: any) {
            toast.error(error.message || "Error fetching users.");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, appliedSearchQuery, appliedActiveFilter]);

    // Initial groups and users fetch
    useEffect(() => {
        fetchGroups();
    }, [fetchGroups]);

    useEffect(() => {
        getUsers();
    }, [page, pageSize, appliedSearchQuery, appliedActiveFilter, getUsers]);

    // Reset pagination on filter or page size changes
    useEffect(() => {
        setPage(1);
    }, [appliedSearchQuery, appliedActiveFilter, pageSize]);

    // Focus on first element of form when open
    useEffect(() => {
        if (isModalOpen) {
            setFocus("user-code");
        }
    }, [isModalOpen]);

    // Open Modal for creation
    const handleOpenCreateModal = () => {
        setModalMode("create");
        setUserCode("");
        setUsername("");
        setEmail("");
        setPassword("");
        setGroupId("");
        setDateOfJoining("");
        setMobileNo("");
        setAddress("");
        setPinCode("");
        setCity("");
        setIsActive(true);
        setCurrentUserId(null);
        setModalOpen(true);
    };

    // Open Modal for editing
    const handleOpenEditModal = (user: UserResponse) => {
        setModalMode("edit");
        setUserCode(user.user_code);
        setUsername(user.username);
        setEmail(user.email);
        setPassword("");
        setGroupId(user.group_id);
        setDateOfJoining(user.date_of_joining ? user.date_of_joining.split('T')[0] : "");
        setMobileNo(user.mobile_no || "");
        setAddress(user.address || "");
        setPinCode(user.pin_code || "");
        setCity(user.city || "");
        setIsActive(user.is_active);
        setCurrentUserId(user.id);
        setModalOpen(true);
    };

    // Reset form fields to original/empty values
    const handleReset = () => {
        if (modalMode === "create") {
            setUserCode("");
            setUsername("");
            setEmail("");
            setPassword("");
            setGroupId("");
            setDateOfJoining("");
            setMobileNo("");
            setAddress("");
            setPinCode("");
            setCity("");
            setIsActive(true);
        } else if (currentUserId) {
            const user = users.find(u => u.id === currentUserId);
            if (user) {
                setUserCode(user.user_code);
                setUsername(user.username);
                setEmail(user.email);
                setPassword("");
                setGroupId(user.group_id);
                setDateOfJoining(user.date_of_joining ? user.date_of_joining.split('T')[0] : "");
                setMobileNo(user.mobile_no || "");
                setAddress(user.address || "");
                setPinCode(user.pin_code || "");
                setCity(user.city || "");
                setIsActive(user.is_active);
            }
        }
    };

    // Submit user details (create or edit)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userCode.trim()) {
            toast.error("Please enter a valid user code");
            return;
        }
        if (!username.trim()) {
            toast.error("Please enter a valid username");
            return;
        }
        if (!email.trim()) {
            toast.error("Please enter a valid email");
            return;
        }
        if (modalMode === "create" && !password) {
            toast.error("Please enter a password");
            return;
        }
        if (!groupId) {
            toast.error("Please select a group");
            return;
        }
        if (!dateOfJoining) {
            toast.error("Please select date of joining");
            return;
        }
        if (!mobileNo || mobileNo.length !== 10) {
            toast.error("Please enter a valid 10-digit mobile number");
            return;
        }

        const payload: any = {
            user_code: userCode.trim(),
            username: username.trim(),
            email: email.trim(),
            group_id: Number(groupId),
            date_of_joining: dateOfJoining,
            mobile_no: mobileNo.trim(),
            address: address.trim(),
            pin_code: pinCode.trim(),
            city: city.trim(),
            is_active: isActive
        };

        if (modalMode === "create" || password) {
            payload.password = password;
        }

        try {
            setSubmitting(true);
            if (modalMode === "create") {
                const response = await API.post<ApiResponse<UserResponse>>('/users/create-user', payload);
                if (response.success) {
                    toast.success(response.message || "User created successfully.");
                    setModalOpen(false);
                    getUsers();
                } else {
                    toast.error(response.message || "Failed to create user.");
                }
            } else if (modalMode === "edit" && currentUserId) {
                const response = await API.put<ApiResponse<UserResponse>>(`/users/update-user/${currentUserId}`, payload);
                if (response.success) {
                    toast.success(response.message || "User updated successfully.");
                    setModalOpen(false);
                    getUsers();
                } else {
                    toast.error(response.message || "Failed to update user.");
                }
            }
        } catch (error: any) {
            toast.error(error.message || "An unexpected error occurred.");
        } finally {
            setSubmitting(false);
        }
    };

    // Delete user handler
    const handleDeleteUser = (id: number, name: string) => {
        setUserToDelete({ id, name });
        setConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!userToDelete) return;

        try {
            setSubmitting(true);
            const response = await API.delete<ApiResponse<any>>(`/users/delete-user/${userToDelete.id}`);
            if (response.success) {
                toast.success(response.message || "User deleted successfully.");
                getUsers();
            } else {
                toast.error(response.message || "Failed to delete user.");
            }
        } catch (error: any) {
            toast.error(error.message || "Error deleting user.");
        } finally {
            setSubmitting(false);
            setConfirmOpen(false);
            setUserToDelete(null);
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

    return (
        <div className="space-y-4">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">User Master</h2>
                </div>
                <div className="flex items-center gap-4">
                    <Button
                        onClick={() => getUsers()}
                        color="close"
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
                            text={isModalOpen ? 'Hide Form' : 'Create User'}
                        />
                    )}
                </div>
            </div>

            {/* Modal Form */}
            {isModalOpen && (
                <form onSubmit={handleSubmit} className="p-4 bg-white rounded-xl border border-slate-200 animate-fade-in">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">
                        {modalMode === 'create' ? 'Create New User' : 'Edit User Details'}
                    </h3>

                    <div className="space-y-2 grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4 items-end">
                        <InputBox
                            id="user-code"
                            label="User Code"
                            placeholder="e.g. 1001"
                            value={userCode}
                            onChange={(e) => setUserCode(e.target.value)}
                            disabled={submitting}
                            required
                        />
                        <InputBox
                            id="username"
                            label="Full Name"
                            placeholder="e.g. Dipak Kalal"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            disabled={submitting}
                            required
                        />
                        <InputBox
                            id="email"
                            type="email"
                            label="Email Address"
                            placeholder="e.g. name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={submitting}
                            required
                        />
                        <InputBox
                            id="password"
                            type="password"
                            label="Password"
                            placeholder={modalMode === 'edit' ? 'Leave blank to keep current' : '••••••••'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={submitting}
                            required={modalMode === 'create'}
                        />
                        <SelectBox
                            id="group-id"
                            label="Select Group"
                            value={groupId.toString()}
                            onChange={(e) => setGroupId(e.target.value)}
                            disabled={submitting}
                            required
                        >
                            <option value="">Choose a Group</option>
                            {groups.map((group) => (
                                <option key={group.id} value={group.id}>
                                    {group.name}
                                </option>
                            ))}
                        </SelectBox>
                        <InputBox
                            id="date-of-joining"
                            type="date"
                            label="Date of Joining"
                            value={dateOfJoining}
                            onChange={(e) => setDateOfJoining(e.target.value)}
                            disabled={submitting}
                            required
                        />
                        <MobileInput
                            id="mobile-no"
                            label="Mobile Number"
                            value={mobileNo}
                            onChange={(e) => setMobileNo(checkMobileValidation(e.target.value))}
                            disabled={submitting}
                            required
                        />
                        <InputBox
                            id="pin-code"
                            label="PIN Code"
                            placeholder="6-digit PIN"
                            value={pinCode}
                            onChange={(e) => setPinCode(checkPinValidation(e.target.value))}
                            disabled={submitting}
                        />
                        <InputBox
                            id="city"
                            label="City"
                            placeholder="City Name"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            disabled={submitting}
                        />
                        <InputBox
                            id="address"
                            label="Address"
                            placeholder="Street Name, House No."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            disabled={submitting}
                        />
                        <div className="pb-3">
                            <Switch
                                id="is_active"
                                checked={isActive}
                                onChange={(checked) => setIsActive(checked)}
                                disabled={submitting}
                                label="Active Status"
                            />
                        </div>

                    </div>

                    <div className="flex justify-start gap-3 pt-4 border-t border-slate-100 mt-4">
                        <Button
                            type="submit"
                            color="primary"
                            disabled={submitting}
                            text={submitting ? 'Saving...' : modalMode === 'create' ? 'Save User' : 'Update User'}
                        />
                        <Button
                            type="button"
                            color="red"
                            disabled={submitting}
                            text="Reset"
                            onClick={handleReset}
                        />
                    </div>
                </form>
            )}

            {/* Filter Section */}
            <div>
                <div className="bg-white p-4 mb-2 rounded-xl border border-slate-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-2">Filters</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
                        <InputBox
                            id="filter-username"
                            placeholder="Search by full name..."
                            className="py-1"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={submitting}
                        />
                        <SelectBox
                            id="filter-active"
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
                                text="Apply"
                                onClick={handleApplyFilters}
                            />
                            {isFilterApplied && (
                                <Button
                                    color="red"
                                    disabled={submitting}
                                    text="Clear"
                                    onClick={handleClearFilters}
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* Table Data List */}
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
                        ) : users.length === 0 ? (
                            <div className="flex h-48 flex-col items-center justify-center text-slate-400 text-xs gap-1">
                                No users matched filter criteria.
                            </div>
                        ) : (
                            <table className="common-table">
                                <thead>
                                    <tr>
                                        {(canEdit || canDelete) && <th>Action</th>}
                                        <th>User Code</th>
                                        <th>Name</th>
                                        <th>Email Id</th>
                                        <th>Mobile No</th>
                                        <th>Group Name</th>
                                        <th>Joining Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((item) => (
                                        <tr key={item.id}>
                                            {(canEdit || canDelete) && (
                                                <td>
                                                    <div className="flex gap-2">
                                                        {canEdit && (
                                                            <button
                                                                onClick={() => handleOpenEditModal(item)}
                                                                className="text-sm font-normal text-blue-500 cursor-pointer hover:text-blue-700"
                                                                title="Edit user details"
                                                            >
                                                                <BiPencil size={16} />
                                                            </button>
                                                        )}
                                                        {canDelete && (
                                                            <button
                                                                onClick={() => handleDeleteUser(item.id, item.username)}
                                                                className="text-sm font-normal text-red-500 cursor-pointer hover:text-red-700"
                                                                title="Delete user"
                                                            >
                                                                <BiTrash size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                            <td className="font-semibold text-slate-800">{item.user_code}</td>
                                            <td>{item.username}</td>
                                            <td>{item.email}</td>
                                            <td>{item.mobile_no}</td>
                                            <td>
                                                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                    {item.group_name || 'Unassigned'}
                                                </span>
                                            </td>
                                            <td>
                                                {item.date_of_joining ? new Date(item.date_of_joining).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td>
                                                {item.is_active ? (
                                                    <span className="inline-flex items-center rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-600 ring-1 ring-inset ring-green-600">
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
                                                        Inactive
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Pagination controls */}
                    {!loading && users.length > 10 && (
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

            {/* Custom Confirmation Modal */}
            <ConfirmationModal
                isOpen={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete User"
                message={`Are you sure you want to delete user "${userToDelete?.name}"? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                type="danger"
                loading={submitting}
            />
        </div>
    );
};

export default UserMaster;