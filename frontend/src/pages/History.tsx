import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { surveyAPI } from '../api/client'
import { History as HistoryIcon, ArrowRight, Activity, Calendar } from 'lucide-react'
import { format } from 'date-fns'

export default function History() {
    const [history, setHistory] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            try {
                const { data } = await surveyAPI.history()
                setHistory(data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    if (loading) return <div className="p-12 text-center text-slate-400"><span className="animate-spin inline-block w-6 h-6 border-2 border-indigo/30 border-t-indigo rounded-full" /></div>

    return (
        <div className="max-w-4xl mx-auto p-8 fade-in-up">
            <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center glow-indigo bg-indigo/10 border border-indigo/20">
                    <HistoryIcon size={24} className="text-indigo-light" />
                </div>
                <div>
                    <h1 className="text-3xl font-extrabold text-white mb-1">Assessment History</h1>
                    <p className="text-sm text-slate-400">View your past mental health screenings</p>
                </div>
            </div>

            {history.length === 0 ? (
                <div className="glass p-12 text-center border-dashed border-2 border-white/10 rounded-2xl">
                    <Activity size={48} className="mx-auto mb-4 text-slate-500" />
                    <h3 className="text-xl font-semibold mb-2 text-white">No history found</h3>
                    <p className="text-slate-400 mb-6">You haven't completed any assessments yet.</p>
                    <Link to="/survey" className="btn-primary">
                        Start Assessment
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {history.map((s) => (
                        <div key={s.id} className="glass p-5 flex items-center justify-between hover:bg-white/5 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700">
                                    <Calendar size={16} />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">Assessment #{s.id}</p>
                                    <p className="text-xs text-slate-400">{format(new Date(s.submitted_at), 'PPP ')} • {format(new Date(s.submitted_at), 'p')}</p>
                                </div>
                            </div>
                            <Link to={`/results/${s.prediction_id}`} className="btn-secondary text-xs px-4 py-2">
                                View Result <ArrowRight size={14} />
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
