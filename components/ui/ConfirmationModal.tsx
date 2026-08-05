import React from 'react';
import { FiAlertTriangle, FiInfo } from 'react-icons/fi';
import Button from './Button';

type ConfirmationModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title?: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    loading?: boolean;
};

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirm Action',
    message = 'Are you sure you want to perform this action?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'warning',
    loading = false,
}) => {
    if (!isOpen) return null;

    const typeConfig = {
        danger: {
            icon: <FiAlertTriangle className="h-6 w-6 text-red-600" />,
            iconBg: 'bg-red-100',
            confirmColor: 'red' as const,
        },
        warning: {
            icon: <FiAlertTriangle className="h-6 w-6 text-amber-600" />,
            iconBg: 'bg-amber-100',
            confirmColor: 'primary' as const,
        },
        info: {
            icon: <FiInfo className="h-6 w-6 text-blue-600" />,
            iconBg: 'bg-blue-100',
            confirmColor: 'primary' as const,
        },
    };

    const currentType = typeConfig[type];

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
                onClick={loading ? undefined : onClose}
            />

            {/* Modal Container */}
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                <div className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md border border-slate-200">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="sm:flex sm:items-start">
                            <div className={`mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${currentType.iconBg} sm:mx-0 sm:h-10 sm:w-10`}>
                                {currentType.icon}
                            </div>
                            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                <h3 className="text-base font-bold leading-6 text-slate-900">
                                    {title}
                                </h3>
                                <div className="mt-2">
                                    <p className="text-sm text-slate-500">
                                        {message}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 px-4 py-3 flex flex-row justify-end gap-3 sm:px-6">
                        <Button
                            color="close"
                            disabled={loading}
                            onClick={onClose}
                            text={cancelText}
                        />
                        <Button
                            color={currentType.confirmColor}
                            disabled={loading}
                            onClick={onConfirm}
                            text={loading ? 'Processing...' : confirmText}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
