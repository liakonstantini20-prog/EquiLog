import React, { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    variant?: 'default' | 'elevated' | 'outlined' | 'glass';
    hover?: boolean;
}

export function Card({ className = '', variant = 'default', hover = true, children, ...props }: CardProps) {
    const variants: Record<string, string> = {
        default: 'bg-white border border-sand-200/60 shadow-[var(--shadow-card)]',
        elevated: 'bg-white shadow-[var(--shadow-elevated)] border-0',
        outlined: 'bg-transparent border-2 border-sand-300 shadow-none',
        glass: 'glass border border-white/30 shadow-[var(--shadow-card)]',
    };

    return (
        <div
            className={`rounded-[var(--radius-lg)] overflow-hidden transition-all duration-250 
                ${variants[variant]} 
                ${hover ? 'hover-lift' : ''} 
                ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

export function CardHeader({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`px-6 py-5 border-b border-sand-100 flex flex-col space-y-1.5 ${className}`} {...props}>
            {children}
        </div>
    );
}

export function CardTitle({ className = '', children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
    return (
        <h3 className={`font-bold text-xl text-gray-900 tracking-tight font-display ${className}`} {...props}>
            {children}
        </h3>
    );
}

export function CardContent({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`p-6 ${className}`} {...props}>
            {children}
        </div>
    );
}

export function CardFooter({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`px-6 py-4 bg-sand-50/50 border-t border-sand-100 flex items-center ${className}`} {...props}>
            {children}
        </div>
    );
}
