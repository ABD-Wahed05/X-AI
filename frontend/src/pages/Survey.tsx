import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { surveyAPI } from '../api/client'
import { Brain, Moon, Briefcase, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'

const SECTIONS = [
    {
        id: 'mental',
        title: 'Mental Well-being',
        icon: Brain,
        fields: [
            { id: 'emotional_exhaustion', label: 'Emotional Exhaustion', min: 0, max: 10, step: 1, desc: 'How drained do you feel emotionally (0-10)?' },
            { id: 'anxiety_frequency', label: 'Anxiety Frequency', min: 0, max: 4, step: 1, desc: '0=Never, 1=Rarely, 2=Sometimes, 3=Often, 4=Always' },
            { id: 'depressive_thoughts', label: 'Depressive Thoughts', min: 0, max: 4, step: 1, desc: '0=Never, 1=Rarely, 2=Sometimes, 3=Often, 4=Always' },
            { id: 'stress_level', label: 'Overall Stress Level', min: 0, max: 10, step: 1, desc: 'Current perceived stress (0-10)' },
            { id: 'coping_ability', label: 'Coping Ability', min: 1, max: 5, step: 1, desc: 'How well can you handle challenges (1-5)?' },
        ]
    },
    {
        id: 'lifestyle',
        title: 'Sleep & Lifestyle',
        icon: Moon,
        fields: [
            { id: 'sleep_hours_avg', label: 'Avg Sleep Hours', min: 0, max: 12, step: 0.5, desc: 'Hours of sleep per night' },
            { id: 'sleep_quality', label: 'Sleep Quality', min: 1, max: 5, step: 1, desc: '1=Very Poor, 5=Excellent' },
            { id: 'insomnia_days_per_week', label: 'Insomnia Frequency', min: 0, max: 7, step: 1, desc: 'Days per week facing sleep issues' },
            { id: 'physical_activity_days', label: 'Physical Activity', min: 0, max: 7, step: 1, desc: 'Days per week of exercise/activity' },
        ]
    },
    {
        id: 'work',
        title: 'Work & Environment',
        icon: Briefcase,
        fields: [
            { id: 'work_hours_per_day', label: 'Work Hours', min: 0, max: 18, step: 0.5, desc: 'Average daily work/study hours' },
            { id: 'workload_pressure', label: 'Workload Pressure', min: 1, max: 10, step: 1, desc: 'Perceived intensity (1-10)' },
            { id: 'work_life_balance', label: 'Work-Life Balance', min: 1, max: 5, step: 1, desc: 'Satisfaction level (1-5)' },
            { id: 'social_support_score', label: 'Social Support', min: 1, max: 10, step: 1, desc: 'Availability of help from others (1-10)' },
            { id: 'loneliness_score', label: 'Loneliness Level', min: 1, max: 10, step: 1, desc: 'Frequency of feeling isolated (1-10)' },
            { id: 'motivation_level', label: 'Motivation Level', min: 1, max: 5, step: 1, desc: 'Interest in daily activities (1-5)' },
        ]
    }
]

export default function Survey() {
    const navigate = useNavigate()
    const [step, setStep] = useState(0)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState<Record<string, number>>({
        emotional_exhaustion: 5,
        anxiety_frequency: 1,
        depressive_thoughts: 1,
        sleep_hours_avg: 7,
        sleep_quality: 3,
        insomnia_days_per_week: 1,
        work_hours_per_day: 8,
        workload_pressure: 5,
        work_life_balance: 3,
        social_support_score: 7,
        loneliness_score: 3,
        physical_activity_days: 3,
        stress_level: 5,
        motivation_level: 4,
        coping_ability: 4,
    })

    const currentSection = SECTIONS[step]

    const handleNext = () => {
        if (step < SECTIONS.length - 1) setStep(step + 1)
        else handleSubmit()
    }

    const handleSubmit = async () => {
        setLoading(true)
        try {
            const { data } = await surveyAPI.submit(formData)
            toast.success('Assessment submitted!')
            navigate(`/results/${data.id}`)
        } catch (err) {
            toast.error('Submission failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-3xl mx-auto p-8 fade-in-up">
            {/* Header / Progress */}
            <div className="mb-10">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-indigo/10 border border-indigo/20 glow-indigo">
                        <currentSection.icon className="text-indigo-light" size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-white">New Assessment</h1>
                        <p className="text-slate-400">Step {step + 1} of {SECTIONS.length}: {currentSection.title}</p>
                    </div>
                </div>

                <div className="flex gap-2 h-1.5">
                    {SECTIONS.map((_, i) => (
                        <div key={i} className={`flex-1 rounded-full transition-all duration-300 ${i <= step ? 'bg-indigo shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'bg-slate-800'}`} />
                    ))}
                </div>
            </div>

            {/* Form Fields */}
            <div className="glass p-8 mb-8 space-y-10">
                {currentSection.fields.map((f) => (
                    <div key={f.id} className="space-y-4">
                        <div className="flex justify-between items-end">
                            <div>
                                <label className="block text-sm font-semibold text-white mb-1">{f.label}</label>
                                <p className="text-xs text-slate-500">{f.desc}</p>
                            </div>
                            <span className="text-xl font-mono font-bold text-indigo-light bg-indigo/10 px-3 py-1 rounded-lg border border-indigo/20">
                                {formData[f.id]}
                            </span>
                        </div>
                        <input
                            type="range"
                            min={f.min}
                            max={f.max}
                            step={f.step}
                            value={formData[f.id]}
                            onChange={(e) => setFormData(prev => ({ ...prev, [f.id]: parseFloat(e.target.value) }))}
                            className="w-full"
                        />
                    </div>
                ))}
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-between items-center">
                <button
                    onClick={() => setStep(step - 1)}
                    disabled={step === 0 || loading}
                    className="btn-secondary disabled:opacity-30"
                >
                    <ArrowLeft size={18} /> Previous
                </button>

                <button
                    onClick={handleNext}
                    disabled={loading}
                    className="btn-primary"
                >
                    {loading ? (
                        <span className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                    ) : (
                        <>
                            {step === SECTIONS.length - 1 ? 'Get Results' : 'Next Step'}
                            {step === SECTIONS.length - 1 ? <CheckCircle2 size={18} /> : <ArrowRight size={18} />}
                        </>
                    )}
                </button>
            </div>
        </div>
    )
}

