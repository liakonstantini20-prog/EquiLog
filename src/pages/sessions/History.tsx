import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/Button';
import { SessionCard } from '../../components/sessions/SessionCard';
import { PlusCircle, Calendar, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function History() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<any[]>([]);
    const [horses, setHorses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    // Filters
    const [disciplineFilter, setDisciplineFilter] = useState<string>('all');
    const [horseFilter, setHorseFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    // Delete confirmation
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchSessions();
        fetchHorses();
    }, [user]);

    async function fetchSessions() {
        if (!user) return;
        const { data } = await supabase
            .from('training_sessions')
            .select(`
                *,
                horses (
                    name,
                    color
                )
            `)
            .eq('user_id', user.id)
            .order('session_date', { ascending: false });

        if (data) setSessions(data);
        setIsLoading(false);
    }

    async function fetchHorses() {
        if (!user) return;
        const { data } = await supabase
            .from('horses')
            .select('id, name')
            .eq('user_id', user.id)
            .eq('is_archived', false)
            .order('name');
        if (data) setHorses(data);
    }

    async function handleDelete(sessionId: string) {
        setIsDeleting(true);
        const { error } = await supabase
            .from('training_sessions')
            .delete()
            .eq('id', sessionId)
            .eq('user_id', user!.id);

        if (!error) {
            setSessions(sessions.filter(s => s.id !== sessionId));
            setDeleteId(null);
            setExpandedId(null);
        }
        setIsDeleting(false);
    }

    // Apply filters
    let filteredSessions = sessions;

    if (disciplineFilter !== 'all') {
        filteredSessions = filteredSessions.filter(s => s.discipline === disciplineFilter);
    }
    if (horseFilter !== 'all') {
        filteredSessions = filteredSessions.filter(s => s.horse_id === horseFilter);
    }
    if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        filteredSessions = filteredSessions.filter(s =>
            (s.notes && s.notes.toLowerCase().includes(q)) ||
            (s.horses?.name && s.horses.name.toLowerCase().includes(q)) ||
            (s.discipline && s.discipline.toLowerCase().includes(q)) ||
            (s.location && s.location.toLowerCase().includes(q))
        );
    }
    if (dateFrom) {
        filteredSessions = filteredSessions.filter(s => s.session_date >= dateFrom);
    }
    if (dateTo) {
        filteredSessions = filteredSessions.filter(s => s.session_date <= dateTo);
    }

    const disciplines = ['all', ...Array.from(new Set(sessions.map(s => s.discipline).filter(Boolean)))];
    const hasActiveFilters = disciplineFilter !== 'all' || horseFilter !== 'all' || searchQuery || dateFrom || dateTo;

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight font-display">
                        Training History
                    </h1>
                    <p className="text-gray-500 mt-1">Review your past rides and track progress</p>
                </div>
                <Button onClick={() => navigate('/sessions/new')} className="w-full md:w-auto">
                    <PlusCircle size={18} />
                    Log Session
                </Button>
            </header>

            {/* Search + Filter Bar */}
            {sessions.length > 0 && (
                <div className="space-y-3 animate-fade-in" style={{ animationDelay: '80ms' }}>
                    {/* Search */}
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search notes, horses, disciplines..."
                            className="w-full h-11 pl-10 pr-10 rounded-[var(--radius-md)] border border-sand-300 bg-white text-sm text-gray-900 
                                     placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Discipline pills + Horse filter */}
                    <div className="flex flex-wrap items-center gap-2">
                        {disciplines.map(d => (
                            <button
                                key={d}
                                onClick={() => setDisciplineFilter(d)}
                                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 capitalize cursor-pointer ${disciplineFilter === d
                                        ? 'bg-primary-600 text-white shadow-sm'
                                        : 'bg-sand-100 text-gray-600 hover:bg-sand-200'
                                    }`}
                            >
                                {d === 'all' ? 'All' : d}
                            </button>
                        ))}

                        <div className="h-6 w-px bg-sand-200 mx-1" />

                        {/* Horse filter */}
                        <select
                            value={horseFilter}
                            onChange={(e) => setHorseFilter(e.target.value)}
                            className="h-8 px-3 rounded-full border border-sand-200 bg-white text-sm text-gray-600 
                                     focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer"
                        >
                            <option value="all">All Horses</option>
                            {horses.map(h => (
                                <option key={h.id} value={h.id}>{h.name}</option>
                            ))}
                        </select>

                        {/* Date range toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${showFilters || dateFrom || dateTo
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-sand-100 text-gray-600 hover:bg-sand-200'
                                }`}
                        >
                            📅 Date Range
                        </button>

                        {hasActiveFilters && (
                            <button
                                onClick={() => {
                                    setDisciplineFilter('all');
                                    setHorseFilter('all');
                                    setSearchQuery('');
                                    setDateFrom('');
                                    setDateTo('');
                                    setShowFilters(false);
                                }}
                                className="px-3 py-1.5 rounded-full text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-all cursor-pointer"
                            >
                                Clear all
                            </button>
                        )}
                    </div>

                    {/* Date range inputs */}
                    {showFilters && (
                        <div className="flex items-center gap-3 animate-scale-in">
                            <input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="h-9 px-3 rounded-[var(--radius-sm)] border border-sand-300 bg-white text-sm text-gray-700 
                                         focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                                placeholder="From"
                            />
                            <span className="text-gray-400 text-sm">to</span>
                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="h-9 px-3 rounded-[var(--radius-sm)] border border-sand-300 bg-white text-sm text-gray-700 
                                         focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                                placeholder="To"
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Results count */}
            {sessions.length > 0 && hasActiveFilters && (
                <p className="text-sm text-gray-500">
                    Showing {filteredSessions.length} of {sessions.length} sessions
                </p>
            )}

            {/* Sessions list */}
            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 rounded-[var(--radius-lg)] shimmer" />
                    ))}
                </div>
            ) : filteredSessions.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-[var(--radius-lg)] border border-sand-200/60 shadow-[var(--shadow-card)] animate-fade-in">
                    <div className="w-16 h-16 bg-sand-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar className="text-sand-500" size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 font-display">
                        {hasActiveFilters ? 'No matching sessions' : 'No sessions logged'}
                    </h3>
                    <p className="text-gray-500 max-w-sm mx-auto mt-2 mb-6">
                        {hasActiveFilters
                            ? 'Try adjusting your filters or search query.'
                            : 'Record your first ride to start tracking progress.'}
                    </p>
                    {!hasActiveFilters && (
                        <Button onClick={() => navigate('/sessions/new')}>
                            Log your first session
                        </Button>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredSessions.map((session, index) => (
                        <SessionCard
                            key={session.id}
                            session={session}
                            expanded={expandedId === session.id}
                            onClick={() => setExpandedId(expandedId === session.id ? null : session.id)}
                            onEdit={() => navigate(`/sessions/${session.id}/edit`)}
                            onDelete={() => setDeleteId(session.id)}
                            delay={index * 50}
                        />
                    ))}
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)] p-6 max-w-sm w-full animate-scale-in">
                        <h3 className="font-bold text-lg text-gray-900 font-display">Delete Session?</h3>
                        <p className="text-gray-500 text-sm mt-2">
                            This action cannot be undone. The training session will be permanently removed.
                        </p>
                        <div className="flex gap-3 mt-6">
                            <Button
                                variant="danger"
                                className="flex-1"
                                onClick={() => handleDelete(deleteId)}
                                isLoading={isDeleting}
                            >
                                Delete
                            </Button>
                            <Button variant="ghost" onClick={() => setDeleteId(null)}>
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
