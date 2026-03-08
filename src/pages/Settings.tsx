import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useNavigate } from 'react-router-dom';
import { User, Lock, LogOut, ChevronRight, Save } from 'lucide-react';

export default function Settings() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const [fullName, setFullName] = useState('');
    const [discipline, setDiscipline] = useState('');
    const [experienceLevel, setExperienceLevel] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            setFullName(user.user_metadata?.full_name || '');
            setDiscipline(user.user_metadata?.discipline || '');
            setExperienceLevel(user.user_metadata?.experience_level || '');
        }
    }, [user]);

    const handleSaveProfile = async () => {
        setIsSaving(true);
        setSuccessMsg(null);

        const { error } = await supabase.auth.updateUser({
            data: {
                full_name: fullName,
                discipline,
                experience_level: experienceLevel,
            }
        });

        setIsSaving(false);

        if (!error) {
            setSuccessMsg('Profile updated successfully!');
            setTimeout(() => setSuccessMsg(null), 3000);
        }
    };

    const handleResetPassword = async () => {
        if (!user?.email) return;
        const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
            redirectTo: window.location.origin
        });
        if (!error) {
            setSuccessMsg('Password reset email sent! Check your inbox.');
            setTimeout(() => setSuccessMsg(null), 5000);
        }
    };

    const initials = fullName
        ? fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
        : 'EQ';

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <header>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight font-display">Settings</h1>
                <p className="text-gray-500 mt-1">Manage your profile and account</p>
            </header>

            {successMsg && (
                <div className="p-3 bg-primary-50 text-primary-700 text-sm rounded-[var(--radius-md)] border border-primary-100 animate-scale-in">
                    {successMsg}
                </div>
            )}

            {/* Rider Profile */}
            <Card hover={false}>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User size={18} className="text-primary-500" />
                        Rider Profile
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full gradient-forest flex items-center justify-center">
                            <span className="text-white text-xl font-bold font-display">{initials}</span>
                        </div>
                        <div>
                            <p className="font-bold text-gray-900 font-display text-lg">{fullName || 'Rider'}</p>
                            <p className="text-gray-500 text-sm">{user?.email}</p>
                        </div>
                    </div>

                    <Input
                        label="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                    />

                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-gray-700">Primary Discipline</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {['Jumping', 'Dressage', 'Eventing', 'Hacking'].map(d => (
                                <label
                                    key={d}
                                    className={`flex items-center justify-center p-2.5 rounded-[var(--radius-md)] border cursor-pointer transition-all font-medium text-sm ${discipline === d.toLowerCase()
                                            ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20'
                                            : 'border-sand-200 text-gray-600 hover:bg-sand-50'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="discipline"
                                        value={d.toLowerCase()}
                                        checked={discipline === d.toLowerCase()}
                                        onChange={(e) => setDiscipline(e.target.value)}
                                        className="sr-only"
                                    />
                                    {d}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-gray-700">Experience Level</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['Beginner', 'Intermediate', 'Advanced'].map(lvl => (
                                <label
                                    key={lvl}
                                    className={`flex items-center justify-center p-2.5 rounded-[var(--radius-md)] border cursor-pointer transition-all font-medium text-sm ${experienceLevel === lvl.toLowerCase()
                                            ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20'
                                            : 'border-sand-200 text-gray-600 hover:bg-sand-50'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="experience"
                                        value={lvl.toLowerCase()}
                                        checked={experienceLevel === lvl.toLowerCase()}
                                        onChange={(e) => setExperienceLevel(e.target.value)}
                                        className="sr-only"
                                    />
                                    {lvl}
                                </label>
                            ))}
                        </div>
                    </div>

                    <Button onClick={handleSaveProfile} isLoading={isSaving} className="w-full md:w-auto">
                        <Save size={16} />
                        Save Profile
                    </Button>
                </CardContent>
            </Card>

            {/* Quick Links */}
            <Card hover={false}>
                <CardHeader>
                    <CardTitle>Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-sand-100">
                    <button
                        onClick={() => navigate('/horses')}
                        className="w-full flex items-center justify-between py-3 text-left hover:text-primary-600 transition-colors cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-[var(--radius-sm)] bg-primary-50 flex items-center justify-center">
                                <span className="text-lg">🐴</span>
                            </div>
                            <div>
                                <p className="font-medium text-gray-900 text-sm">Manage Horses</p>
                                <p className="text-xs text-gray-500">Add, edit, or archive your horses</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-400" />
                    </button>
                    <button
                        onClick={handleResetPassword}
                        className="w-full flex items-center justify-between py-3 text-left hover:text-primary-600 transition-colors cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-[var(--radius-sm)] bg-sand-100 flex items-center justify-center">
                                <Lock size={16} className="text-gray-500" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900 text-sm">Change Password</p>
                                <p className="text-xs text-gray-500">Send a password reset email</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-400" />
                    </button>
                </CardContent>
            </Card>

            {/* Sign Out */}
            <Card hover={false}>
                <CardContent>
                    <Button
                        variant="ghost"
                        onClick={signOut}
                        className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                        <LogOut size={18} />
                        Sign Out
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
