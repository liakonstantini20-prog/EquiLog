import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Button } from '../components/ui/Button';
import { ActivityTimeline } from '../components/dashboard/ActivityTimeline';
import { HorseCard } from '../components/horses/HorseCard';
import { PlusCircle, Calendar, TrendingUp, Clock, Timer, Gem, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        weeklyCount: 0,
        totalHours: 0,
        avgDuration: 0,
        horseCount: 0,
        streak: 0,
        recentSession: null as any,
        recentSessions: [] as any[],
    });
    const [horses, setHorses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchDashboardData() {
            if (!user) return;

            try {
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

                // Weekly session count
                const { count: weeklyCount } = await supabase
                    .from('training_sessions')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', user.id)
                    .gte('session_date', sevenDaysAgo.toISOString().split('T')[0]);

                // All sessions for stats
                const { data: allSessions } = await supabase
                    .from('training_sessions')
                    .select('duration_minutes, session_date')
                    .eq('user_id', user.id);

                // Recent sessions for timeline
                const { data: recentSessions } = await supabase
                    .from('training_sessions')
                    .select('*, horses(name)')
                    .eq('user_id', user.id)
                    .order('session_date', { ascending: false })
                    .limit(5);

                // Horse count
                const { count: horseCount } = await supabase
                    .from('horses')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', user.id)
                    .eq('is_archived', false);

                // Horses list
                const { data: horsesData } = await supabase
                    .from('horses')
                    .select('*')
                    .eq('user_id', user.id)
                    .eq('is_archived', false)
                    .order('created_at', { ascending: false })
                    .limit(3);

                const totalMinutes = allSessions?.reduce((sum, s) => sum + (s.duration_minutes || 0), 0) || 0;
                const avgDuration = allSessions && allSessions.length > 0
                    ? Math.round(totalMinutes / allSessions.length)
                    : 0;

                // Calculate streak (consecutive weeks with sessions)
                let streak = 0;
                if (allSessions && allSessions.length > 0) {
                    const sessionDates = allSessions.map(s => new Date(s.session_date));
                    const getWeekKey = (d: Date) => {
                        const jan1 = new Date(d.getFullYear(), 0, 1);
                        const weekNum = Math.ceil((((d.getTime() - jan1.getTime()) / 86400000) + jan1.getDay() + 1) / 7);
                        return `${d.getFullYear()}-W${weekNum}`;
                    };
                    const weekSet = new Set(sessionDates.map(getWeekKey));
                    const now = new Date();
                    let checkWeek = new Date(now);
                    while (weekSet.has(getWeekKey(checkWeek))) {
                        streak++;
                        checkWeek.setDate(checkWeek.getDate() - 7);
                    }
                }

                setStats({
                    weeklyCount: weeklyCount || 0,
                    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
                    avgDuration,
                    horseCount: horseCount || 0,
                    streak,
                    recentSession: recentSessions?.[0] || null,
                    recentSessions: recentSessions || [],
                });

                setHorses(horsesData || []);
            } catch (e) {
                console.error('Failed to load dashboard data', e);
            } finally {
                setIsLoading(false);
            }
        }

        fetchDashboardData();
    }, [user]);

    return (
        <div className="space-y-8">
            {/* ── Welcome Header ── */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight font-display">
                        Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'Rider'} 👋
                    </h1>
                    <div className="flex items-center gap-3 mt-1">
                        <p className="text-gray-500 text-base">Here's what's happening in your stable</p>
                        {stats.streak > 0 && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
                                <Flame size={13} />
                                {stats.streak} week streak
                            </span>
                        )}
                    </div>
                </div>
                <Button onClick={() => navigate('/sessions/new')} className="w-full md:w-auto" size="lg">
                    <PlusCircle size={20} />
                    Log New Session
                </Button>
            </header>

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                    icon={<TrendingUp size={22} />}
                    label="This Week"
                    value={isLoading ? '–' : stats.weeklyCount}
                    trend={stats.weeklyCount > 0 ? 'sessions' : undefined}
                    variant="featured"
                    delay={0}
                />
                <StatCard
                    icon={<Clock size={22} />}
                    label="Total Hours"
                    value={isLoading ? '–' : stats.totalHours}
                    delay={80}
                />
                <StatCard
                    icon={<Timer size={22} />}
                    label="Avg Duration"
                    value={isLoading ? '–' : `${stats.avgDuration}m`}
                    delay={160}
                />
                <StatCard
                    icon={<Gem size={22} />}
                    label="Active Horses"
                    value={isLoading ? '–' : stats.horseCount}
                    delay={240}
                />
            </div>

            {/* ── Main Content Grid ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Last Session Summary — 2 cols */}
                <Card className="lg:col-span-2" hover={false}>
                    <CardHeader>
                        <CardTitle>Last Training Session</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-3">
                                <div className="h-4 w-3/4 rounded-full shimmer" />
                                <div className="h-4 w-1/2 rounded-full shimmer" />
                                <div className="h-4 w-2/3 rounded-full shimmer" />
                            </div>
                        ) : stats.recentSession ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                                            <span className="text-white font-bold font-display">
                                                {stats.recentSession.horses?.name?.charAt(0) || 'H'}
                                            </span>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 font-display text-lg">
                                                {stats.recentSession.horses?.name || 'Unknown Horse'}
                                            </h4>
                                            <span className="text-sm text-gray-500 capitalize">{stats.recentSession.discipline}</span>
                                        </div>
                                    </div>
                                    <span className="text-sm text-gray-500 font-medium bg-sand-100 px-3 py-1 rounded-full">
                                        {new Date(stats.recentSession.session_date).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    </span>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-sand-50 rounded-[var(--radius-md)] p-3 text-center">
                                        <p className="text-xs text-gray-500 font-medium">Duration</p>
                                        <p className="text-lg font-bold text-gray-900 font-display mt-0.5">{stats.recentSession.duration_minutes}m</p>
                                    </div>
                                    {stats.recentSession.horse_energy && (
                                        <div className="bg-sand-50 rounded-[var(--radius-md)] p-3 text-center">
                                            <p className="text-xs text-gray-500 font-medium">Horse Energy</p>
                                            <p className="text-lg font-bold text-primary-600 font-display mt-0.5">{stats.recentSession.horse_energy}/5</p>
                                        </div>
                                    )}
                                    {stats.recentSession.rider_confidence && (
                                        <div className="bg-sand-50 rounded-[var(--radius-md)] p-3 text-center">
                                            <p className="text-xs text-gray-500 font-medium">Confidence</p>
                                            <p className="text-lg font-bold text-primary-600 font-display mt-0.5">{stats.recentSession.rider_confidence}/5</p>
                                        </div>
                                    )}
                                </div>

                                {stats.recentSession.notes && (
                                    <div className="bg-sand-50 p-4 rounded-[var(--radius-md)] border-l-4 border-primary-400">
                                        <p className="text-gray-600 text-sm italic leading-relaxed">
                                            "{stats.recentSession.notes}"
                                        </p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-8 flex flex-col items-center">
                                <div className="w-14 h-14 bg-sand-100 rounded-full flex items-center justify-center mb-3">
                                    <Calendar className="text-sand-500" size={24} />
                                </div>
                                <h4 className="font-bold text-gray-900 font-display">No sessions yet</h4>
                                <p className="text-gray-500 text-sm mt-1 mb-4">Log your first ride to start tracking</p>
                                <Button variant="secondary" onClick={() => navigate('/sessions/new')}>
                                    <PlusCircle size={16} />
                                    Log your first ride
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Horse Overview — 1 col */}
                <Card hover={false}>
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle className="text-base">Your Horses</CardTitle>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/horses')} className="text-primary-600 -mr-2">
                            View all
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {isLoading ? (
                            <div className="space-y-3">
                                {[1, 2].map(i => <div key={i} className="h-16 rounded-[var(--radius-md)] shimmer" />)}
                            </div>
                        ) : horses.length > 0 ? (
                            horses.map((horse, i) => (
                                <HorseCard key={horse.id} horse={horse} delay={i * 80} />
                            ))
                        ) : (
                            <div className="text-center py-6">
                                <p className="text-gray-500 text-sm mb-3">No horses added yet</p>
                                <Button variant="secondary" size="sm" onClick={() => navigate('/horses')}>
                                    Add a horse
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* ── Activity Timeline ── */}
            <Card hover={false}>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    <ActivityTimeline sessions={stats.recentSessions} isLoading={isLoading} />
                </CardContent>
            </Card>
        </div>
    );
}
