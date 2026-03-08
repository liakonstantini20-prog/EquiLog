import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useNavigate, Link } from 'react-router-dom';
import { Gem } from 'lucide-react';

export default function Signup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setSuccessMsg(null);

        const { error, data } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                }
            }
        });

        if (error) {
            setError(error.message);
        } else {
            if (data.session) {
                navigate('/');
            } else {
                setSuccessMsg('Registration successful! Please check your email to verify your account.');
            }
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen flex">
            {/* ── Left: Branding Panel ── */}
            <div className="hidden lg:flex flex-col justify-between w-[45%] gradient-forest p-12 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 -left-10 w-60 h-60 rounded-full bg-white/20 blur-3xl" />
                    <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-11 h-11 rounded-[var(--radius-md)] bg-white/15 flex items-center justify-center">
                            <Gem size={22} className="text-primary-200" />
                        </div>
                        <span className="font-display font-bold text-3xl text-white tracking-tight">EquiLog</span>
                    </div>
                </div>

                <div className="relative z-10">
                    <h2 className="font-display font-bold text-4xl text-white leading-tight mb-4">
                        Start your journey.<br />
                        Ride with purpose.
                    </h2>
                    <p className="text-primary-200 text-lg leading-relaxed max-w-md">
                        Join thousands of riders using EquiLog to track progress, log sessions, and achieve their equestrian goals.
                    </p>
                </div>

                <div className="relative z-10">
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { value: '10K+', label: 'Sessions Logged' },
                            { value: '500+', label: 'Active Riders' },
                            { value: '4.9★', label: 'App Rating' },
                        ].map((stat, i) => (
                            <div key={i} className="bg-white/10 rounded-[var(--radius-md)] p-3 text-center">
                                <p className="text-white font-bold font-display text-lg">{stat.value}</p>
                                <p className="text-primary-300 text-xs">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Right: Signup Form ── */}
            <div className="flex-1 flex items-center justify-center p-6 md:p-12 bg-background">
                <div className="w-full max-w-md animate-fade-in">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
                        <div className="w-10 h-10 rounded-[var(--radius-md)] gradient-forest flex items-center justify-center">
                            <Gem size={20} className="text-white" />
                        </div>
                        <span className="font-display font-bold text-2xl text-primary-700 tracking-tight">EquiLog</span>
                    </div>

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 font-display tracking-tight">Create your account</h1>
                        <p className="text-gray-500 mt-2">Start tracking your riding journey</p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-4">
                        {error && (
                            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-[var(--radius-md)] border border-red-100 animate-scale-in">
                                {error}
                            </div>
                        )}

                        {successMsg && (
                            <div className="p-3 bg-primary-50 text-primary-700 text-sm rounded-[var(--radius-md)] border border-primary-100 animate-scale-in">
                                {successMsg}
                            </div>
                        )}

                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="e.g. Jane Doe"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                        />

                        <Input
                            label="Email"
                            type="email"
                            placeholder="rider@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="Create a strong password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />

                        <Button type="submit" className="w-full mt-2" size="lg" isLoading={isLoading}>
                            Create Account
                        </Button>
                    </form>

                    <p className="text-center text-sm text-gray-600 mt-8">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700 transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
