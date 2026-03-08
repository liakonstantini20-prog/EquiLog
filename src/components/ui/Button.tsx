import React, { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {

        const baseStyles = `inline-flex items-center justify-center font-semibold transition-all duration-250 
            focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none 
            rounded-[var(--radius-md)] cursor-pointer`;

        const variants: Record<string, string> = {
            primary: `gradient-forest text-white shadow-md 
                hover:shadow-lg hover:brightness-110 active:brightness-95
                focus:ring-primary-400`,
            secondary: `bg-sand-100 text-primary-700 border border-sand-300
                hover:bg-sand-200 active:bg-sand-300
                focus:ring-sand-400`,
            outline: `border-2 border-primary-200 text-primary-700 bg-transparent
                hover:border-primary-400 hover:bg-primary-50 active:bg-primary-100
                focus:ring-primary-400`,
            ghost: `text-gray-600 bg-transparent
                hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200
                focus:ring-gray-400`,
            danger: `bg-danger text-white shadow-sm
                hover:brightness-110 active:brightness-95
                focus:ring-red-400`
        };

        const sizes: Record<string, string> = {
            sm: 'h-9 px-4 text-sm gap-1.5',
            md: 'h-11 px-6 text-sm gap-2',
            lg: 'h-13 px-8 text-base gap-2.5'
        };

        return (
            <button
                ref={ref}
                disabled={disabled || isLoading}
                className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
                {...props}
            >
                {isLoading && (
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                )}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';
