import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Horse } from '../../types/database';

interface HorseSelectorProps {
    value: string;
    onChange: (horseId: string) => void;
    error?: string;
}

export function HorseSelector({ value, onChange, error }: HorseSelectorProps) {
    const { user } = useAuth();
    const [horses, setHorses] = useState<Horse[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchHorses() {
            if (!user) return;
            const { data } = await supabase
                .from('horses')
                .select('*')
                .eq('user_id', user.id)
                .eq('is_archived', false)
                .order('name');

            if (data) setHorses(data);
            setIsLoading(false);
        }
        fetchHorses();
    }, [user]);

    if (isLoading) {
        return <div className="h-12 rounded-[var(--radius-md)] shimmer" />;
    }

    return (
        <div className="w-full flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-gray-700">Select Horse</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={`
                    w-full h-12 px-4 rounded-[var(--radius-md)] border bg-white text-gray-900 
                    transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500
                    ${error ? 'border-danger' : 'border-sand-300 hover:border-primary-300'}
                `}
            >
                <option value="" disabled>Choose a horse...</option>
                {horses.map(horse => (
                    <option key={horse.id} value={horse.id}>
                        {horse.name} {horse.breed ? `(${horse.breed})` : ''}
                    </option>
                ))}
            </select>
            {error && <p className="text-sm text-danger flex items-center mt-1">{error}</p>}

            {horses.length === 0 && (
                <p className="text-sm text-amber-600 mt-2 bg-amber-50 p-3 rounded-[var(--radius-md)] border border-amber-100">
                    You haven't added any horses yet. Please add a horse first.
                </p>
            )}
        </div>
    );
}
