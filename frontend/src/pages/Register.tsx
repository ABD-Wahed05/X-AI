import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function Register() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [consent, setConsent] = useState(false)
    const navigate = useNavigate()
    const { register } = useAuthStore()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!consent) {
            toast.error("You must agree to data processing")
            return
        }
        try {
            await register(email, password, consent)
            navigate('/')
        } catch (err: any) {
            toast.error(err.response?.data?.detail || "Registration failed")
        }
    }

    return (
        <div className="flex h-[calc(100vh-80px)] items-center justify-center p-4">
            <div className="glass max-w-md w-full p-8 rounded-3xl" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
                <h2 className="text-3xl font-bold mb-2 gradient-text text-center">Join MindGuard</h2>
                <p className="text-slate-400 mb-8 text-center text-sm">Create an account to start your assessment</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-field"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input-field"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                    </div>
                    <div className="flex items-start gap-3 mt-4">
                        <input
                            type="checkbox"
                            id="consent"
                            checked={consent}
                            onChange={(e) => setConsent(e.target.checked)}
                            className="mt-1 w-4 h-4 rounded border-slate-700 text-indigo focus:ring-indigo bg-navy-800"
                        />
                        <label htmlFor="consent" className="text-[10px] text-slate-400 leading-tight">
                            I consent to the processing of my psychological data for prediction purposes. I understand my data is anonymized and stored securely.
                        </label>
                    </div>
                    <button type="submit" className="w-full btn-primary py-3.5 rounded-xl mt-4 relative overflow-hidden group">
                        <span className="relative z-10 w-full flex justify-center font-bold">Create Account</span>
                    </button>
                </form>
                <p className="mt-6 text-center text-xs text-slate-500">
                    Already have an account? <Link to="/login" className="text-indigo-light hover:underline font-medium">Sign In</Link>
                </p>
            </div>
        </div>
    )
}
