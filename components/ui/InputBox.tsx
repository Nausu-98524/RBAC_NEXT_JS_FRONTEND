import { FaRegEye } from 'react-icons/fa';
import { FaRegEyeSlash } from 'react-icons/fa';
import React, { useState } from 'react';

type InputBoxProps = {
    id?: string;
    type?: string;
    label?: string;
    value: string | undefined | number;
    placeholder?: string;
    bottomLabel?: string;
    errors?: string;
    disabled?: boolean;
    readOnly?: boolean;
    rightElementShow?: boolean;
    rightElement?: React.ReactNode;
    step?: string | number;
    maxlength?: number;
    name?: string;
    disablePaste?: boolean;
    required?: boolean;
    onChange?: (_event: React.ChangeEvent<HTMLInputElement>) => void;
    className?: string;
    min?: string | number;
    max?: string | number;
};

const InputBox: React.FC<InputBoxProps> = ({
    id = '',
    type = 'text',
    label = '',
    disabled = false,
    readOnly = false,
    rightElement,
    value,
    placeholder,
    bottomLabel,
    errors,
    step,
    name,
    maxlength,
    disablePaste = false,
    required = false,
    onChange,
    className = '',
    min,
    max,
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        if (!disablePaste) return;
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent<HTMLInputElement>) => {
        if (!disablePaste) return;
        e.preventDefault();
    };

    return (
        <div className="">
            {
                label && (
                    <label className="block text-sm mb-1 font-medium text-[#222325]">
                        {label} {required && <span className="text-red-500">*</span>}
                    </label>
                )
            }

            <div className="relative">
                <input
                    id={id}
                    name={name}
                    disabled={disabled}
                    readOnly={readOnly}
                    type={showPassword ? 'text' : type}
                    value={value}
                    maxLength={maxlength}
                    min={min}
                    max={max}
                    step={step}
                    onChange={onChange}
                    placeholder={placeholder}
                    onPaste={handlePaste}
                    onDrop={handleDrop}
                    className={`px-4 py-1.5 w-full rounded-md border border-[#E2E2EA] bg-white text-[#222325]
                        text-sm md:text-sm focus:shadow-[0_0_0_3px_rgba(27,100,228,0.08)]
                        ${disabled ? 'text-black/45 bg-gray-100' : ''}
                        ${readOnly ? 'bg-blue-50 text-blue-800 border-blue-200 cursor-default select-none' : 'text-[#222325]'}
                        placeholder:text-[#22232559] focus:outline-none focus:ring-0 focus:border-primary
                        ${errors ? 'border border-red-500' : ''}
                        ${className}`
                    }
                />

                {rightElement && (
                    <div className="absolute right-6 top-1/2 -translate-y-1/2">{rightElement}</div>
                )}
                {type === 'password' && (
                    <div
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-6 top-1/2 -translate-y-1/2  text-black/80 cursor-pointer"
                    >
                        {!showPassword ? <FaRegEye size={16} /> : <FaRegEyeSlash size={16} />}
                    </div>
                )}
            </div>
            {errors ? <div className="mt-1 text-xs text-red-500">{errors}</div> : null}
            {bottomLabel && (
                <div className={`text-xs mt-1 ${readOnly ? 'text-blue-600 font-medium' : 'text-[#222325]'}`}>
                    {bottomLabel}
                </div>
            )}
        </div>
    );
};

export default InputBox;
