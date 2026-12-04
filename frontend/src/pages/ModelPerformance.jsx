
import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, BarChart, Bar
} from 'recharts'
import {
  TrendingUp, Target, Activity, MapPin, CalendarDays, RefreshCw
} from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
const API = `${API_BASE}/api/evaluation`

function Metric({ icon, label, value, unit, color }) {
  const styles = {
    lime: 'text-lime-300 bg-lime-300/10',
    blue: 'text-blue-300 bg-blue-300/10',
    orange: 'text-orange-300 bg-orange-300/10',
    purple: 'text-purple-300 bg-purple-300/10'
  }

  return (
    <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 hover:border-white/10 transition">
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs text-slate-400">{label}</span>
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${styles[color]}`}>
          {icon}
        </span>
      </div>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-[11px] text-slate-600 mt-2">{unit}</p>
    </div>
  )
}

export default function ModelPerformance() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedYear, setSelectedYear] = useState('all')

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('API unavailable')

      const rows = await response.json()
      setData(rows.map(r => ({
        ...r,
        year: Number(r.year),
        actual_yield: Number(r.actual_yield),
        predicted_yield: Number(r.predicted_yield),
        absolute_error: Number(r.absolute_error)
      })).sort((a, b) => a.year - b.year))

      setError('')
    } catch {
      setError('Could not connect to FastAPI. Make sure backend is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const years = useMemo(
    () => [...new Set(data.map(d => d.year))].sort(),
    [data]
  )

  const filtered = useMemo(
    () => selectedYear === 'all'
      ? data
      : data.filter(d => d.year === Number(selectedYear)),
    [data, selectedYear]
  )

  const average = key => filtered.length
    ? filtered.reduce((sum, d) => sum + d[key], 0) / filtered.length
    : 0

  const actual = average('actual_yield')
  const predicted = average('predicted_yield')
  const errorAvg = average('absolute_error')

  const cropMetrics = useMemo(() => {
    const grouped = {}

    filtered.forEach(row => {
      const crop = String(row.crop).replaceAll('_', ' ')
      if (!grouped[crop]) grouped[crop] = { crop, totalError: 0, samples: 0 }

      grouped[crop].totalError += Number(row.absolute_error)
      grouped[crop].samples += 1
    })

    return Object.values(grouped).map(item => ({
      crop: item.crop,
      mae: Number((item.totalError / item.samples).toFixed(3)),
      samples: item.samples
    }))
  }, [filtered])

  const tooltipStyle = {
    background: '#102219',
    border: '1px solid #ffffff18',
    borderRadius: 12,
    color: '#fff'
  }

  return (
    <div className="space-y-7">

      <section>
        <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
          Performance overview
        </p>
        <h3 className="text-2xl font-bold">Yield analytics</h3>
        <p className="text-sm text-slate-500 mt-1">
          Model evaluation on the available test dataset
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-[#102219] border border-white/5 rounded-xl px-3 py-2.5">
          <CalendarDays size={15} className="text-lime-400"/>
          <select
            value={selectedYear}
            onChange={e => setSelectedYear(e.target.value)}
            className="bg-transparent text-sm outline-none text-slate-200"
          >
            <option value="all" className="bg-[#102219]">All years</option>
            {years.map(y => (
              <option key={y} value={y} className="bg-[#102219]">{y}</option>
            ))}
          </select>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-[#102017] font-semibold rounded-xl px-4 py-2.5 text-sm transition"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''}/>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 text-red-300 p-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-500">Loading analytics...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <Metric icon={<TrendingUp size={18}/>} label="Average actual yield" value={actual.toFixed(2)} unit="dataset units" color="lime"/>
            <Metric icon={<Target size={18}/>} label="Average predicted yield" value={predicted.toFixed(2)} unit="dataset units" color="blue"/>
            <Metric icon={<Activity size={18}/>} label="Mean absolute error" value={errorAvg.toFixed(2)} unit="dataset units" color="orange"/>
            <Metric icon={<MapPin size={18}/>} label="County GEOID" value={filtered[0]?.geoid || '—'} unit="test location" color="purple"/>
          </div>

          <section>
            <div className="mb-4">
              <h4 className="text-lg font-bold">Model Performance</h4>
              <p className="text-xs text-slate-500 mt-1">Evaluation on held-out test dataset (15 records)</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Metric icon={<Target size={18}/>} label="Mean Absolute Error (MAE)" value="1.81" unit="Lower is better" color="orange"/>
              <Metric icon={<Activity size={18}/>} label="Root Mean Squared Error (RMSE)" value="2.43" unit="Lower is better" color="blue"/>
              <Metric icon={<TrendingUp size={18}/>} label="R² Score" value="0.36" unit="Coefficient of determination" color="lime"/>
            </div>
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <section className="xl:col-span-2 rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">
              <div className="flex flex-wrap justify-between gap-3 mb-6">
                <div>
                  <h4 className="font-semibold">Actual vs predicted yield</h4>
                  <p className="text-xs text-slate-500 mt-1">Year-wise model comparison</p>
                </div>
                <span className="text-[10px] rounded-lg px-2.5 py-1.5 bg-lime-400/10 text-lime-300 border border-lime-400/10">
                  HISTORICAL TEST DATA
                </span>
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={filtered} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a3e635" stopOpacity={0.24}/>
                        <stop offset="95%" stopColor="#a3e635" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="predFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.18}/>
                        <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#ffffff0b" strokeDasharray="4 5" vertical={false}/>
                    <XAxis dataKey="year" tick={{ fill: '#718078', fontSize: 12 }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fill: '#718078', fontSize: 11 }} axisLine={false} tickLine={false}/>
                    <Tooltip contentStyle={tooltipStyle}/>
                    <Legend wrapperStyle={{ fontSize: 12, color: '#aab7ae' }}/>
                    <Area type="monotone" dataKey="actual_yield" name="Actual yield" stroke="#a3e635" strokeWidth={2.5} fill="url(#actualFill)" dot={{ r: 4, fill: '#a3e635', strokeWidth: 0 }}/>
                    <Area type="monotone" dataKey="predicted_yield" name="Predicted yield" stroke="#60a5fa" strokeWidth={2.5} fill="url(#predFill)" dot={{ r: 4, fill: '#60a5fa', strokeWidth: 0 }}/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">
              <h4 className="font-semibold">Prediction error</h4>
              <p className="text-xs text-slate-500 mt-1 mb-6">Absolute error by year</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filtered} margin={{ top: 5, right: 0, left: -22, bottom: 0 }}>
                    <CartesianGrid stroke="#ffffff0b" strokeDasharray="4 5" vertical={false}/>
                    <XAxis dataKey="year" tick={{ fill: '#718078', fontSize: 11 }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fill: '#718078', fontSize: 11 }} axisLine={false} tickLine={false}/>
                    <Tooltip contentStyle={tooltipStyle}/>
                    <Bar dataKey="absolute_error" name="Absolute error" fill="#fb923c" radius={[5, 5, 0, 0]} barSize={28}/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="border-t border-white/5 pt-4 mt-2 flex justify-between text-xs">
                <span className="text-slate-500">Average error</span>
                <span className="font-semibold text-orange-300">{errorAvg.toFixed(2)}</span>
              </div>
            </section>
          </div>

          <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">
            <h4 className="font-semibold">Crop-wise Model Performance</h4>
            <p className="text-xs text-slate-500 mt-1 mb-5">
              Mean Absolute Error comparison across tested crops
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropMetrics} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                  <CartesianGrid stroke="#ffffff0b" strokeDasharray="4 5" vertical={false}/>
                  <XAxis dataKey="crop" tick={{ fill: '#aab7ae', fontSize: 12 }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fill: '#718078', fontSize: 11 }} axisLine={false} tickLine={false}/>
                  <Tooltip contentStyle={tooltipStyle}/>
                  <Bar dataKey="mae" name="Mean Absolute Error" fill="#a3e635" radius={[6, 6, 0, 0]} barSize={45}/>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              {cropMetrics.map(item => (
                <div key={item.crop} className="rounded-xl bg-white/[0.03] p-3">
                  <p className="text-xs text-slate-400 capitalize">{item.crop}</p>
                  <p className="text-lg font-bold text-lime-300 mt-1">{item.mae.toFixed(2)}</p>
                  <p className="text-[10px] text-slate-500">{item.samples} test records</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h4 className="font-semibold">Prediction records</h4>
                <p className="text-xs text-slate-500 mt-1">Actual and model-estimated yield values</p>
              </div>
              <span className="text-xs text-slate-500">{filtered.length} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-white/5">
                    <th className="py-3 pr-4">Year</th>
                    <th className="py-3 px-3">Crop</th>
                    <th className="py-3 px-3">Actual</th>
                    <th className="py-3 px-3">Predicted</th>
                    <th className="py-3 px-3">Abs. error</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => (
                    <tr key={`${r.geoid}-${r.year}-${r.crop}`} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                      <td className="py-4 pr-4 font-semibold text-white">{r.year}</td>
                      <td className="py-4 px-3 capitalize text-slate-300">{String(r.crop).replaceAll('_', ' ')}</td>
                      <td className="py-4 px-3 text-slate-300">{r.actual_yield.toFixed(2)}</td>
                      <td className="py-4 px-3 text-blue-300">{r.predicted_yield.toFixed(2)}</td>
                      <td className="py-4 px-3 text-orange-300">{r.absolute_error.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filtered.length && (
                <p className="text-sm text-slate-500 py-8 text-center">No records match this filter.</p>
              )}
            </div>
          </section>

          <p className="text-xs text-orange-300/80">
            Research limitation: Evaluation contains a small held-out test subset (15 records). Results are experimental and do not establish broad geographic performance.
          </p>
        </>
      )}
    </div>
  )
}
