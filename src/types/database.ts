export type Discipline = 'jumping' | 'dressage' | 'eventing' | 'hacking';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'professional';
export type Gender = 'mare' | 'gelding' | 'stallion';

export interface User {
    id: string;
    display_name: string;
    discipline?: Discipline;
    experience_level?: ExperienceLevel;
    timezone?: string;
    created_at: string;
    updated_at: string;
}

export interface Horse {
    id: string;
    user_id: string;
    name: string;
    breed?: string;
    age?: number;
    color?: string;
    gender?: Gender;
    notes?: string;
    photo_url?: string;
    is_archived: boolean;
    created_at: string;
    updated_at: string;
}

export interface TrainingSession {
    id: string;
    user_id: string;
    horse_id: string;
    session_date: string;
    duration_minutes: number;
    discipline?: Discipline;
    location?: string;
    horse_energy?: number; // 1-5
    rider_confidence?: number; // 1-5
    notes?: string;
    exercises?: string[];
    issues?: string[];
    weather?: string;
    jump_max_height_cm?: number;
    jump_rounds?: number;
    pole_knocked: boolean;
    created_at: string;
    updated_at: string;
}
