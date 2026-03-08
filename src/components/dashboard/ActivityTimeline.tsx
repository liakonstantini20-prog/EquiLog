import React from 'react';
import { Clock, Calendar } from 'lucide-react';

interface TimelineSession {
    id: string;
    session_date: string;
    duration_minutes: number;
    discipline?: string;
    horses?: { name: string } | null;
    notes?: string | null;
}

interface ActivityTimelineProps {
    sessions: TimelineSession[];
    isLoading?: boolean;
}

export function ActivityTimeline({ sessions, isLoading = false }: ActivityTimelineProps) {
    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="flex gap-4">
                        <div className="w-3 h-3 rounded-full bg-sand-200 shimmer mt-1.5 flex-shrink-0" />
                        <div className="flex-1 h-16 rounded-[var(--radius-md)] shimmer" />
                    </div>
                ))}
            </div>
        );
    }

    if (sessions.length === 0) {
        return (
            <div className="text-center py-8">
                <div className="w-12 h-12 bg-sand-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Calendar className="text-sand-500" size={20} />
                </div>
                <p className="text-gray-500 text-sm">No recent activity</p>
            </div>
        );
    }

    return (
        <div className="relative">
            {/* Timeline connector line */}
            <div className="absolute left-[5px] top-2 bottom-2 w-0.5 bg-sand-200 rounded-full" />

            <div className="space-y-4">
                {sessions.map((session, index) => (
                    <div
                        key={session.id}
                        className="flex gap-4 animate-fade-in"
                        style={{ animationDelay: `${index * 80}ms` }}
                    >
                        {/* Timeline dot */}
                        <div className="relative flex-shrink-0 mt-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-primary-500 ring-4 ring-primary-100" />
                        </div>

                        {/* Session mini-card */}
                        <div className="flex-1 bg-white border border-sand-200/60 rounded-[var(--radius-md)] p-4 
                                       shadow-[var(--shadow-card)] hover-lift group cursor-pointer">
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-gray-900 text-sm font-display">
                                        {session.horses?.name || 'Unknown'}
                                    </span>
                                    {session.discipline && (
                                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 capitalize">
                                            {session.discipline}
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs text-gray-400 font-medium">
                                    {new Date(session.session_date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                    <Clock size={12} />
                                    <span>{session.duration_minutes}m</span>
                                </div>
                                {session.notes && (
                                    <p className="text-gray-400 truncate flex-1 italic">
                                        {session.notes}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
