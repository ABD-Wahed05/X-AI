import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { predictionAPI } from '../api/client'
import { FileDown, FileCode, AlertTriangle, ShieldCheck, PieChart, Gamepad2, ArrowRight } from 'lucide-react'
import Plot from 'react-plotly.js'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'

export default function Results() {
    const { predictionId } = useParams()
    const [prediction, setPrediction] = useState<any>(null)
    const [explanation, setExplanation] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadData() {
            try {
                const [pRes, eRes] = await Promise.all([
                    predictionAPI.get(Number(predictionId)),
                    predictionAPI.explain(Number(predictionId)),
                ])
                setPrediction(pRes.data)
                setExplanation(eRes.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [predictionId])

    if (loading) return (
        <div className="p-12 text-center text-slate-400">
            <span className="animate-spin inline-block w-6 h-6 border-2 border-indigo/30 border-t-indigo rounded-full mb-4 block mx-auto" />
            <p>Running ML inference & generating SHAP values...</p>
        </div>
    )
    if (!prediction) return <div className="p-8 text-red-400">Failed to load prediction.</div>

    const isHighRisk = prediction.risk_label === 2
    const badgeColor = prediction.risk_label === 0 ? '#10b981' : prediction.risk_label === 1 ? '#f59e0b' : '#ef4444'

    // SHAP bar chart data (top 10 by absolute value)
    const shapData = explanation?.shap_values as number[] | undefined
    const featureNames = explanation?.feature_names as string[] | undefined
    const featureVals = explanation?.feature_values as number[] | undefined

    const shapChartData = featureNames
        ? featureNames
            .map((n: string, i: number) => ({
                name: n.replace(/_/g, ' '),
                shap: parseFloat((shapData![i] ?? 0).toFixed(3)),
                val: featureVals![i] ?? 0,
            }))
            .sort((a, b) => Math.abs(b.shap) - Math.abs(a.shap))
            .slice(0, 10)
        : []

    // Probability donut
    const probVals = [
        prediction.probabilities['Low Risk'],
        prediction.probabilities['Moderate Risk'],
        prediction.probabilities['High Risk'],
    ]

    const handleDownloadJSON = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ prediction, explanation }, null, 2))
        const downloadAnchorNode = document.createElement('a')
        downloadAnchorNode.setAttribute("href", dataStr)
        downloadAnchorNode.setAttribute("download", `mindguard_raw_data_${predictionId}.json`)
        document.body.appendChild(downloadAnchorNode)
        downloadAnchorNode.click()
        downloadAnchorNode.remove()
    }

    const handleDownload = async () => {
        try {
            const { data } = await predictionAPI.downloadReport(Number(predictionId))
            const url = window.URL.createObjectURL(new Blob([data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `mindguard_report_${predictionId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <div className="max-w-6xl mx-auto p-8 fade-in-up">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-white mb-2">Assessment Results</h1>
                    <p className="text-sm text-slate-400">Model Version: {prediction.model_version}</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={handleDownloadJSON}
                        className="btn-secondary border-indigo/20"
                    >
                        <FileCode size={18} /> Download JSON
                    </button>
                    <button
                        onClick={handleDownload}
                        className="btn-secondary"
                    >
                        <FileDown size={18} /> Download PDF Report
                    </button>
                </div>
            </div>

            {/* Risk Badge + Pie Chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div
                    className="glass p-8 flex flex-col items-center justify-center text-center relative overflow-hidden"
                    style={{ borderColor: `${badgeColor}33` }}
                >
                    <div className="absolute inset-0 opacity-10" style={{ background: `radial-gradient(circle at center, ${badgeColor}, transparent)` }} />
                    <div
                        className="w-20 h-20 rounded-full flex items-center justify-center mb-6 relative z-10"
                        style={{ background: `${badgeColor}22`, border: `2px solid ${badgeColor}66` }}
                    >
                        {isHighRisk
                            ? <AlertTriangle size={32} style={{ color: badgeColor }} />
                            : <ShieldCheck size={32} style={{ color: badgeColor }} />}
                    </div>
                    <h2 className="text-4xl font-bold mb-3 relative z-10" style={{ color: badgeColor }}>
                        {prediction.risk_label_text}
                    </h2>
                    <p className="text-sm text-slate-300 relative z-10">
                        {prediction.risk_label === 0
                            ? 'Continue healthy habits and maintain your current routine.'
                            : prediction.risk_label === 1
                                ? 'Some concerning indicators detected. Consider stress management techniques.'
                                : 'Multiple significant risk factors identified. Please seek professional consultation promptly.'}
                    </p>
                </div>

                <div className="glass p-6">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <PieChart size={18} className="text-indigo-light" /> Probability Distribution
                    </h3>
                    <Plot
                        data={[
                            {
                                values: probVals,
                                labels: ['Low Risk', 'Moderate Risk', 'High Risk'],
                                type: 'pie',
                                marker: { colors: ['#10b981', '#f59e0b', '#ef4444'] },
                                textinfo: 'percent',
                                hole: 0.45,
                            },
                        ]}
                        layout={{
                            width: 320,
                            height: 250,
                            margin: { t: 10, b: 10, l: 10, r: 10 },
                            paper_bgcolor: 'rgba(0,0,0,0)',
                            plot_bgcolor: 'rgba(0,0,0,0)',
                            font: { color: '#cbd5e1' },
                            showlegend: true,
                            legend: { orientation: 'v', x: 1.05, y: 0.5 },
                        }}
                        config={{ displayModeBar: false }}
                    />
                </div>
            </div>

            {/* SHAP Bar Chart */}
            {shapChartData.length > 0 && (
                <div className="glass p-8 mb-8">
                    <h3 className="text-xl font-bold mb-1">SHAP Explainability — Why this prediction was made</h3>
                    <p className="text-sm text-slate-400 mb-6">
                        <span className="text-red-400 font-semibold">Red</span> = increases risk &nbsp;|&nbsp;
                        <span className="text-emerald font-semibold">Green</span> = reduces risk. Longer bar = stronger influence.
                    </p>
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart
                            data={shapChartData}
                            layout="vertical"
                            margin={{ top: 5, right: 50, left: 190, bottom: 5 }}
                        >
                            <XAxis
                                type="number"
                                tick={{ fill: '#94a3b8', fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                dataKey="name"
                                type="category"
                                width={185}
                                tick={{ fill: '#e2e8f0', fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: '#0d1530',
                                    border: '1px solid rgba(99,102,241,0.3)',
                                    borderRadius: 8,
                                    color: '#e2e8f0',
                                    fontSize: 12,
                                }}
                                formatter={(v: number | undefined, _: any, props: any) => [
                                    v !== undefined ? `${v > 0 ? '+' : ''}${v}  (survey value: ${props.payload.val.toFixed(1)})` : 'N/A',
                                    'SHAP',
                                ]}
                            />
                            <ReferenceLine x={0} stroke="rgba(255,255,255,0.15)" />
                            <Bar dataKey="shap" radius={[0, 4, 4, 0]}>
                                {shapChartData.map((entry, i) => (
                                    <Cell key={i} fill={entry.shap > 0 ? '#ef4444' : '#10b981'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Moderate Risk - Suggestion */}
            {prediction.risk_label === 1 && (
                <div className="glass p-8 mb-8 border-amber/30 bg-amber/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-amber/10 border border-amber/20 glow-amber">
                            <Gamepad2 size={24} className="text-amber" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">Time for a Mental Break?</h3>
                            <p className="text-sm text-slate-400">Taking a small break can help reduce stress indicators.</p>
                        </div>
                    </div>
                    <div className="p-6 rounded-xl bg-navy-800/50 border border-white/5 text-center">
                        <p className="text-slate-300 mb-6 italic">"A little play goes a long way in clearing the mind."</p>
                        <a
                            href="https://poki.com/en/classic"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary inline-flex bg-amber hover:bg-amber-dark shadow-amber/20"
                            style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 4px 15px rgba(245,158,11,0.3)' }}
                        >
                            Play a Classic Game <ArrowRight size={18} />
                        </a>
                    </div>
                </div>
            )}

            {/* High-risk safe messaging */}
            {isHighRisk && (
                <div className="p-6 rounded-xl border border-red-500/30 bg-red-500/10 mb-8">
                    <h3 className="text-lg font-bold text-red-400 mb-2 flex items-center gap-2">
                        <AlertTriangle size={18} /> Professional Support Resources
                    </h3>
                    <p className="text-sm text-slate-300 mb-4">We strongly advise consulting a mental health professional. You are not alone.</p>
                    <ul className="text-sm font-medium space-y-2 text-red-400">
                        <li>• iCall (India): 9152987821 | icallhelpline.org</li>
                        <li>• Vandrevala Foundation: 1860-2662-345 (24/7)</li>
                        <li>• NIMHANS Helpline: 080-46110007</li>
                    </ul>
                </div>
            )}
        </div>
    )
}
