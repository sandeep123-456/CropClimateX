import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Leaf,
  Droplets,
  ThermometerSun,
  Satellite,
  Info,
  RefreshCw,
  TrendingDown,
  Activity,
  MapPinned
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const levelStyles = {
  Low: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  Moderate: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  High: 'border-rose-400/25 bg-rose-400/10 text-rose-300'
}

const number = (value, digits = 3) =>
  value === null || value === undefined || Number.isNaN(Number(value))
    ? '—'
    : Number(value).toFixed(digits)

function buildSatelliteUrl(image) {
  const params = new URLSearchParams({
    SERVICE: 'WMS',
    VERSION: '1.1.1',
    REQUEST: 'GetMap',
    LAYERS: image.layer,
    STYLES: '',
    SRS: 'EPSG:4326',
    BBOX: image.bbox.join(','),
    WIDTH: '1100',
    HEIGHT: '520',
    FORMAT: 'image/jpeg',
    TIME: image.date
  })
  return `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?${params.toString()}`
}

function MetricCard({ title, icon, value, unit, subtitle, tone = 'lime' }) {
  const tones = {
    lime: 'bg-lime-400/10 text-lime-300',
    blue: 'bg-sky-400/10 text-sky-300',
    amber: 'bg-amber-400/10 text-amber-300',
    rose: 'bg-rose-400/10 text-rose-300'
  }
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#102219] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-400">{title}</p>
        <span className={`rounded-xl p-2 ${tones[tone]}`}>{icon}</span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-white">
        {value}<span className="ml-1 text-sm font-medium text-slate-500">{unit}</span>
      </p>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

function SignalCard({ title, icon, signal, value, unit, comparison, detail, tone }) {
  const flagged = signal.flagged
  return (
    <article className="rounded-2xl border border-white/[0.07] bg-[#102219] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`rounded-xl p-2.5 ${tone}`}>{icon}</span>
          <h4 className="text-sm font-semibold text-white">{title}</h4>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${flagged ? 'bg-amber-400/10 text-amber-300' : 'bg-emerald-400/10 text-emerald-300'}`}>
          {flagged ? 'Signal flagged' : 'No flag'}
        </span>
      </div>
      <p className="mt-5 text-2xl font-semibold text-white">{value}<span className="ml-1 text-xs font-medium text-slate-500">{unit}</span></p>
      <p className="mt-1 text-xs text-slate-500">{comparison}</p>
      <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs leading-5 text-slate-400">{detail}</p>
    </article>
  )
}

function EmptyState({ message }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#102219] p-8 text-center">
      <Activity className="mx-auto text-slate-600" size={26} />
      <p className="mt-3 text-sm text-slate-400">{message}</p>
    </div>
  )
}

export default function CropStress() {
  const [options, setOptions] = useState({ counties: [], years: [], crops: [], valid_records: [] })
  const [county, setCounty] = useState('')
  const [year, setYear] = useState('')
  const [crop, setCrop] = useState('')
  const [result, setResult] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [optionsLoading, setOptionsLoading] = useState(true)
  const [satelliteFailed, setSatelliteFailed] = useState(false)

  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/api/options`)
      .then(response => {
        if (!response.ok) throw new Error('Could not load dataset options. Check whether the API is running.')
        return response.json()
      })
      .then(data => {
        if (!active) return
        setOptions(data)
        const first = data.valid_records?.[0]
        if (first) {
          setCrop(first.crop)
          setYear(String(first.year))
          setCounty(first.geoid)
        }
      })
      .catch(error => active && setMessage(error.message))
      .finally(() => active && setOptionsLoading(false))
    return () => { active = false }
  }, [])

  const availableYears = useMemo(() => {
    const rows = options.valid_records.filter(row => row.crop === crop && row.geoid === county)
    return [...new Set(rows.map(row => String(row.year)))].sort()
  }, [options.valid_records, crop, county])

  const availableCounties = useMemo(() => {
    const rows = options.valid_records.filter(row => row.crop === crop && String(row.year) === year)
    return [...new Set(rows.map(row => row.geoid))].sort()
  }, [options.valid_records, crop, year])

  const changeCrop = value => {
    const first = options.valid_records.find(row => row.crop === value)
    setCrop(value)
    setCounty(first?.geoid || '')
    setYear(first ? String(first.year) : '')
    setResult(null)
  }

  const changeYear = value => {
    const match = options.valid_records.find(row => row.crop === crop && String(row.year) === value && row.geoid === county)
      || options.valid_records.find(row => row.crop === crop && String(row.year) === value)
    setYear(value)
    if (match) setCounty(match.geoid)
    setResult(null)
  }

  const changeCounty = value => {
    const match = options.valid_records.find(row => row.crop === crop && row.geoid === value && String(row.year) === year)
    setCounty(value)
    if (!match) {
      const fallback = options.valid_records.find(row => row.crop === crop && row.geoid === value)
      if (fallback) setYear(String(fallback.year))
    }
    setResult(null)
  }

  const analyze = async () => {
    setLoading(true)
    setResult(null)
    setMessage('')
    setSatelliteFailed(false)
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

  const satelliteUrl = result?.satellite_context ? buildSatelliteUrl(result.satellite_context) : ''
  const ndvi = result?.indicators?.vegetation_signal
  const rainfall = result?.indicators?.rainfall_signal
  const heat = result?.indicators?.heat_signal

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl border border-lime-300/10 bg-[radial-gradient(circle_at_80%_20%,rgba(132,204,22,0.18),transparent_35%),linear-gradient(120deg,#153b29,#10271d_65%,#0d1b15)] p-7 md:p-9">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border border-lime-200/10" />
        <div className="absolute -right-2 -top-8 h-48 w-48 rounded-full border border-lime-200/10" />
        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-lime-300">
            <Leaf size={13} /> REMOTE SENSING · CLIMATE SIGNALS
          </div>
          <h2 className="text-3xl font-bold leading-tight text-white md:text-4xl">
            Crop stress intelligence
            <span className="block text-lime-300">from environmental signals.</span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-green-100/60">
            Explore vegetation and climate-feature deviations for the available county, crop and year records in the research dataset.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-[11px] text-green-100/65">
            <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5">MODIS-derived vegetation signal</span>
            <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5">Daymet climate features</span>
            <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5">Historical comparison</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.07] bg-[#0e2017] p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime-400">Analysis controls</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Choose a dataset record</h3>
            <p className="mt-1 text-xs text-slate-500">Only combinations present in the dataset are selectable.</p>
          </div>
          {options.record_count && <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-slate-400">{options.record_count} available records</span>}
        </div>
        {optionsLoading ? (
          <p className="py-8 text-sm text-slate-500">Loading available records…</p>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="text-xs font-medium text-slate-400">Crop type
                <select value={crop} onChange={event => changeCrop(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#102219] p-3.5 text-sm text-white outline-none focus:border-lime-400/50">
                  {[...new Set(options.valid_records.map(row => row.crop))].sort().map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="text-xs font-medium text-slate-400">Year
                <select value={year} onChange={event => changeYear(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#102219] p-3.5 text-sm text-white outline-none focus:border-lime-400/50">
                  {availableYears.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="text-xs font-medium text-slate-400">County GEOID
                <select value={county} onChange={event => changeCounty(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#102219] p-3.5 text-sm text-white outline-none focus:border-lime-400/50">
                  {availableCounties.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              Showing {availableCounties.length} {availableCounties.length === 1 ? 'county' : 'counties'} with records for {crop} in {year}. Counties without a matching dataset record are not listed.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button onClick={analyze} disabled={loading || !county || !year || !crop} className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-[#102017] transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <Activity size={16} />}
                {loading ? 'Analyzing record…' : 'Run stress screening'}
              </button>
              <span className="text-[11px] text-slate-600">Reference: other available years for the same county and crop</span>
            </div>
          </>
        )}
        {message && <p className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/5 p-4 text-sm text-rose-300">{message}</p>}
      </section>

      {!result && !loading && !message && (
        <EmptyState message="Select a record and run the screening to view its satellite context, indicators and historical trend." />
      )}

      {result && (
        <>
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0e2017] p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime-400">Screening result</p>
                  <h3 className="mt-2 text-xl font-semibold capitalize text-white">{result.crop} · {result.year}</h3>
                  <p className="mt-1 text-xs text-slate-500">County GEOID {result.geoid}</p>
                </div>
                <span className={`rounded-full border px-3.5 py-2 text-xs font-bold ${levelStyles[result.stress_level] || ''}`}>{result.stress_level} signal level</span>
              </div>
              <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(#a3e635 ${result.risk_score * 3.6}deg,rgba(255,255,255,0.07) 0deg)` }}>
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#0e2017]">
                    <span className="text-3xl font-bold text-white">{result.risk_score}</span>
                    <span className="text-[10px] text-slate-500">screening score</span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">{result.flagged_indicators} of 3 indicators flagged</p>
                  <p className="mt-2 text-xs leading-5 text-slate-400">The score is a simple count of threshold flags converted to a 0–100 scale. It is not a probability or a trained model confidence.</p>
                  <div className="mt-4 flex gap-1.5">
                    {[0, 1, 2].map(index => <span key={index} className={`h-2 flex-1 rounded-full ${index < result.flagged_indicators ? 'bg-amber-400' : 'bg-white/10'}`} />)}
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#0e2017] p-5 md:p-6">
              <div className="flex items-center gap-2 text-slate-300"><MapPinned size={16} className="text-lime-300"/><h3 className="text-sm font-semibold">Selected region</h3></div>
              <p className="mt-5 text-2xl font-semibold text-white">{result.satellite_context?.region || 'Research area'}</p>
              <p className="mt-1 text-xs text-slate-500">County GEOID {result.geoid} · {result.year}</p>
              <div className="mt-5 space-y-3 border-t border-white/[0.06] pt-4">
                <div className="flex justify-between text-xs"><span className="text-slate-500">Vegetation signal</span><span className="text-white">{number(ndvi?.value, 4)} NDVI</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-500">Precipitation feature</span><span className="text-white">{number(rainfall?.value, 3)}</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-500">Temperature feature</span><span className="text-white">{number(heat?.value, 3)}</span></div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime-400">Satellite imagery</p><h3 className="mt-2 text-lg font-semibold text-white">NASA MODIS true-colour context</h3></div>
              <span className="text-[10px] text-slate-500">Image date: {result.satellite_context?.date}</span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#102219]">
              {!satelliteFailed ? (
                <img src={satelliteUrl} alt={`NASA MODIS regional satellite context for ${result.satellite_context.region} on ${result.satellite_context.date}`} onError={() => setSatelliteFailed(true)} className="h-64 w-full bg-[#13251b] object-cover md:h-[360px]" />
              ) : (
                <div className="flex h-64 flex-col items-center justify-center gap-3 bg-[#13251b] text-center md:h-[360px]">
                  <Satellite size={30} className="text-slate-500"/>
                  <p className="text-sm text-slate-300">NASA imagery could not be loaded</p>
                  <p className="text-xs text-slate-500">Check the connection or try again later.</p>
                </div>
              )}
              <div className="flex flex-col gap-2 border-t border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-3xl text-[11px] leading-5 text-slate-400">{result.satellite_context?.scope_note}</p>
                <a href="https://worldview.earthdata.nasa.gov/" target="_blank" rel="noreferrer" className="shrink-0 text-xs font-semibold text-lime-300 hover:text-lime-200">NASA Worldview ↗</a>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime-400">Environmental indicators</p><h3 className="mt-2 text-lg font-semibold text-white">Signals behind the screening result</h3></div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <SignalCard title="Vegetation · derived NDVI" icon={<Satellite size={17}/>} signal={result.indicators.vegetation_signal} value={number(ndvi?.value, 4)} unit="NDVI" comparison={`Other-year median: ${number(ndvi?.baseline, 4)} · Change: ${number(ndvi?.change_percent, 1)}%`} detail={ndvi?.description} tone="bg-lime-400/10 text-lime-300"/>
              <SignalCard title="Precipitation feature" icon={<Droplets size={17}/>} signal={result.indicators.rainfall_signal} value={number(rainfall?.value, 3)} unit="" comparison={`Other-year median: ${number(rainfall?.baseline, 3)} · Deficit: ${number(rainfall?.deficit_percent, 1)}%`} detail={rainfall?.description} tone="bg-sky-400/10 text-sky-300"/>
              <SignalCard title="Maximum-temperature feature" icon={<ThermometerSun size={17}/>} signal={result.indicators.heat_signal} value={number(heat?.value, 3)} unit="" comparison={`Other-year median: ${number(heat?.baseline, 3)} · Anomaly: ${number(heat?.anomaly, 2)}`} detail={heat?.description} tone="bg-rose-400/10 text-rose-300"/>
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#0e2017] p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime-400">Historical comparison</p><h3 className="mt-2 text-lg font-semibold text-white">Vegetation signal by year</h3><p className="mt-1 text-xs text-slate-500">Derived from available annual MODIS band-mean features for this county and crop.</p></div>
              <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-slate-400">{result.trend?.length || 0} records</span>
            </div>
            {result.trend?.length > 1 ? (
              <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.trend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.07)" strokeDasharray="3 5"/>
                    <XAxis dataKey="year" tick={{ fill: '#84958a', fontSize: 11 }} axisLine={false} tickLine={false}/>
                    <YAxis domain={['auto', 'auto']} tick={{ fill: '#84958a', fontSize: 11 }} axisLine={false} tickLine={false}/>
                    <Tooltip contentStyle={{ background: '#102219', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, color: '#fff' }} labelStyle={{ color: '#bef264' }} />
                    <Line type="monotone" dataKey="ndvi" name="Derived NDVI" stroke="#a3e635" strokeWidth={2.5} dot={{ r: 4, fill: '#a3e635', strokeWidth: 0 }} activeDot={{ r: 6 }}/>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="mt-6 text-sm text-slate-500">Not enough annual records to draw a trend.</p>}
            <div className="mt-3 flex flex-wrap gap-4 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-lime-400"/>Derived NDVI</span>
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-400"/>Selected year: {result.year}</span>
            </div>
          </section>

          <div className="flex gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5 text-xs leading-6 text-amber-100/80">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-300"/>
            <p>{result.limitation}</p>
          </div>
        </>
      )}
      <p className="text-[10px] leading-5 text-slate-600">Research prototype · Satellite image is regional context only. It is not county-clipped imagery and is not used as the pixel input for this screening.</p>
    </div>
  )
}
