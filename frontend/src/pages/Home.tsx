import { Link } from 'react-router-dom'
import { Brain, ShieldCheck, Zap, LineChart, ArrowRight, Lock } from 'lucide-react'

export default function Home() {
    return (
        <div className="min-h-screen">
            {/* Hero */}
            <section className="relative px-8 pt-28 pb-24 text-center overflow-hidden">
                <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(99,102,241,0.22), transparent)' }} />
                <div className="relative z-10 max-w-3xl mx-auto fade-in-up">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-semibold text-indigo-light border border-indigo/30" style={{ background: 'rgba(99,102,241,0.1)' }}>
                        <Zap size={12} className="text-indigo-light" />
                        XAI-Powered Mental Health Screening
                    </div>
                    <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
                        Understand Your{' '}
                        <span className="gradient-text">Mental Health</span>
                        <br />With AI Transparency
                    </h1>
                    <p className="text-lg text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed">
                        MindGuard uses explainable AI to assess mental health risk factors and shows you{' '}
                        <em>exactly why</em> — with SHAP and LIME explanations.
                    </p>
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        <Link to="/register" className="btn-primary text-base px-8 py-4">
                            Start Assessment <ArrowRight size={18} />
                        </Link>
                        <Link to="/login" className="btn-secondary text-base px-8 py-4">
                            Sign In
                        </Link>
                    </div>
                </div>

                {/* Floating cards */}
                <div className="relative z-10 max-w-4xl mx-auto mt-20 grid grid-cols-3 gap-4 text-left">
                    {[
                        { icon: Brain, color: '#6366f1', label: 'AI Risk Prediction', desc: 'XGBoost classifier calibrated on 15 mental health indicators' },
                        { icon: LineChart, color: '#10b981', label: 'SHAP Explanations', desc: 'Feature-level attribution so you understand the model\'s reasoning' },
                        { icon: ShieldCheck, color: '#f59e0b', label: 'Privacy-First', desc: 'Anonymized data, GDPR-compliant, no names stored ever' },
                    ].map(({ icon: Icon, color, label, desc }) => (
                        <div key={label} className="glass p-6 hover:scale-[1.02] transition-transform duration-200 cursor-default">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: `${color}22` }}>
                                <Icon size={20} style={{ color }} />
                            </div>
                            <h3 className="font-semibold text-white mb-1">{label}</h3>
                            <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Risk levels section */}
            <section className="px-8 py-20 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-center mb-12">Three-Level Risk Classification</h2>
                <div className="grid grid-cols-3 gap-6">
                    {[
                        { level: 'Low Risk', color: '#10b981', desc: 'No significant indicators of mental health deterioration. Maintain healthy habits.' },
                        { level: 'Moderate Risk', color: '#f59e0b', desc: 'Some concerning indicators. Consider stress management and follow-up.' },
                        { level: 'High Risk', color: '#ef4444', desc: 'Multiple significant indicators. Seek professional consultation promptly.' },
                    ].map(({ level, color, desc }) => (
                        <div key={level} className="glass p-6 text-center" style={{ borderColor: `${color}33` }}>
                            <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: `${color}22`, border: `2px solid ${color}44` }}>
                                <span className="text-xl font-bold" style={{ color }}>{level[0]}</span>
                            </div>
                            <h3 className="font-semibold mb-2" style={{ color }}>{level}</h3>
                            <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Disclaimer */}
            <section className="px-8 pb-16 max-w-2xl mx-auto text-center">
                <div className="glass p-6" style={{ borderColor: 'rgba(245,158,11,0.3)' }}>
                    <div className="flex items-center justify-center gap-2 mb-2 text-amber font-semibold">
                        <Lock size={16} /> Important Disclaimer
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                        MindGuard XAI is for <strong className="text-white">screening purposes only</strong> and does not constitute a clinical diagnosis.
                        Results should not replace professional medical advice. If you are in crisis, please contact a mental health helpline immediately.
                    </p>
                </div>
            </section>
        </div>
    )
}
