import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { SessionCard } from '../../components/sessions/SessionCard';
import { PlusCircle, X, Camera, Archive, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function HorseProfile() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [horses, setHorses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Detail view
    const [selectedHorse, setSelectedHorse] = useState<any | null>(null);
    const [horseStats, setHorseStats] = useState<{ totalSessions: number; lastSessionDate: string | null }>({ totalSessions: 0, lastSessionDate: null });
    const [horseSessions, setHorseSessions] = useState<any[]>([]);
    const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);

    // Edit state
    const [editingHorse, setEditingHorse] = useState<any | null>(null);
    const [editName, setEditName] = useState('');
    const [editBreed, setEditBreed] = useState('');
    const [editAge, setEditAge] = useState('');
    const [editColor, setEditColor] = useState('');
    const [editGender, setEditGender] = useState('mare');
    const [editNotes, setEditNotes] = useState('');

    // New horse form
    const [name, setName] = useState('');
    const [breed, setBreed] = useState('');
    const [age, setAge] = useState('');
    const [color, setColor] = useState('');
    const [gender, setGender] = useState('mare');
    const [notes, setNotes] = useState('');

    // Archive confirmation
    const [archiveId, setArchiveId] = useState<string | null>(null);

    // Photo upload
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

    const fetchHorses = async () => {
        if (!user) return;
        setIsLoading(true);
        const { data } = await supabase
            .from('horses')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_archived', false)
            .order('created_at', { ascending: false });

        if (data) setHorses(data);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchHorses();
    }, [user]);

    const fetchHorseDetail = async (horse: any) => {
        setSelectedHorse(horse);
        setIsLoadingDetail(true);

        // Stats
        const { count: totalSessions } = await supabase
            .from('training_sessions')
            .select('*', { count: 'exact', head: true })
            .eq('horse_id', horse.id);

        const { data: lastSession } = await supabase
            .from('training_sessions')
            .select('session_date')
            .eq('horse_id', horse.id)
            .order('session_date', { ascending: false })
            .limit(1);

        setHorseStats({
            totalSessions: totalSessions || 0,
            lastSessionDate: lastSession?.[0]?.session_date || null,
        });

        // Sessions
        const { data: sessions } = await supabase
            .from('training_sessions')
            .select('*, horses(name)')
            .eq('horse_id', horse.id)
            .order('session_date', { ascending: false })
            .limit(10);

        setHorseSessions(sessions || []);
        setIsLoadingDetail(false);
    };

    const handleAddHorse = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setIsSubmitting(true);

        const { error } = await supabase.from('horses').insert([{
            user_id: user.id, name, breed, age: age ? parseInt(age) : null,
            color, gender, notes
        }]);

        setIsSubmitting(false);
        if (!error) {
            setShowAddForm(false);
            setName(''); setBreed(''); setAge(''); setColor(''); setGender('mare'); setNotes('');
            fetchHorses();
        }
    };

    const handleEditHorse = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingHorse) return;
        setIsSubmitting(true);

        const { error } = await supabase
            .from('horses')
            .update({
                name: editName, breed: editBreed,
                age: editAge ? parseInt(editAge) : null,
                color: editColor, gender: editGender, notes: editNotes
            })
            .eq('id', editingHorse.id);

        setIsSubmitting(false);
        if (!error) {
            setEditingHorse(null);
            fetchHorses();
            if (selectedHorse?.id === editingHorse.id) {
                fetchHorseDetail({ ...editingHorse, name: editName, breed: editBreed, age: editAge ? parseInt(editAge) : null, color: editColor, gender: editGender, notes: editNotes });
            }
        }
    };

    const handleArchive = async (horseId: string) => {
        const { error } = await supabase
            .from('horses')
            .update({ is_archived: true })
            .eq('id', horseId);

        if (!error) {
            setArchiveId(null);
            if (selectedHorse?.id === horseId) setSelectedHorse(null);
            fetchHorses();
        }
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, horseId: string) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        setIsUploadingPhoto(true);
        const filePath = `${user.id}/${horseId}/${Date.now()}.${file.name.split('.').pop()}`;

        const { error: uploadError } = await supabase.storage
            .from('horse-photos')
            .upload(filePath, file, { upsert: true });

        if (!uploadError) {
            const { data: urlData } = supabase.storage
                .from('horse-photos')
                .getPublicUrl(filePath);

            await supabase
                .from('horses')
                .update({ photo_url: urlData.publicUrl })
                .eq('id', horseId);

            fetchHorses();
            if (selectedHorse?.id === horseId) {
                setSelectedHorse({ ...selectedHorse, photo_url: urlData.publicUrl });
            }
        }
        setIsUploadingPhoto(false);
    };

    const startEditing = (horse: any) => {
        setEditingHorse(horse);
        setEditName(horse.name);
        setEditBreed(horse.breed || '');
        setEditAge(horse.age ? String(horse.age) : '');
        setEditColor(horse.color || '');
        setEditGender(horse.gender || 'mare');
        setEditNotes(horse.notes || '');
    };

    const getGenderGradient = (g: string) => {
        switch (g) {
            case 'stallion': return 'from-blue-400 to-blue-600';
            case 'gelding': return 'from-amber-400 to-amber-600';
            default: return 'from-pink-400 to-pink-600';
        }
    };

    // ── Detail View ──
    if (selectedHorse) {
        return (
            <div className="space-y-6 animate-fade-in">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setSelectedHorse(null)}
                        className="w-10 h-10 rounded-full bg-white border border-sand-200 shadow-[var(--shadow-card)]
                                 flex items-center justify-center text-gray-500 hover:text-primary-600 hover:border-primary-300 transition-all cursor-pointer"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight font-display">{selectedHorse.name}</h1>
                </div>

                <Card hover={false}>
                    <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Photo / Avatar */}
                            <div className="flex-shrink-0 relative group">
                                {selectedHorse.photo_url ? (
                                    <img src={selectedHorse.photo_url} alt={selectedHorse.name}
                                        className="w-28 h-28 rounded-[var(--radius-lg)] object-cover" />
                                ) : (
                                    <div className={`w-28 h-28 rounded-[var(--radius-lg)] bg-gradient-to-br ${getGenderGradient(selectedHorse.gender)} flex items-center justify-center`}>
                                        <span className="text-white text-4xl font-bold font-display">{selectedHorse.name.charAt(0)}</span>
                                    </div>
                                )}
                                <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-[var(--radius-lg)] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                    <Camera size={24} className="text-white" />
                                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => handlePhotoUpload(e, selectedHorse.id)} />
                                </label>
                                {isUploadingPhoto && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-[var(--radius-lg)]">
                                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-500 border-t-transparent" />
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 space-y-3">
                                <div className="flex flex-wrap gap-2">
                                    {selectedHorse.breed && (
                                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-sand-100 text-gray-600">{selectedHorse.breed}</span>
                                    )}
                                    {selectedHorse.age && (
                                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-sand-100 text-gray-600">{selectedHorse.age} years</span>
                                    )}
                                    {selectedHorse.color && (
                                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-sand-100 text-gray-600">{selectedHorse.color}</span>
                                    )}
                                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-sand-100 text-gray-600 capitalize">{selectedHorse.gender}</span>
                                </div>

                                {selectedHorse.notes && (
                                    <p className="text-sm text-gray-600 italic">"{selectedHorse.notes}"</p>
                                )}

                                {/* Stats */}
                                <div className="grid grid-cols-2 gap-3 pt-2">
                                    <div className="bg-sand-50 rounded-[var(--radius-md)] p-3 text-center">
                                        <p className="text-xs text-gray-500 font-medium">Total Sessions</p>
                                        <p className="text-xl font-bold text-gray-900 font-display mt-0.5">
                                            {isLoadingDetail ? '–' : horseStats.totalSessions}
                                        </p>
                                    </div>
                                    <div className="bg-sand-50 rounded-[var(--radius-md)] p-3 text-center">
                                        <p className="text-xs text-gray-500 font-medium">Last Session</p>
                                        <p className="text-sm font-bold text-gray-900 font-display mt-1">
                                            {isLoadingDetail ? '–' : horseStats.lastSessionDate
                                                ? new Date(horseStats.lastSessionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                                : 'Never'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <Button size="sm" variant="secondary" onClick={() => startEditing(selectedHorse)}>Edit</Button>
                                    <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setArchiveId(selectedHorse.id)}>
                                        <Archive size={14} />
                                        Archive
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Sessions with horse */}
                <Card hover={false}>
                    <CardHeader>
                        <CardTitle>Sessions with {selectedHorse.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoadingDetail ? (
                            <div className="space-y-3">
                                {[1, 2].map(i => <div key={i} className="h-20 rounded-[var(--radius-md)] shimmer" />)}
                            </div>
                        ) : horseSessions.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-gray-500 text-sm mb-3">No sessions logged yet with {selectedHorse.name}</p>
                                <Button size="sm" onClick={() => navigate('/sessions/new')}>
                                    <PlusCircle size={14} />
                                    Log a session
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {horseSessions.map((session, i) => (
                                    <SessionCard
                                        key={session.id}
                                        session={session}
                                        expanded={expandedSessionId === session.id}
                                        onClick={() => setExpandedSessionId(expandedSessionId === session.id ? null : session.id)}
                                        onEdit={() => navigate(`/sessions/${session.id}/edit`)}
                                        delay={i * 60}
                                    />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Edit modal / Archive confirmation rendered at bottom */}
                {editingHorse && renderEditModal()}
                {archiveId && renderArchiveConfirm()}
            </div>
        );
    }

    function renderEditModal() {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
                <div className="bg-white rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)] p-6 max-w-lg w-full animate-scale-in max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-lg text-gray-900 font-display">Edit {editingHorse.name}</h3>
                        <button onClick={() => setEditingHorse(null)} className="w-8 h-8 rounded-full hover:bg-sand-100 flex items-center justify-center text-gray-400 cursor-pointer">
                            <X size={18} />
                        </button>
                    </div>
                    <form onSubmit={handleEditHorse} className="space-y-4">
                        <Input label="Name *" value={editName} onChange={(e) => setEditName(e.target.value)} required />
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Breed" value={editBreed} onChange={(e) => setEditBreed(e.target.value)} />
                            <Input label="Age" type="number" value={editAge} onChange={(e) => setEditAge(e.target.value)} />
                            <Input label="Color" value={editColor} onChange={(e) => setEditColor(e.target.value)} />
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-gray-700">Gender</label>
                                <select value={editGender} onChange={(e) => setEditGender(e.target.value)}
                                    className="w-full h-10 px-3 rounded-[var(--radius-md)] border border-sand-300 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                    <option value="mare">Mare</option>
                                    <option value="gelding">Gelding</option>
                                    <option value="stallion">Stallion</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">Notes</label>
                            <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={3}
                                className="w-full p-3 rounded-[var(--radius-md)] border border-sand-300 bg-white text-gray-900 text-sm
                                         focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-y" />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Button type="submit" isLoading={isSubmitting} className="flex-1">Save Changes</Button>
                            <Button type="button" variant="ghost" onClick={() => setEditingHorse(null)}>Cancel</Button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    function renderArchiveConfirm() {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
                <div className="bg-white rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)] p-6 max-w-sm w-full animate-scale-in">
                    <h3 className="font-bold text-lg text-gray-900 font-display">Archive Horse?</h3>
                    <p className="text-gray-500 text-sm mt-2">
                        This horse will be hidden from your stable. Training sessions will be preserved.
                    </p>
                    <div className="flex gap-3 mt-6">
                        <Button variant="danger" className="flex-1" onClick={() => handleArchive(archiveId!)}>
                            Archive
                        </Button>
                        <Button variant="ghost" onClick={() => setArchiveId(null)}>Cancel</Button>
                    </div>
                </div>
            </div>
        );
    }

    // ── List View ──
    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight font-display">Your Stable</h1>
                    <p className="text-gray-500 mt-1">Manage your horses and their profiles</p>
                </div>
                {!showAddForm && (
                    <Button onClick={() => setShowAddForm(true)} className="w-full md:w-auto">
                        <PlusCircle size={18} />
                        Add Horse
                    </Button>
                )}
            </header>

            {/* Add Horse Form */}
            {showAddForm && (
                <Card hover={false} className="border-primary-200 animate-slide-up">
                    <CardHeader className="bg-primary-50/50 flex-row items-center justify-between">
                        <CardTitle className="text-primary-800">Add New Horse</CardTitle>
                        <button onClick={() => setShowAddForm(false)} className="w-8 h-8 rounded-full hover:bg-primary-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
                            <X size={18} />
                        </button>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <form onSubmit={handleAddHorse} className="space-y-5">
                            <Input label="Name *" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Horse's call name" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <Input label="Breed" value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="e.g. Thoroughbred" />
                                <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="Years" />
                                <Input label="Color" value={color} onChange={(e) => setColor(e.target.value)} placeholder="e.g. Bay, Chestnut" />
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Gender</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['mare', 'gelding', 'stallion'].map(g => (
                                            <label key={g} className={`flex items-center justify-center p-3 rounded-[var(--radius-md)] border cursor-pointer capitalize transition-all font-medium text-sm ${gender === g ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20' : 'border-sand-200 text-gray-600 hover:bg-sand-50'
                                                }`}>
                                                <input type="radio" name="gender" value={g} checked={gender === g} onChange={(e) => setGender(e.target.value)} className="sr-only" />
                                                {g}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-gray-700">Notes & Feed Instructions</label>
                                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                                    className="w-full p-4 rounded-[var(--radius-md)] border border-sand-300 bg-white text-gray-900 transition-all focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-gray-400 resize-y"
                                    placeholder="Any important notes about this horse..." />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <Button type="submit" isLoading={isSubmitting} className="flex-1">Save Horse</Button>
                                <Button type="button" variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Horse List */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map(i => <div key={i} className="h-48 rounded-[var(--radius-lg)] shimmer" />)}
                </div>
            ) : horses.length === 0 && !showAddForm ? (
                <div className="text-center py-16 bg-white rounded-[var(--radius-lg)] border border-sand-200/60 shadow-[var(--shadow-card)] animate-fade-in">
                    <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <PlusCircle size={32} className="text-primary-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 font-display mb-2">Your stable is empty</h3>
                    <p className="text-gray-500 max-w-sm mx-auto mb-6">Add your first horse to start logging training sessions.</p>
                    <Button onClick={() => setShowAddForm(true)}>Add a Horse</Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {horses.map((horse, i) => (
                        <div
                            key={horse.id}
                            onClick={() => fetchHorseDetail(horse)}
                            className="bg-white rounded-[var(--radius-lg)] border border-sand-200/60 shadow-[var(--shadow-card)] p-5 hover-lift cursor-pointer animate-fade-in group"
                            style={{ animationDelay: `${i * 80}ms` }}
                        >
                            <div className="flex items-center gap-4">
                                {horse.photo_url ? (
                                    <img src={horse.photo_url} alt={horse.name}
                                        className="w-14 h-14 rounded-full object-cover flex-shrink-0" />
                                ) : (
                                    <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${getGenderGradient(horse.gender)} flex items-center justify-center flex-shrink-0`}>
                                        <span className="text-white font-bold text-lg font-display">{horse.name.charAt(0)}</span>
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-gray-900 font-display text-lg truncate">{horse.name}</h3>
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                        {horse.breed && <span className="text-xs px-2 py-0.5 rounded-full bg-sand-100 text-gray-500">{horse.breed}</span>}
                                        {horse.age && <span className="text-xs px-2 py-0.5 rounded-full bg-sand-100 text-gray-500">{horse.age}y</span>}
                                        {horse.color && <span className="text-xs px-2 py-0.5 rounded-full bg-sand-100 text-gray-500">{horse.color}</span>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modals */}
            {editingHorse && renderEditModal()}
            {archiveId && renderArchiveConfirm()}
        </div>
    );
}
