import React from 'react';

interface StatCardProps {
    icon: React.ReactNode;
    label: string;
    value: string | number;
    trend?: string;
    variant?: 'default' | 'featured';
    delay?: number;
}

export function StatCard({ icon, label, value, trend, variant = 'default', delay = 0 }: StatCardProps) {
    const isFeatured = variant === 'featured';

    return (
        <div
            className={`
                rounded-[var(--radius-lg)] p-5 transition-all duration-250 hover-lift animate-fade-in
                ${isFeatured
                    ? 'gradient-forest text-white shadow-lg'
                    : 'bg-white border border-sand-200/60 shadow-[var(--shadow-card)]'
                }
            `}
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <p className={`text-sm font-medium ${isFeatured ? 'text-primary-200' : 'text-gray-500'}`}>
                        {label}
                    </p>
                    <div className="flex items-end gap-2 mt-2">
                        <h3 className={`text-3xl font-bold font-display tracking-tight ${isFeatured ? 'text-white' : 'text-gray-900'}`}>
                            {value}
                        </h3>
                        {trend && (
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mb-1 ${isFeatured
                                    ? 'bg-white/20 text-white'
                                    : 'bg-primary-50 text-primary-700'
                                }`}>
                                {trend}
                            </span>
                        )}
                    </div>
                </div>
                <div className={`w-12 h-12 rounded-[var(--radius-md)] flex items-center justify-center flex-shrink-0 ${isFeatured ? 'bg-white/15' : 'bg-primary-50'
                    }`}>
                    <div className={isFeatured ? 'text-primary-200' : 'text-primary-600'}>
                        {icon}
                    </div>
                </div>
            </div>
        </div>
    );
}
