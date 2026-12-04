
import { useEffect, useState } from 'react'
import { Sprout, CheckCircle, AlertTriangle, Target, TrendingUp, MapPin, CalendarDays, Database } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

function ResultCard({ icon, label, value, color }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-5">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4 ${color}`}>
        {icon}
      </div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-2">{value}</p>
    </div>
  )
}

export default function YieldPrediction() {
  const [options, setOptions] = useState({ counties: [], years: [], crops: [] })
  const [predictionYear, setPredictionYear] = useState('')
  const [predictionCounty, setPredictionCounty] = useState('')
  const [predictionCrop, setPredictionCrop] = useState('')
  const [predictionResult, setPredictionResult] = useState(null)
  const [predictionMessage, setPredictionMessage] = useState('')
  const [predictionLoading, setPredictionLoading] = useState(false)
  const [optionsLoading, setOptionsLoading] = useState(true)

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/options`)
        if (!response.ok) throw new Error('Options unavailable')

        const result = await response.json()
        setOptions(result)

        if (result.years?.length) setPredictionYear(String(result.years[result.years.length - 1]))
        if (result.counties?.length) setPredictionCounty(result.counties[0])
        if (result.crops?.length) setPredictionCrop(result.crops[0])
      } catch {
        setPredictionMessage('Could not load prediction options. Check whether FastAPI is running.')
      } finally {
        setOptionsLoading(false)
      }
    }

    fetchOptions()
  }, [])

  const handlePrediction = async () => {
    setPredictionResult(null)
    setPredictionMessage('')
    setPredictionLoading(true)

    try {
      const response = await fetch(`${API_BASE}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          geoid: predictionCounty,
          year: Number(predictionYear),
          crop: predictionCrop
        })
      })

      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'Prediction failed')

      setPredictionResult(result)
    } catch (err) {
      setPredictionMessage(err.message || 'Prediction request failed.')
    } finally {
      setPredictionLoading(false)
    }
  }

  const difference = predictionResult
    ? Number(predictionResult.predicted_yield) - Number(predictionResult.actual_yield)
    : 0

  return (
    <div className="space-y-7">

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#173b28] via-[#17432c] to-[#10271d] border border-green-300/10 p-7 md:p-9">
        <div className="absolute -right-10 -top-28 w-96 h-96 rounded-full border border-lime-200/10"/>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[11px] text-lime-300 font-semibold tracking-wide mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse"/>
            RANDOM FOREST REGRESSION
          </div>
          <h2 className="text-3xl md:text-4xl font-bold leading-tight">
            Explore crop yield.<br/>
            <span className="text-lime-300">Generate predictions.</span>
          </h2>
          <p className="text-sm md:text-base text-green-100/60 mt-4 max-w-xl leading-relaxed">
            Select a crop, year and county to generate a yield estimate using the trained model and stored multimodal dataset features.
          </p>
          <div className="flex flex-wrap gap-5 mt-7">
            <span className="flex items-center gap-2 text-xs text-green-100/80"><Database size={15} className="text-lime-300"/> Multimodal features</span>
            <span className="flex items-center gap-2 text-xs text-green-100/80"><Target size={15} className="text-lime-300"/> Yield regression</span>
          </div>
        </div>
        <div className="hidden lg:flex absolute right-14 top-1/2 -translate-y-1/2 w-52 h-52 rounded-full border border-lime-200/10 items-center justify-center">
          <div className="w-36 h-36 rounded-full border border-lime-200/15 flex items-center justify-center">
            <Sprout size={70} className="text-lime-300"/>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-[#0e2017] border border-lime-400/10 p-5 md:p-7">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-lime-400 font-bold mb-2">Model prediction</p>
          <h3 className="text-xl font-bold">Configure prediction</h3>
          <p className="text-sm text-slate-500 mt-1">
            Choose an available combination from the dataset.
          </p>
        </div>

        {optionsLoading ? (
          <p className="text-sm text-slate-500 py-5">Loading dataset options...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-slate-400 block mb-2">Select Crop</label>
                <select
                  value={predictionCrop}
                  onChange={e => { setPredictionCrop(e.target.value); setPredictionResult(null); setPredictionMessage('') }}
                  className="w-full rounded-xl bg-[#102219] border border-white/10 p-3 text-sm text-white outline-none"
                >
                  {options.crops.map(crop => <option key={crop} value={crop}>{crop.replaceAll('_', ' ')}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-2">Select Year</label>
                <select
                  value={predictionYear}
                  onChange={e => { setPredictionYear(e.target.value); setPredictionResult(null); setPredictionMessage('') }}
                  className="w-full rounded-xl bg-[#102219] border border-white/10 p-3 text-sm text-white outline-none"
                >
                  {options.years.map(year => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-2">Select County</label>
                <select
                  value={predictionCounty}
                  onChange={e => { setPredictionCounty(e.target.value); setPredictionResult(null); setPredictionMessage('') }}
                  className="w-full rounded-xl bg-[#102219] border border-white/10 p-3 text-sm text-white outline-none"
                >
                  {options.counties.map(county => <option key={county} value={county}>{county}</option>)}
                </select>
              </div>
            </div>

            <button
              onClick={handlePrediction}
              disabled={predictionLoading || !options.counties.length}
              className="mt-5 flex items-center gap-2 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-[#102017] font-bold rounded-xl px-6 py-3 text-sm transition"
            >
              <Sprout size={17}/>
              {predictionLoading ? 'Generating...' : 'Get Prediction'}
            </button>
          </>
        )}

        {predictionMessage && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-orange-300/20 bg-orange-300/[0.06] p-4 text-sm text-orange-300">
            <AlertTriangle size={17}/>
            {predictionMessage}
          </div>
        )}
      </section>

      {predictionResult && (
        <>
          <section className="rounded-2xl bg-[#10291c] border border-lime-400/20 p-5 md:p-7">
            <div className="flex items-center gap-2 text-lime-300 mb-6">
              <CheckCircle size={19}/>
              <span className="font-semibold text-sm">Model prediction generated successfully</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              <div>
                <p className="text-xs text-slate-500">Crop</p>
                <p className="text-lg font-bold mt-1 capitalize">{predictionResult.crop.replaceAll('_', ' ')}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Year</p>
                <p className="text-lg font-bold mt-1">{predictionResult.year}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">County GEOID</p>
                <p className="text-lg font-bold mt-1">{predictionResult.geoid}</p>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4">
              <p className="text-xs uppercase tracking-widest text-lime-400 font-bold mb-2">Prediction results</p>
              <h3 className="text-xl font-bold">Yield comparison</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ResultCard icon={<TrendingUp size={18}/>} label="Actual yield" value={predictionResult.actual_yield != null ? Number(predictionResult.actual_yield).toFixed(2) : 'N/A'} color="text-blue-300 bg-blue-300/10"/>
              <ResultCard icon={<Target size={18}/>} label="Predicted yield" value={Number(predictionResult.predicted_yield).toFixed(2)} color="text-lime-300 bg-lime-300/10"/>
            </div>
          </section>

          <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">
            <h4 className="font-semibold mb-5">Prediction analysis</h4>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Actual yield</span>
                <span className="text-blue-300 font-semibold">{Number(predictionResult.actual_yield).toFixed(2)}</span>
              </div>
              <div className="h-3 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full bg-blue-400" style={{ width: `${Math.min(100, Math.max(0, Number(predictionResult.actual_yield) / Math.max(Number(predictionResult.actual_yield), Number(predictionResult.predicted_yield), 0.01) * 100))}%` }}/>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Predicted yield</span>
                <span className="text-lime-300 font-semibold">{Number(predictionResult.predicted_yield).toFixed(2)}</span>
              </div>
              <div className="h-3 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full bg-lime-400" style={{ width: `${Math.min(100, Math.max(0, Number(predictionResult.predicted_yield) / Math.max(Number(predictionResult.actual_yield), Number(predictionResult.predicted_yield), 0.01) * 100))}%` }}/>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <div className="rounded-xl bg-white/[0.03] p-4">
                <p className="text-xs text-slate-500">Prediction difference</p>
                <p className={`text-xl font-bold mt-2 ${difference > 0 ? 'text-lime-300' : 'text-orange-300'}`}>
                  {difference > 0 ? '+' : ''}{difference.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] p-4">
                <p className="text-xs text-slate-500">Model architecture</p>
                <p className="text-xl font-bold mt-2">{predictionResult.model || 'Random Forest'}</p>
              </div>
            </div>
          </section>

          <p className="text-xs text-orange-300/80">
            Note: Actual yield is the recorded target value for this dataset row. Predicted yield is generated using the trained Random Forest model on that row's stored features. This is not an independent future forecast.
          </p>
        </>
      )}
    </div>
  )
}
