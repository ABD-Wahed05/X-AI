import { useState, useEffect } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { Brain, ClipboardList, History, LogOut, Shield, Sun, Moon } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function Layout() {
    const { isAuthenticated, user, logout } = useAuthStore()
    const navigate = useNavigate()
    const loc = useLocation()

    const [isDarkMode, setIsDarkMode] = useState(() => {
        return localStorage.getItem('theme') !== 'light'
    })

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.remove('light')
            localStorage.setItem('theme', 'dark')
        } else {
            document.documentElement.classList.add('light')
            localStorage.setItem('theme', 'light')
        }
    }, [isDarkMode])

    const toggleTheme = () => setIsDarkMode(!isDarkMode)

    const handleLogout = () => { logout(); navigate('/') }
    const isActive = (path: string) => loc.pathname === path

    return (
        <div className="flex min-h-screen">
            {/* Sidebar */}
            {isAuthenticated && (
                <aside className="w-64 glass border-r border-white/5 flex flex-col fixed top-0 left-0 h-full z-40" style={{ borderRadius: 0, borderRight: '1px solid rgba(99,102,241,0.1)' }}>
                    {/* Logo */}
                    <div className="p-6 border-b border-white/5">
                        <Link to="/" className="flex items-center gap-3 group">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center pulse-glow" style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                                <Brain size={20} className="text-white" />
                            </div>
                            <span className="font-bold text-lg gradient-text">MindGuard</span>
                        </Link>
                    </div>

                    {/* Nav */}
                    <nav className="flex-1 p-4 space-y-1">
                        {[
                            { to: '/survey', icon: ClipboardList, label: 'New Assessment' },
                            { to: '/history', icon: History, label: 'My History' },
                            ...(user?.role === 'admin' || user?.role === 'data_scientist'
                                ? [{ to: '/admin', icon: Shield, label: 'Admin Panel' }]
                                : []),
                        ].map(({ to, icon: Icon, label }) => (
                            <Link
                                key={to}
                                to={to}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${isActive(to)
                                    ? 'bg-indigo/20 text-indigo-light border border-indigo/30'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Icon size={18} />
                                {label}
                            </Link>
                        ))}
                    </nav>

                    {/* User info */}
                    <div className="p-4 border-t border-white/5">
                        <div className="flex items-center gap-3 mb-3 px-2">
                            <div className="w-8 h-8 rounded-full bg-indigo/30 flex items-center justify-center text-indigo-light text-xs font-bold">
                                {user?.email?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-white truncate">{user?.email || 'User'}</p>
                                <p className="text-xs text-slate-500 capitalize">{user?.role || 'user'}</p>
                            </div>
                        </div>
                        <button onClick={toggleTheme} className="btn-ghost w-full justify-start text-slate-400 hover:text-white transition-colors mb-1">
                            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                        </button>
                        <button onClick={handleLogout} className="btn-ghost w-full justify-start text-slate-400 hover:text-danger transition-colors">
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </div>
                </aside>
            )}

            {/* Main content */}
            <main className={`flex-1 ${isAuthenticated ? 'ml-64' : ''}`}>
                {/* Top bar for unauthenticated */}
                {!isAuthenticated && (
                    <header className="fixed top-0 left-0 right-0 z-50 px-8 py-4 flex items-center justify-between" style={{ background: 'rgba(10,15,30,0.8)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                        <Link to="/" className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                                <Brain size={18} className="text-white" />
                            </div>
                            <span className="font-bold gradient-text">MindGuard XAI</span>
                        </Link>
                        <div className="flex items-center gap-3">
                            <button onClick={toggleTheme} className="btn-ghost p-2 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                            </button>
                            <Link to="/login" className="btn-ghost">Sign In</Link>
                            <Link to="/register" className="btn-primary">Get Started</Link>
                        </div>
                    </header>
                )}
                <div className={!isAuthenticated ? 'pt-16' : ''}>
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
