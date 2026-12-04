import { useEffect, useState } from 'react'
import { AlertTriangle, Leaf, Droplets, ThermometerSun, Satellite, Info } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const levelStyles = {
  Low: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  Moderate: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  High: 'border-rose-400/20 bg-rose-400/10 text-rose-300'
}

function SignalCard({ title, icon, signal, value, baseline, detail }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-xl bg-lime-400/10 p-2.5 text-lime-300">{icon}</div>
        <p className="font-semibold text-white">{title}</p>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">Reference median: {baseline}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs leading-5 text-slate-400">{detail}</p>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${signal.flagged ? 'bg-amber-400/10 text-amber-300' : 'bg-emerald-400/10 text-emerald-300'}`}>
          {signal.flagged ? 'Flagged' : 'Not flagged'}
        </span>
      </div>
    </div>
  )
}

export default function CropStress() {
  const [options, setOptions] = useState({ counties: [], years: [], crops: [] })
  const [county, setCounty] = useState('')
  const [year, setYear] = useState('')
  const [crop, setCrop] = useState('')
  const [result, setResult] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [optionsLoading, setOptionsLoading] = useState(true)

  useEffect(() => {
    fetch(`${API_BASE}/api/options`)
      .then(response => {
        if (!response.ok) throw new Error('Could not load dataset options.')
        return response.json()
      })
      .then(data => {
        setOptions(data)
        if (data.counties?.length) setCounty(data.counties[0])
        if (data.years?.length) setYear(String(data.years[data.years.length - 1]))
        if (data.crops?.length) setCrop(data.crops[0])
      })
      .catch(error => setMessage(error.message))
      .finally(() => setOptionsLoading(false))
  }, [])

  const analyze = async () => {
    setLoading(true)
    setResult(null)
    setMessage('')
    try {
      const response = await fetch(`${API_BASE}/api/stress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geoid: county, year: Number(year), crop })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Stress analysis failed.')
      setResult(data)
    } catch (error) {
      setMessage(error.message || 'Stress analysis request failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl border border-lime-300/10 bg-gradient-to-r from-[#173b28] via-[#17432c] to-[#10271d] p-7 md:p-9">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-lime-300">
            <Leaf size={14} /> CLIMATE + VEGETATION SCREENING
          </div>
          <h2 className="text-3xl font-bold leading-tight md:text-4xl">Screen crop stress signals.<br/><span className="text-lime-300">Understand environmental risk.</span></h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-green-100/60">
            Review vegetation and climate deviations for a selected county, crop and year using the processed multimodal dataset.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-lime-400/10 bg-[#0e2017] p-5 md:p-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-lime-400">Stress screening</p>
        <h3 className="text-xl font-bold text-white">Select a dataset record</h3>
        <p className="mt-1 text-sm text-slate-500">The selected year is compared with other available years for the same county and crop.</p>
        {optionsLoading ? <p className="py-5 text-sm text-slate-500">Loading dataset options...</p> : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="text-xs text-slate-400">Crop
                <select value={crop} onChange={e => {setCrop(e.target.value);setResult(null)}} className="mt-2 w-full rounded-xl border border-white/10 bg-[#102219] p-3 text-sm text-white">
                  {options.crops.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="text-xs text-slate-400">Year
                <select value={year} onChange={e => {setYear(e.target.value);setResult(null)}} className="mt-2 w-full rounded-xl border border-white/10 bg-[#102219] p-3 text-sm text-white">
                  {options.years.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="text-xs text-slate-400">County GEOID
                <select value={county} onChange={e => {setCounty(e.target.value);setResult(null)}} className="mt-2 w-full rounded-xl border border-white/10 bg-[#102219] p-3 text-sm text-white">
                  {options.counties.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <button onClick={analyze} disabled={loading || !county || !year || !crop} className="mt-5 rounded-xl bg-lime-400 px-6 py-3 text-sm font-bold text-[#102017] transition hover:bg-lime-300 disabled:opacity-50">
              {loading ? 'Analyzing...' : 'Analyze Stress Signals'}
            </button>
          </>
        )}
        {message && <p className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-300">{message}</p>}
      </section>

      {result && (
        <>
          <section className="rounded-2xl border border-white/5 bg-[#0e2017] p-5 md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-lime-400">Indicative stress-risk screen</p>
                <h3 className="mt-2 text-xl font-bold capitalize text-white">{result.crop} · {result.year} · County {result.geoid}</h3>
              </div>
              <span className={`rounded-full border px-4 py-2 text-sm font-bold ${levelStyles[result.stress_level] || ''}`}>{result.stress_level} Risk</span>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-white/[0.03] p-4"><p className="text-xs text-slate-500">Heuristic risk score</p><p className="mt-2 text-3xl font-bold text-white">{result.risk_score}<span className="text-base text-slate-500">/100</span></p></div>
              <div className="rounded-xl bg-white/[0.03] p-4"><p className="text-xs text-slate-500">Flagged signals</p><p className="mt-2 text-3xl font-bold text-white">{result.flagged_indicators}<span className="text-base text-slate-500">/3</span></p></div>
              <div className="rounded-xl bg-white/[0.03] p-4"><p className="text-xs text-slate-500">Reference period</p><p className="mt-2 text-lg font-bold text-white">Other available years</p></div>
            </div>
          </section>

          <section>
            <div className="mb-4"><p className="mb-2 text-xs font-bold uppercase tracking-widest text-lime-400">Environmental indicators</p><h3 className="text-xl font-bold text-white">What contributed to the screen?</h3></div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <SignalCard title="Vegetation (derived NDVI)" icon={<Satellite size={18}/>} signal={result.indicators.vegetation_signal} value={result.indicators.vegetation_signal.value} baseline={result.indicators.vegetation_signal.baseline} detail={result.indicators.vegetation_signal.description}/>
              <SignalCard title="Precipitation feature" icon={<Droplets size={18}/>} signal={result.indicators.rainfall_signal} value={result.indicators.rainfall_signal.value} baseline={result.indicators.rainfall_signal.baseline} detail={result.indicators.rainfall_signal.description}/>
              <SignalCard title="Maximum-temperature feature" icon={<ThermometerSun size={18}/>} signal={result.indicators.heat_signal} value={result.indicators.heat_signal.value} baseline={result.indicators.heat_signal.baseline} detail={result.indicators.heat_signal.description}/>
            </div>
          </section>
          <div className="flex gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5 text-sm leading-6 text-amber-100/80">
            <Info size={19} className="mt-0.5 shrink-0 text-amber-300"/>
            <p>{result.limitation}</p>
          </div>
        </>
      )}
      <p className="text-xs text-slate-600">Research prototype only. This rule-based screen is not a validated crop diagnosis or an operational farm advisory.</p>
    </div>
  )
}
