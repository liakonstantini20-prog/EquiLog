import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useNavigate, Link } from 'react-router-dom';
import { Gem } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setError(error.message);
        } else {
            navigate('/');
        }
        setIsLoading(false);
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setError(null);
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin
            }
        });

        if (error) setError(error.message);
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen flex">
            {/* ── Left: Branding Panel ── */}
            <div className="hidden lg:flex flex-col justify-between w-[45%] gradient-forest p-12 relative overflow-hidden">
                {/* Background pattern */}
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
                        Track your training.<br />
                        Elevate your riding.
                    </h2>
                    <p className="text-primary-200 text-lg leading-relaxed max-w-md">
                        The premium equestrian training tracker for riders who are serious about improvement.
                    </p>
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="flex -space-x-2">
                            {['A', 'M', 'K'].map((letter, i) => (
                                <div
                                    key={i}
                                    className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-primary-700"
                                >
                                    <span className="text-white text-xs font-bold">{letter}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-primary-300 text-sm">
                            Trusted by riders worldwide
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Right: Login Form ── */}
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
                        <h1 className="text-3xl font-bold text-gray-900 font-display tracking-tight">Welcome back</h1>
                        <p className="text-gray-500 mt-2">Sign in to your digital stable</p>
                    </div>

                    <form onSubmit={handleEmailLogin} className="space-y-4">
                        {error && (
                            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-[var(--radius-md)] border border-red-100 animate-scale-in">
                                {error}
                            </div>
                        )}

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
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <Button type="submit" className="w-full mt-2" size="lg" isLoading={isLoading}>
                            Sign In
                        </Button>
                    </form>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-sand-200" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-3 bg-background text-gray-500">Or continue with</span>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            className="w-full mt-5"
                            size="lg"
                            onClick={handleGoogleLogin}
                            isLoading={isLoading}
                        >
                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Google
                        </Button>
                    </div>

                    <p className="text-center text-sm text-gray-600 mt-8">
                        Don't have an account?{' '}
                        <Link to="/signup" className="text-primary-600 font-semibold hover:text-primary-700 transition-colors">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
