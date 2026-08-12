'use client';

import React, { useState } from 'react';
import { API } from '@/services/api.services';
import { ApiResponse } from '@/types/apiResponseTypes';
import InputBox from '@/components/ui/InputBox';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { FiRefreshCw, FiAlertTriangle } from 'react-icons/fi';
import { BiSave } from 'react-icons/bi';

export default function ResetPasswordPage() {
    // Form field states
    const [emailOrCode, setEmailOrCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Error and loading states
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    /**
     * Local client-side form validation
     */
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!emailOrCode.trim()) {
            newErrors.emailOrCode = 'User Code or Email is required';
        }
        if (!newPassword) {
            newErrors.newPassword = 'New password is required';
        } else if (newPassword.length < 6) {
            newErrors.newPassword = 'Password must be at least 6 characters long';
        }
        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm the new password';
        } else if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /**
     * Submit password reset request to backend API
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setSubmitting(true);
        try {
            const payload = {
                email_or_code: emailOrCode.trim(),
                new_password: newPassword,
            };

            const response = await API.post<ApiResponse<any>>('/auth/reset-password', payload);

            if (response.success) {
                toast.success(response.message || 'User password has been reset successfully!');
                // Reset form fields
                setEmailOrCode('');
                setNewPassword('');
                setConfirmPassword('');
                setErrors({});
            } else {
                toast.error(response.message || 'Failed to reset password.');
            }
        } catch (err: any) {
            console.error('Password reset error:', err);
            toast.error(err.message || 'Error occurred while resetting user password.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
                <div>
                    <h2 className="text-xl font-bold text-slate-800"> Reset Password </h2>
                </div>

            </div>

            {/* Warning Alert Banner */}
            <div className="flex gap-3 bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs font-medium">
                <FiAlertTriangle className="shrink-0 text-amber-500" size={18} />
                <div>
                    <span className="font-semibold block mb-0.5">Admin Warning:</span>
                    This operation will immediately update the target user's password database entry. The user will be required to use their new password upon their next login.
                </div>
            </div>

            {/* Form Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Header Indicator */}
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-2">
                        <div className="p-2.5 rounded-lg bg-blue-50 text-primary border border-blue-100">
                            <FiRefreshCw size={20} />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-700">Account Credentials</h3>
                            <p className="text-xs text-slate-400">Specify the target account identifiers and new password.</p>
                        </div>
                    </div>

                    <div className='w-1/3 flex flex-col gap-2'>
                        {/* User identifier input */}
                        <InputBox
                            id="email_or_code"
                            type="text"
                            label="User Email or User Code"
                            placeholder="e.g. user@roinet.com or USR10452"
                            value={emailOrCode}
                            onChange={(e) => setEmailOrCode(e.target.value)}
                            errors={errors.emailOrCode}
                            required
                        />

                        {/* New Password input */}
                        <InputBox
                            id="new_password"
                            type="password"
                            label="Forced New Password"
                            placeholder="Enter new password (min. 6 characters)"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            errors={errors.newPassword}
                            required
                        />

                        {/* Confirm Password input */}
                        <InputBox
                            id="confirm_password"
                            type="password"
                            label="Confirm Forced Password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            errors={errors.confirmPassword}
                            required
                        />
                    </div>

                    {/* Form Actions */}
                    <div className="flex items-center justify-start gap-3 pt-2 border-t border-slate-100">
                        <Button
                            type="submit"
                            text={submitting ? 'Resetting...' : 'Reset Password'}
                            color="primary"
                            icon={<BiSave size={18} />}
                            disabled={submitting}
                        />

                        <Button
                            text="Reset Fields"
                            color="close"
                            onClick={() => {
                                setEmailOrCode('');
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