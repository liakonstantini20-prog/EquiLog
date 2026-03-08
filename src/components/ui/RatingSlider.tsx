import React from 'react';

interface RatingSliderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    lowLabel?: string;
    highLabel?: string;
    emojis?: string[];
}

export function RatingSlider({
    label,
    value,
    onChange,
    min = 1,
    max = 5,
    lowLabel = 'Low',
    highLabel = 'High',
    emojis = ['😴', '😐', '🙂', '😊', '🔥']
}: RatingSliderProps) {
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">{label}</span>
                <div className="flex items-center gap-2">
                    <span className="text-lg">{emojis[value - min] || ''}</span>
                    <span className="text-sm font-bold text-primary-600 bg-primary-50 px-2.5 py-0.5 rounded-full">
                        {value}/{max}
                    </span>
                </div>
            </div>
            <div className="relative">
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={1}
                    value={value}
                    onChange={(e) => onChange(parseInt(e.target.value))}
                    className="w-full"
                />
                {/* Track fill indicator */}
                <div
                    className="absolute top-1/2 left-0 h-1.5 rounded-full bg-primary-500 pointer-events-none -translate-y-1/2"
                    style={{ width: `${((value - min) / (max - min)) * 100}%` }}
                />
            </div>
            <div className="flex justify-between text-xs text-gray-400 font-medium">
                <span>{lowLabel}</span>
                <span>{highLabel}</span>
            </div>
        </div>
    );
}
