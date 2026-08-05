import React from 'react';

type SwitchProps = {
    id?: string;
    checked: boolean;
    onChange: (_checked: boolean) => void;
    disabled?: boolean;
    required?: boolean;
    label?: string;
    className?: string;
};

const Switch: React.FC<SwitchProps> = ({
    id = '',
    checked,
    onChange,
    disabled = false,
    required = false,
    label = '',
    className = '',
}) => {
    return (
        <div className={`${className}`}>
            <label className='text-sm mb-1 font-medium text-slate-700 cursor-pointer select-none'>
                {label} {required && <span className='text-red-500'>*</span>}
            </label>
            <div className={`flex  items-center gap-2 mt-1`}>

                <button
                    type="button"
                    id={id}
                    role="switch"
                    aria-checked={checked}
                    disabled={disabled}
                    onClick={() => onChange(!checked)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checked ? 'bg-primary' : 'bg-slate-200'
                        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'
                            }`}
                    />
                </button>
            </div>

        </div>
    );
};

export default Switch;