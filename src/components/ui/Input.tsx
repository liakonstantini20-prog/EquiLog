import React, { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', label, error, id, ...props }, ref) => {
        const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

        return (
            <div className="w-full flex flex-col gap-1.5">
                {label && (
                    <label htmlFor={inputId} className="text-sm font-semibold text-gray-700">
                        {label}
                    </label>
                )}
                <input
                    id={inputId}
                    ref={ref}
                    className={`
                        w-full h-12 px-4 rounded-[var(--radius-md)] border bg-white text-gray-900 
                        transition-all duration-200 placeholder:text-gray-400
                        focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500
                        ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-sand-300 hover:border-primary-300'}
                        ${props.disabled ? 'opacity-60 cursor-not-allowed bg-sand-50' : ''}
                        ${className}
                    `}
                    {...props}
                />
                {error && <p className="text-sm text-danger flex items-center mt-1">{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';
