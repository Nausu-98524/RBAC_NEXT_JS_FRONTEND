import Image from 'next/image';
import React from 'react';

type SelectBoxProps = {
    id?: string;
    label?: string;
    placeholder?: string;
    value?: string;
    disabled?: boolean;
    required?: boolean;
    children: React.ReactNode;
    errors?: string;
    onChange: (_event: React.ChangeEvent<HTMLSelectElement>) => void;
    className?: string;
};

const SelectBox: React.FC<SelectBoxProps> = ({
    id,
    label,
    value,
    disabled,
    required = false,
    onChange,
    children,
    errors,
    className = '',
}) => {
    return (
        <div>
            {label && (
                <label className="block text-sm mb-1 font-semibold text-[#222325]">
                    {label}
                    {required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
            )}

            <div className="relative group">
                <select
                    id={id}
                    className={`
                        appearance-none w-full px-4 py-1.5 pr-10 text-sm
                        rounded-md border bg-white
                        transition-all duration-200 ease-in-out
                        ${disabled
                            ? 'text-black/45 bg-gray-100 cursor-pointer border-[#E2E2EA]'
                            : 'text-[#222325] cursor-pointer border-[#E2E2EA] hover:border-primary/40'
                        }
                        ${errors
                            ? 'border-red-500 focus:border-red-500'
                            : 'focus:border-primary focus:shadow-[0_0_0_3px_rgba(27,100,228,0.08)]'
                        }
                        focus:outline-none
                        ${className}
                    `}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                >
                    {children}
                </select>

                <div
                    className={`
                        absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none
                        transition-transform duration-200
                        ${disabled ? 'opacity-40' : 'opacity-70 group-hover:opacity-100'}
                    `}
                >
                    <Image
                        src="/images/selectbox-icon.svg"
                        alt="dropdown icon"
                        width={18}
                        height={18}
                    />
                </div>
            </div>

            {/* {errors && (
        <p className="text-red-500 text-xs mt-1">{errors}</p>
      )} */}
        </div>
    );
};

export default SelectBox;