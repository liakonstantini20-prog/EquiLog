import React from 'react';
import { Edit2 } from 'lucide-react';

interface HorseCardProps {
    horse: {
        id: string;
        name: string;
        breed?: string;
        age?: number;
        color?: string;
        gender?: string;
        notes?: string;
    };
    delay?: number;
    onEdit?: () => void;
}

const genderColors: Record<string, string> = {
    mare: 'from-pink-400 to-rose-500',
    gelding: 'from-primary-400 to-primary-600',
    stallion: 'from-amber-400 to-orange-500',
};

export function HorseCard({ horse, delay = 0, onEdit }: HorseCardProps) {
    const gradientClass = genderColors[horse.gender || 'gelding'] || genderColors.gelding;

    return (
        <div
            className="bg-white rounded-[var(--radius-lg)] border border-sand-200/60 shadow-[var(--shadow-card)] 
                       overflow-hidden hover-lift animate-fade-in group"
            style={{ animationDelay: `${delay}ms` }}
        >
            {/* Color accent bar */}
            <div className={`h-1.5 bg-gradient-to-r ${gradientClass}`} />

            <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                            <span className="text-white font-bold text-lg font-display">
                                {horse.name.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 font-display">{horse.name}</h3>
                            <div className="flex items-center gap-1.5 mt-0.5 text-sm text-gray-500 font-medium">
                                <span className="capitalize">{horse.gender}</span>
                                {horse.breed && (
                                    <>
                                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                        <span>{horse.breed}</span>
                                    </>
                                )}
                                {horse.age && (
                                    <>
                                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                        <span>{horse.age} yrs</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    {onEdit && (
                        <button
                            onClick={onEdit}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 
                                     hover:bg-sand-100 hover:text-primary-600 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                        >
                            <Edit2 size={16} />
                        </button>
                    )}
                </div>

                {horse.color && (
                    <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sand-100 text-sand-700">
                            {horse.color}
                        </span>
                    </div>
                )}

                {horse.notes && (
                    <div className="bg-sand-50 p-3 rounded-[var(--radius-sm)] mt-2">
                        <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
                            {horse.notes}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
