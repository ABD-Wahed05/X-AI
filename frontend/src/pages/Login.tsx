import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Brain, Eye, EyeOff, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPwd, setShowPwd] = useState(false)
    const { login, loading } = useAuthStore()
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await login(email, password)
            toast.success('Welcome back!')
            navigate('/survey')
        } catch (err: any) {
            toast.error(err?.response?.data?.detail || 'Login failed')
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="glass p-8 w-full max-w-md fade-in-up">
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                        <Brain size={28} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
                    <p className="text-sm text-slate-400">Sign in to MindGuard XAI</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                        <input id="login-email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" required />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                        <div className="relative">
                            <input id="login-password" type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="input-field pr-10" placeholder="••••••••" required />
                            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button id="login-submit" type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 text-base mt-2">
                        {loading ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full" /> : 'Sign In'}
                    </button>
                </form>

                <p className="text-center text-xs text-slate-500 mt-6">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-indigo-light hover:underline font-medium">Create one</Link>
                </p>

                <div className="mt-6 p-3 rounded-xl text-xs text-slate-500 flex items-center gap-2" style={{ background: 'rgba(99,102,241,0.06)' }}>
                    <Shield size={12} className="text-indigo/60 shrink-0" />
                    Admin credentials: admin@mindguard.ai / Admin@1234
                </div>
            </div>
        </div>
    )
}
