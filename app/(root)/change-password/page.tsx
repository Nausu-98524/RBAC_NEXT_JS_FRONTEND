'use client';

import React, { useState } from 'react';
import { API } from '@/services/api.services';
import { ApiResponse } from '@/types/apiResponseTypes';
import InputBox from '@/components/ui/InputBox';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { FiLock } from 'react-icons/fi';
import { BiSave } from 'react-icons/bi';

export default function ChangePasswordPage() {
    // Form field states
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Error states
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    /**
     * Local client-side form validation
     */
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!oldPassword) {
            newErrors.oldPassword = 'Current password is required';
        }
        if (!newPassword) {
            newErrors.newPassword = 'New password is required';
        } else if (newPassword.length < 6) {
            newErrors.newPassword = 'New password must be at least 6 characters long';
        }
        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your new password';
        } else if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /**
     * Submit password change to the backend API
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setSubmitting(true);
        try {
            const payload = {
                old_password: oldPassword,
                new_password: newPassword,
            };

            const response = await API.post<ApiResponse<any>>('/auth/change-password', payload);

            if (response.success) {
                toast.success('Your password has been changed successfully!');
                // Reset form fields
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setErrors({});
            } else {
                toast.error(response.message || 'Failed to change password.');
            }
        } catch (err: any) {
            console.error('Password change error:', err);
            toast.error(err.message || 'Error occurred while updating password.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">

            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
                <div>
                    <h2 className="text-xl font-bold text-slate-800"> Change Password </h2>
                </div>

            </div>



            {/* Form Card */}
            <div className="bg-white rounded-xl border border-slate-200  p-4">
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Header Icon Indicator */}
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-2">
                        <div className="p-2.5 rounded-lg bg-blue-50 text-primary border border-blue-100">
                            <FiLock size={20} />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-700">Security Details</h3>
                            <p className="text-xs text-slate-400">Please provide your current and new password.</p>
                        </div>
                    </div>

                    {/* Current Password Field */}
                    <div className='flex flex-col gap-2 w-full  md:w-1/2'>
                        <InputBox
                            id="old_password"
                            type="password"
                            label="Current Password"
                            placeholder="Enter current password"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            errors={errors.oldPassword}
                            required
                        />

                        {/* New Password Field */}
                        <InputBox
                            id="new_password"
                            type="password"
                            label="New Password"
                            placeholder="Enter new password (min. 6 characters)"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            errors={errors.newPassword}
                            required
                        />

                        {/* Confirm New Password Field */}
                        <InputBox
                            id="confirm_password"
                            type="password"
                            label="Confirm New Password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            errors={errors.confirmPassword}
                            required
                        />
                    </div>

                    {/* Form Action Buttons */}
                    <div className="flex items-center justify-start gap-3 pt-3 border-t border-slate-100">
                        <Button
                            type="submit"
                            text={submitting ? 'Updating...' : 'Save Password'}
                            color="primary"
                            icon={<BiSave size={18} />}
                            disabled={submitting}
                        />
                        <Button
                            text="Reset Fields"
                            color="close"
                            onClick={() => {
                                setOldPassword('');
                                setNewPassword('');
                                setConfirmPassword('');
                                setErrors({});
                            }}
                            disabled={submitting}
                        />

                    </div>

                </form>
            </div>

        </div>
    );
}