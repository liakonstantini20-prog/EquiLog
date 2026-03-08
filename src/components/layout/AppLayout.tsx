import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, ClipboardList, Gem, LogOut, Settings, PlusCircle, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function AppLayout() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const initials = user?.user_metadata?.full_name
        ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
        : 'EQ';

    return (
        <div className="min-h-screen bg-background pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-72">
            {/* ═══ Sidebar (Desktop) ═══ */}
            <aside className="hidden md:flex flex-col w-72 fixed inset-y-0 left-0 gradient-forest-dark z-20 shadow-[var(--shadow-sidebar)]">
                {/* Logo */}
                <div className="p-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[var(--radius-md)] bg-white/15 flex items-center justify-center">
                        <Gem size={22} className="text-primary-200" />
                    </div>
                    <span className="font-display font-bold text-2xl text-white tracking-tight">EquiLog</span>
                </div>

                {/* Quick Action */}
                <div className="px-4 mb-2">
                    <button
                        onClick={() => navigate('/sessions/new')}
                        className="w-full flex items-center justify-center gap-2 h-11 rounded-[var(--radius-md)] 
                                 bg-white/15 text-white text-sm font-semibold
                                 hover:bg-white/25 active:bg-white/10 transition-all duration-200 cursor-pointer"
                    >
                        <PlusCircle size={18} />
                        <span>Log Session</span>
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 mt-4 space-y-1">
                    <SidebarNavItem to="/" icon={<Home size={20} />} label="Dashboard" />
                    <SidebarNavItem to="/history" icon={<ClipboardList size={20} />} label="History" />
                    <SidebarNavItem to="/horses" icon={<HorseIcon />} label="Horses" />
                </nav>

                {/* Bottom section */}
                <div className="p-3 border-t border-white/10 space-y-1">
                    <SidebarNavItem to="/settings" icon={<Settings size={20} />} label="Settings" />
                    <button
                        onClick={signOut}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-[var(--radius-md)] text-white/60 
                                 hover:bg-white/10 hover:text-white transition-all duration-200 font-medium text-sm cursor-pointer"
                    >
                        <LogOut size={20} />
                        <span>Sign Out</span>
                    </button>
                </div>

                {/* User profile */}
                <div className="p-4 border-t border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-xs font-bold">{initials}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-semibold truncate">
                                {user?.user_metadata?.full_name || 'Rider'}
                            </p>
                            <p className="text-white/50 text-xs truncate">{user?.email}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ═══ Desktop Header ═══ */}
            <header className="hidden md:flex items-center justify-between sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-sand-200/50 px-8 py-3">
                <div className="flex items-center gap-3 flex-1">
                    <div className="relative max-w-xs flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full h-9 pl-9 pr-4 rounded-full bg-sand-100 border-0 text-sm text-gray-700 
                                     placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                        />
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/sessions/new')}
                        className="gradient-forest text-white text-sm font-semibold px-5 h-9 rounded-full 
                                 flex items-center gap-2 hover:shadow-md transition-all cursor-pointer"
                    >
                        <PlusCircle size={16} />
                        <span>Log Session</span>
                    </button>
                </div>
            </header>

            {/* ═══ Main Content ═══ */}
            <main className="w-full relative">
                {/* Mobile Header */}
                <header className="md:hidden bg-white/90 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-5 py-3 border-b border-sand-200/50">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-[var(--radius-sm)] gradient-forest flex items-center justify-center">
                            <Gem size={16} className="text-white" />
                        </div>
                        <h1 className="font-display font-bold text-xl text-primary-700 tracking-tight">EquiLog</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full gradient-forest flex items-center justify-center">
                            <span className="text-white text-xs font-bold">{initials}</span>
                        </div>
                    </div>
                </header>

                <div className="p-4 md:p-8 max-w-6xl mx-auto">
                    <Outlet />
                </div>
            </main>

            {/* ═══ Mobile Bottom Navigation ═══ */}
            <nav className="md:hidden fixed bottom-0 w-full bg-white/90 backdrop-blur-md border-t border-sand-200/50 
                          flex justify-around px-2 py-2 pb-[env(safe-area-inset-bottom,0.5rem)] z-10">
                <MobileNavItem to="/" icon={<Home size={22} />} label="Home" />
                <MobileNavItem to="/history" icon={<ClipboardList size={22} />} label="History" />
                {/* Center CTA */}
                <button
                    onClick={() => navigate('/sessions/new')}
                    className="w-14 h-14 -mt-5 rounded-full gradient-forest shadow-lg flex items-center justify-center 
                             text-white active:scale-95 transition-transform cursor-pointer"
                >
                    <PlusCircle size={26} />
                </button>
                <MobileNavItem to="/horses" icon={<HorseIcon />} label="Horses" />
                <MobileNavItem to="/settings" icon={<Settings size={22} />} label="Settings" />
            </nav>
        </div>
    );
}

/* ── Sidebar Nav Item ── */
function SidebarNavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
    return (
        <NavLink
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] transition-all duration-200 text-sm font-medium ${isActive
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`
            }
        >
            {icon}
            <span>{label}</span>
        </NavLink>
    );
}

/* ── Mobile Nav Item ── */
function MobileNavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
    return (
        <NavLink
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
                `flex flex-col items-center justify-center w-14 h-12 rounded-[var(--radius-md)] transition-all duration-200 ${isActive
                    ? 'text-primary-600 font-semibold'
                    : 'text-gray-400 hover:text-gray-600'
                }`
            }
        >
            {icon}
            <span className="text-[10px] mt-0.5 font-medium">{label}</span>
        </NavLink>
    );
}

/* ── Horse Icon (inline SVG since lucide doesn't have one) ── */
function HorseIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 2L20 4L17 3L14 4L13 6L14 8C13 9.5 12 11 10 12.5L8 12L6 13L5 16L4 19L3 22" />
            <path d="M11 14L8 17L9 20L11 22" />
            <path d="M17 3L19 5L18 7L16 8" />
            <circle cx="19" cy="5" r="0.5" fill="currentColor" />
        </svg>
    );
}
