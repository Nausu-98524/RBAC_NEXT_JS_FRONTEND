import Image from 'next/image';
import React from 'react';

type MobileInputProps = {
    id?: string;
    label?: string;
    value: string;
    errors?: string;
    disabled?: boolean;
    verified?: boolean;
    required?: boolean;
    onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
    onChange?: (_event: React.ChangeEvent<HTMLInputElement>) => void;
};

const MobileInput: React.FC<MobileInputProps> = ({
    id = '',
    label = 'Mobile Number',
    disabled = false,
    verified = false,
    required = false,
    value,
    errors,
    onChange,
    onKeyDown
}) => {
    return (
        <div className="">
            <label className="block text-sm mb-1 font-semibold text-[#222325]">{label} {required && <span className='text-red-500'>*</span>}</label>
            <div className="relative">
                <input
                    id={id}
                    type="tel"
                    value={value}
                    disabled={disabled}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                    placeholder="Enter 10-digit mobile number"
                    className={`ps-10 pe-4 py-1.5 w-full rounded-md border border-[#E2E2EA] text-[#222325] text-sm md:text-sm
             placeholder:text-[#22232559] focus:outline-none focus:ring-0 focus:border-primary
             ${errors ? 'border border-red-500' : ''}
             `}
                />
                <div
                    className={`absolute left-2 top-1/2 -translate-y-1/2 text-sm ${disabled ? 'text-black/45 ' : 'text-[#222325]'} `}
                >
                    +91
                </div>
                {verified && (
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-sm text-[#222325]">
                        <Image src="/images/verified.svg" alt="verified" width={22} height={22} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default MobileInput;
