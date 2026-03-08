import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { RatingSlider } from '../../components/ui/RatingSlider';
import { TagInput } from '../../components/ui/TagInput';
import { HorseSelector } from '../../components/horses/HorseSelector';
import { ArrowLeft, Sparkles, ChevronDown } from 'lucide-react';

const EXERCISE_SUGGESTIONS = [
    'Flatwork', 'Jumping', 'Pole work', 'Lateral work', 'Transitions',
    'Canter work', 'Walk-trot', 'Half-halts', 'Leg yield', 'Shoulder-in',
    'Counter canter', 'Flying changes', 'Circles', 'Serpentines', 'Grid work'
];

const ISSUE_SUGGESTIONS = [
    'Spooky', 'Stiff left', 'Stiff right', 'Behind the leg', 'Too forward',
    'Dropping shoulder', 'Heavy on forehand', 'Not listening', 'Tense',
    'Rushing', 'Bucking', 'Not bending', 'Loss of balance'
];

const DISCIPLINE_ICONS: Record<string, string> = {
    jumping: '🏇',
    dressage: '💃',
    eventing: '🎯',
    hacking: '🌿',
};

export default function EditSession() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [horseId, setHorseId] = useState('');
    const [sessionDate, setSessionDate] = useState('');
    const [duration, setDuration] = useState('');
    const [discipline, setDiscipline] = useState('hacking');
    const [location, setLocation] = useState('');
    const [notes, setNotes] = useState('');
    const [horseEnergy, setHorseEnergy] = useState(3);
    const [riderConfidence, setRiderConfidence] = useState(3);
    const [exercises, setExercises] = useState<string[]>([]);
    const [issues, setIssues] = useState<string[]>([]);
    const [showJumpSection, setShowJumpSection] = useState(false);
    const [jumpMaxHeight, setJumpMaxHeight] = useState('');
    const [jumpRounds, setJumpRounds] = useState('');
    const [poleKnocked, setPoleKnocked] = useState(false);

    useEffect(() => {
        async function fetchSession() {
            if (!user || !id) return;
            const { data, error } = await supabase
                .from('training_sessions')
                .select('*')
                .eq('id', id)
                .eq('user_id', user.id)
                .single();

            if (error || !data) {
                setError('Session not found.');
                setIsFetching(false);
                return;
            }

            setHorseId(data.horse_id);
            setSessionDate(data.session_date);
            setDuration(String(data.duration_minutes));
            setDiscipline(data.discipline || 'hacking');
            setLocation(data.location || '');
            setNotes(data.notes || '');
            setHorseEnergy(data.horse_energy || 3);
            setRiderConfidence(data.rider_confidence || 3);
            setExercises(data.exercises || []);
            setIssues(data.issues || []);
            if (data.jump_max_height_cm || data.jump_rounds) {
                setShowJumpSection(true);
                setJumpMaxHeight(data.jump_max_height_cm ? String(data.jump_max_height_cm) : '');
                setJumpRounds(data.jump_rounds ? String(data.jump_rounds) : '');
            }
            setPoleKnocked(data.pole_knocked || false);
            setIsFetching(false);
        }
        fetchSession();
    }, [user, id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !horseId || !id) {
            setError('Please select a horse.');
            return;
        }

        setIsLoading(true);
        setError(null);

        const { error: updateError } = await supabase
            .from('training_sessions')
            .update({
                horse_id: horseId,
                session_date: sessionDate,
                duration_minutes: parseInt(duration),
                discipline,
                location: location || null,
                notes,
                horse_energy: horseEnergy,
                rider_confidence: riderConfidence,
                exercises: exercises.length > 0 ? exercises : null,
                issues: issues.length > 0 ? issues : null,
                jump_max_height_cm: jumpMaxHeight ? parseInt(jumpMaxHeight) : null,
                jump_rounds: jumpRounds ? parseInt(jumpRounds) : null,
                pole_knocked: poleKnocked,
            })
            .eq('id', id)
            .eq('user_id', user.id);

        setIsLoading(false);

        if (updateError) {
            setError(updateError.message);
        } else {
            navigate('/history');
        }
    };

    if (isFetching) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="h-10 w-48 rounded-[var(--radius-md)] shimmer" />
                <div className="h-96 rounded-[var(--radius-lg)] shimmer" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="w-10 h-10 rounded-full bg-white border border-sand-200 shadow-[var(--shadow-card)] 
                             flex items-center justify-center text-gray-500 hover:text-primary-600 hover:border-primary-300 
                             transition-all cursor-pointer"
                >
                    <ArrowLeft size={18} />
                </button>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight font-display">Edit Session</h1>
                    <p className="text-gray-500 text-sm mt-0.5">Update your training details</p>
                </div>
            </div>

            <Card hover={false}>
                <CardContent className="p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 text-red-700 text-sm rounded-[var(--radius-md)] border border-red-100 animate-scale-in">
                                {error}
                            </div>
                        )}

                        <HorseSelector value={horseId} onChange={setHorseId} />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input label="Date" type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} required />
                            <Input label="Duration (minutes)" type="number" min="1" value={duration} onChange={(e) => setDuration(e.target.value)} required />
                        </div>

                        <Input label="Location / Arena" type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Indoor arena, Outdoor school" />

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Discipline</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {(['jumping', 'dressage', 'eventing', 'hacking'] as const).map((d) => (
                                    <label key={d} className={`flex items-center justify-center gap-2 p-3.5 rounded-[var(--radius-md)] border cursor-pointer capitalize transition-all duration-200 font-medium text-sm
                                        ${discipline === d ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20 shadow-sm' : 'border-sand-200 text-gray-600 hover:bg-sand-50 hover:border-sand-300'}`}>
                                        <input type="radio" name="discipline" value={d} checked={discipline === d} onChange={(e) => setDiscipline(e.target.value)} className="sr-only" />
                                        <span className="text-lg">{DISCIPLINE_ICONS[d]}</span>
                                        <span>{d}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-5 pt-4 border-t border-sand-100">
                            <h3 className="font-bold text-gray-900 font-display flex items-center gap-2">
                                <Sparkles size={16} className="text-primary-500" />
                                Session Ratings
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <RatingSlider label="Horse Energy" value={horseEnergy} onChange={setHorseEnergy} lowLabel="Lethargic" highLabel="Explosive" emojis={['😴', '🐴', '🙂', '⚡', '🔥']} />
                                <RatingSlider label="Rider Confidence" value={riderConfidence} onChange={setRiderConfidence} lowLabel="Nervous" highLabel="Very Confident" emojis={['😰', '😐', '🙂', '😊', '💪']} />
                            </div>
                        </div>

                        <div className="space-y-5 pt-4 border-t border-sand-100">
                            <TagInput label="Exercises" tags={exercises} onChange={setExercises} placeholder="Add exercises..." suggestions={EXERCISE_SUGGESTIONS} />
                            <TagInput label="Issues / Notes" tags={issues} onChange={setIssues} placeholder="Flag any issues..." suggestions={ISSUE_SUGGESTIONS} />
                        </div>

                        <div className="pt-4 border-t border-sand-100">
                            <button type="button" onClick={() => setShowJumpSection(!showJumpSection)} className="flex items-center justify-between w-full py-2 text-left cursor-pointer">
                                <h3 className="font-bold text-gray-900 font-display flex items-center gap-2">
                                    🏇 Jump Details <span className="text-xs font-normal text-gray-400">(optional)</span>
                                </h3>
                                <ChevronDown size={18} className={`text-gray-400 transition-transform duration-200 ${showJumpSection ? 'rotate-180' : ''}`} />
                            </button>
                            <div className={`overflow-hidden transition-all duration-300 ${showJumpSection ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Input label="Max Jump Height (cm)" type="number" min="0" value={jumpMaxHeight} onChange={(e) => setJumpMaxHeight(e.target.value)} placeholder="e.g. 90" />
                                        <Input label="Number of Rounds" type="number" min="0" value={jumpRounds} onChange={(e) => setJumpRounds(e.target.value)} placeholder="e.g. 3" />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" checked={poleKnocked} onChange={(e) => setPoleKnocked(e.target.checked)} className="sr-only peer" />
                                            <div className="w-11 h-6 bg-sand-200 peer-focus:ring-2 peer-focus:ring-primary-500/20 rounded-full peer-checked:bg-primary-600 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 after:shadow-sm" />
                                        </label>
                                        <span className="text-sm font-medium text-gray-700">Pole(s) knocked</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5 pt-4 border-t border-sand-100">
                            <label className="text-sm font-semibold text-gray-700">Session Notes & Reflections</label>
                            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="What went well? What needs work next time?"
                                className="w-full p-4 rounded-[var(--radius-md)] border border-sand-300 bg-white text-gray-900 transition-all focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-gray-400 resize-y" />
                        </div>

                        <div className="pt-4 flex gap-3">
                            <Button type="submit" className="flex-1" size="lg" isLoading={isLoading}>
                                Update Session
                            </Button>
                            <Button type="button" variant="ghost" size="lg" onClick={() => navigate(-1)}>
                                Cancel
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
