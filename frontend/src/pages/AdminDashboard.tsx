import { useEffect, useState } from 'react'
import { adminAPI } from '../api/client'
import { Users, LayoutDashboard, BrainCog, RefreshCw, BarChart3, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState<any>(null)
    const [models, setModels] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [retrainLoading, setRetrainLoading] = useState(false)

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        try {
            const [mRes, modRes] = await Promise.all([adminAPI.metrics(), adminAPI.models()])
            setMetrics(mRes.data)
            setModels(modRes.data)
        } catch (err) {
            console.error(err)
            toast.error('Failed to load admin data')
        } finally {
            setLoading(false)
        }
    }

    const handleRetrain = async () => {
        setRetrainLoading(true)
        try {
            const { data } = await adminAPI.retrain()
            toast.success(data.message)
        } catch (err) {
            toast.error('Retrain failed')
        } finally {
            setRetrainLoading(false)
        }
    }

    const handlePromote = async (version: string) => {
        try {
            await adminAPI.promote(version)
            toast.success(`Promoted v${version} to active!`)
            loadData()
        } catch (err) {
            toast.error('Failed to promote model')
        }
    }

    if (loading) return <div className="p-12 text-center text-slate-400 animate-pulse">Loading dashboard...</div>

    return (
        <div className="max-w-6xl mx-auto p-8 fade-in-up">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center glow-amber bg-amber/10 border border-amber/20">
                        <LayoutDashboard size={24} className="text-amber" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-white mb-1">Admin Dashboard</h1>
                        <p className="text-sm text-slate-400">System overview & Model Registry</p>
                    </div>
                </div>

                <button onClick={handleRetrain} disabled={retrainLoading} className="btn-primary" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 4px 20px rgba(245,158,11,0.3)' }}>
                    <RefreshCw size={16} className={retrainLoading ? 'animate-spin' : ''} />
                    {retrainLoading ? 'Triggering...' : 'Retrain Model'}
                </button>
            </div>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                <div className="glass p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-400">Total Users</h3>
                        <Users size={18} className="text-indigo-light" />
                    </div>
                    <p className="text-3xl font-bold">{metrics?.total_users}</p>
                </div>
                <div className="glass p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-400">Total Predictions</h3>
                        <BarChart3 size={18} className="text-emerald" />
                    </div>
                    <p className="text-3xl font-bold">{metrics?.total_predictions}</p>
                </div>
                <div className="glass p-6 col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-400">Risk Label Distribution</h3>
                        <span className="text-xs text-slate-500">All Time</span>
                    </div>
                    <div className="flex h-12 rounded-xl overflow-hidden mt-2 border border-white/5">
                        <div style={{ width: `${(metrics?.low_risk_count / metrics?.total_predictions) * 100 || 0}%`, background: '#10b981' }} className="h-full flex items-center justify-center text-xs font-bold px-2 hover:opacity-80 transition-opacity cursor-pointer text-white" title={`Low: ${metrics?.low_risk_count}`}>{metrics?.low_risk_count > 0 && Math.round((metrics?.low_risk_count / metrics?.total_predictions) * 100) + '%'}</div>
                        <div style={{ width: `${(metrics?.moderate_risk_count / metrics?.total_predictions) * 100 || 0}%`, background: '#f59e0b' }} className="h-full flex items-center justify-center text-xs font-bold px-2 hover:opacity-80 transition-opacity cursor-pointer text-white" title={`Moderate: ${metrics?.moderate_risk_count}`}>{metrics?.moderate_risk_count > 0 && Math.round((metrics?.moderate_risk_count / metrics?.total_predictions) * 100) + '%'}</div>
                        <div style={{ width: `${(metrics?.high_risk_count / metrics?.total_predictions) * 100 || 0}%`, background: '#ef4444' }} className="h-full flex items-center justify-center text-xs font-bold px-2 hover:opacity-80 transition-opacity cursor-pointer text-white" title={`High: ${metrics?.high_risk_count}`}>{metrics?.high_risk_count > 0 && Math.round((metrics?.high_risk_count / metrics?.total_predictions) * 100) + '%'}</div>
                    </div>
                    <div className="flex justify-between text-xs mt-2 text-slate-500 font-medium">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald"></span> Low Risk</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber"></span> Moderate Risk</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-danger"></span> High Risk</span>
                    </div>
                </div>
            </div>

            {/* Model Registry Table */}
            <div className="glass overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold flex items-center gap-2"><BrainCog size={18} className="text-indigo-light" /> Model Registry</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-navy-800 text-xs text-slate-400 uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold">Version</th>
                                <th className="px-6 py-4 font-semibold">Algorithm</th>
                                <th className="px-6 py-4 font-semibold">Metrics</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Created At</th>
                                <th className="px-6 py-4 font-semibold text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {models.map((mod) => (
                                <tr key={mod.id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className="font-mono bg-white/5 px-2 py-1 rounded-md text-slate-300">v{mod.version}</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-300">{mod.model_name}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-3 text-xs">
                                            {Object.entries(mod.metrics).map(([k, v]) => (
                                                <span key={k} className="text-slate-400"><span className="text-slate-500">{k}:</span> {typeof v === 'number' ? v.toFixed(3) : v as any}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {mod.is_active ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald/10 text-emerald border border-emerald/20">
                                                <CheckCircle2 size={12} /> Active
                                            </span>
                                        ) : (
                                            <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                                                Archived
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-slate-400">{format(new Date(mod.created_at), 'PPP')}</td>
                                    <td className="px-6 py-4 text-right">
                                        {!mod.is_active && (
                                            <button onClick={() => handlePromote(mod.version)} className="btn-secondary text-xs px-3 py-1.5 border-indigo/20">
                                                Promote
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
