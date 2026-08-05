import React from 'react';
import { BiSave, BiReset } from 'react-icons/bi';
import { LuRefreshCcw } from 'react-icons/lu';
import { MdOutlineAdd, MdOutlineClose } from 'react-icons/md';

type ButtonVariant = 'primary' | 'red' | 'green' | 'close';

type ButtonProps = {
    text?: string;
    onClick?: (_event: React.MouseEvent<HTMLButtonElement>) => void;
    color?: ButtonVariant;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    className?: string;
    icon?: React.ReactNode;
};

const Button: React.FC<ButtonProps> = ({
    text,
    onClick,
    color = 'primary',
    type = 'button',
    disabled = false,
    className = '',
    icon,
}) => {
    const colorClasses = {
        primary: 'bg-primary hover:bg-primary/95 text-white focus:ring-primary/50',
        red: 'bg-red-50 hover:bg-red-100 text-red-500 hover:text-red-600 border border-red-500',
        green: 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500/50',
        close: 'bg-white text-slate-800 border border-slate-200',
    };

    const getIcon = () => {
        if (icon) return icon;

        const lowerText = (text || '').toLowerCase();
        if (lowerText.includes('save')) {
            return <BiSave size={18} />;
        }
        if (lowerText.includes('clear') || lowerText.includes('reset')) {
            return <LuRefreshCcw size={18} />;
        }
        if (lowerText.includes('add') || lowerText.includes('create')) {
            return <MdOutlineAdd size={18} />;
        }
        if (lowerText.includes('hide') || lowerText.includes('close')) {
            return <MdOutlineClose size={18} />;
        }
        return null;
    };

    const iconElement = getIcon();

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors duration-200 focus:outline-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${colorClasses[color]} ${className}`}
        >
            {iconElement}
            {text}
        </button>
    );
};

export default Button;