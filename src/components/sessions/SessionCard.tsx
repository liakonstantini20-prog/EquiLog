import React from 'react';
import { Clock, Calendar, ChevronRight, MapPin, Edit2, Trash2 } from 'lucide-react';

interface SessionCardProps {
    session: {
        id: string;
        session_date: string;
        duration_minutes: number;
        discipline: string;
        location?: string | null;
        notes?: string | null;
        horses?: { name: string } | null;
        horse_energy?: number;
        rider_confidence?: number;
        exercises?: string[] | null;
        issues?: string[] | null;
        jump_max_height_cm?: number | null;
        jump_rounds?: number | null;
        pole_knocked?: boolean;
    };
    onClick?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    expanded?: boolean;
    delay?: number;
}

const disciplineColors: Record<string, string> = {
    jumping: 'bg-amber-50 text-amber-700',
    dressage: 'bg-purple-50 text-purple-700',
    eventing: 'bg-blue-50 text-blue-700',
    hacking: 'bg-primary-50 text-primary-700',
};

export function SessionCard({ session, onClick, onEdit, onDelete, expanded = false, delay = 0 }: SessionCardProps) {
    return (
        <div
            className="bg-white rounded-[var(--radius-lg)] border border-sand-200/60 shadow-[var(--shadow-card)] 
                       overflow-hidden hover-lift cursor-pointer group animate-fade-in"
            style={{ animationDelay: `${delay}ms` }}
            onClick={onClick}
        >
            <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm font-display">
                                {session.horses?.name?.charAt(0) || 'H'}
                            </span>
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 font-display">
                                {session.horses?.name || 'Unknown Horse'}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${disciplineColors[session.discipline] || disciplineColors.hacking}`}>
                                    {session.discipline}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500 font-medium">
                            {new Date(session.session_date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </span>
                        <ChevronRight
                            size={16}
                            className={`text-gray-400 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                        <Clock size={14} className="text-gray-400" />
                        <span>{session.duration_minutes} mins</span>
                    </div>
                    {session.location && (
                        <div className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-gray-400" />
                            <span className="truncate max-w-[150px]">{session.location}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-gray-400" />
                        <span>{new Date(session.session_date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                    </div>
                </div>

                {/* Expanded details */}
                <div className={`overflow-hidden transition-all duration-300 ${expanded ? 'max-h-[600px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                    <div className="pt-4 border-t border-sand-100 space-y-4">
                        {/* Ratings */}
                        <div className="grid grid-cols-2 gap-4">
                            {session.horse_energy != null && (
                                <div className="bg-sand-50 rounded-[var(--radius-md)] p-3">
                                    <p className="text-xs text-gray-500 font-medium mb-1">Horse Energy</p>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <div
                                                key={i}
                                                className={`w-2.5 h-2.5 rounded-full ${i < session.horse_energy! ? 'bg-primary-500' : 'bg-sand-200'}`}
                                            />
                                        ))}
                                        <span className="text-sm font-bold text-gray-700 ml-2">{session.horse_energy}/5</span>
                                    </div>
                                </div>
                            )}
                            {session.rider_confidence != null && (
                                <div className="bg-sand-50 rounded-[var(--radius-md)] p-3">
                                    <p className="text-xs text-gray-500 font-medium mb-1">Rider Confidence</p>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <div
                                                key={i}
                                                className={`w-2.5 h-2.5 rounded-full ${i < session.rider_confidence! ? 'bg-amber-400' : 'bg-sand-200'}`}
                                            />
                                        ))}
                                        <span className="text-sm font-bold text-gray-700 ml-2">{session.rider_confidence}/5</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Exercises */}
                        {session.exercises && session.exercises.length > 0 && (
                            <div>
                                <p className="text-xs text-gray-500 font-medium mb-1.5">Exercises</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {session.exercises.map((ex, i) => (
                                        <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary-50 text-primary-700">
                                            {ex}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Issues */}
                        {session.issues && session.issues.length > 0 && (
                            <div>
                                <p className="text-xs text-gray-500 font-medium mb-1.5">Issues</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {session.issues.map((issue, i) => (
                                        <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-50 text-red-700">
                                            {issue}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Jump Details */}
                        {(session.jump_max_height_cm || session.jump_rounds) && (
                            <div className="bg-sand-50 rounded-[var(--radius-md)] p-3">
                                <p className="text-xs text-gray-500 font-medium mb-2">Jump Details</p>
                                <div className="flex items-center gap-4 text-sm">
                                    {session.jump_max_height_cm && (
                                        <span className="text-gray-700">
                                            <span className="font-semibold">{session.jump_max_height_cm}cm</span> max height
                                        </span>
                                    )}
                                    {session.jump_rounds && (
                                        <span className="text-gray-700">
                                            <span className="font-semibold">{session.jump_rounds}</span> rounds
                                        </span>
                                    )}
                                    {session.pole_knocked && (
                                        <span className="text-amber-600 font-medium">Pole knocked</span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Notes */}
                        {session.notes && (
                            <div className="bg-sand-50 p-3 rounded-[var(--radius-sm)] border-l-4 border-primary-400">
                                <p className="text-gray-600 text-sm leading-relaxed italic">
                                    "{session.notes}"
                                </p>
                            </div>
                        )}

                        {/* Actions */}
                        {(onEdit || onDelete) && (
                            <div className="flex items-center gap-2 pt-2">
                                {onEdit && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onEdit(); }}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-sm font-medium 
                                                 text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors cursor-pointer"
                                    >
                                        <Edit2 size={14} />
                                        Edit
                                    </button>
                                )}
                                {onDelete && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-sm font-medium 
                                                 text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                                    >
                                        <Trash2 size={14} />
                                        Delete
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
