
import { useEffect, useState } from 'react'
import {
  Sprout,
  Satellite,
  CloudSun,
  Database,
  Activity,
  Layers,
  ArrowRight,
  CalendarDays,
  BarChart3,
  Map
} from 'lucide-react'
import { Link } from 'react-router-dom'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

function StatCard({ icon, label, value, unit, color }) {
  return (
    <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 hover:border-white/10 transition">
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs text-slate-400">{label}</span>
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </span>
      </div>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-[11px] text-slate-600 mt-2">{unit}</p>
    </div>
  )
}

function FeatureCard({ icon, title, description, features, color }) {
  return (
    <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 hover:border-lime-400/20 transition">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${color}`}>
        {icon}
      </div>
      <h4 className="font-semibold text-base">{title}</h4>
      <p className="text-xs text-slate-500 leading-relaxed mt-2">
        {description}
      </p>
      <div className="flex flex-wrap gap-2 mt-5">
        {features.map(feature => (
          <span
            key={feature}
            className="text-[10px] rounded-lg px-2.5 py-1.5 bg-white/[0.04] text-slate-400 border border-white/5"
          >
            {feature}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Overview() {
  const [stats, setStats] = useState({
    records: '86',
    features: '45',
    crops: '4',
    years: '2018–2022'
  })

  const [apiStatus, setApiStatus] = useState('Checking backend...')

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await fetch(`${API_BASE}/api/options`)

        if (!response.ok) {
          throw new Error('Backend request failed')
        }

        const result = await response.json()

        setApiStatus('Backend connected')

        setStats({
          records: '86',
          features: '45',
          crops: String(result.crops?.length || 4),
          years: result.years?.length
            ? `${result.years[0]}–${result.years[result.years.length - 1]}`
            : '2018–2022'
        })
      } catch {
        setApiStatus('Backend unavailable')
      }
    }

    checkBackend()
  }, [])

  return (
    <div className="space-y-8 text-white">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#173b28] via-[#17432c] to-[#10271d] border border-green-300/10 p-7 md:p-9">

        <div className="absolute -right-10 -top-28 w-96 h-96 rounded-full border border-lime-200/10" />
        <div className="absolute right-20 -bottom-48 w-96 h-96 rounded-full border border-lime-200/10" />

        <div className="relative z-10 max-w-2xl">

          <div className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[11px] text-lime-300 font-semibold tracking-wide mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
            AI CROP INTELLIGENCE
          </div>

          <h2 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight">
            Understand your fields.
            <br />
            <span className="text-lime-300">
              Forecast your harvest.
            </span>
          </h2>

          <p className="text-sm md:text-base text-green-100/60 mt-4 max-w-xl leading-relaxed">
            Multimodal crop yield analysis using satellite observations,
            climate variables, soil properties and terrain information.
          </p>

          <div className="flex flex-wrap gap-5 mt-7">

            <div className="flex items-center gap-2 text-xs text-green-100/80">
              <Satellite size={15} className="text-lime-300" />
              Satellite imagery
            </div>

            <div className="flex items-center gap-2 text-xs text-green-100/80">
              <CloudSun size={15} className="text-lime-300" />
              Climate data
            </div>

            <div className="flex items-center gap-2 text-xs text-green-100/80">
              <Database size={15} className="text-lime-300" />
              Soil & terrain
            </div>

          </div>

          <div className="flex flex-wrap gap-3 mt-8">

            <Link
              to="/prediction"
              className="inline-flex items-center gap-2 bg-lime-400 hover:bg-lime-300 text-[#102017] font-bold rounded-xl px-5 py-3 text-sm transition"
            >
              Explore prediction
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/performance"
              className="inline-flex items-center gap-2 border border-lime-200/20 hover:bg-white/5 text-lime-100 rounded-xl px-5 py-3 text-sm transition"
            >
              Model performance
            </Link>

          </div>
        </div>

        <div className="hidden lg:flex absolute right-14 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full border border-lime-200/10 items-center justify-center">
          <div className="w-48 h-48 rounded-full border border-lime-200/15 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full bg-lime-300/10 border border-lime-200/20 flex items-center justify-center">
              <Sprout size={66} className="text-lime-300" />
            </div>
          </div>
        </div>

      </section>

      {/* DATASET OVERVIEW */}
      <section>

        <div className="flex flex-wrap justify-between items-end gap-3 mb-5">

          <div>
            <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
              Dataset overview
            </p>

            <h3 className="text-2xl font-bold">
              Research at a glance
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              Multimodal agricultural dataset and model inputs
            </p>
          </div>

          <span
            className={`text-xs rounded-lg px-3 py-2 border ${
              apiStatus === 'Backend connected'
                ? 'text-lime-300 bg-lime-400/10 border-lime-400/10'
                : 'text-orange-300 bg-orange-300/10 border-orange-300/10'
            }`}
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-current mr-2" />
            {apiStatus}
          </span>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <StatCard
            icon={<Database size={18} />}
            label="Dataset records"
            value={stats.records}
            unit="Processed observations"
            color="text-lime-300 bg-lime-300/10"
          />

          <StatCard
            icon={<Layers size={18} />}
            label="Input features"
            value={stats.features}
            unit="Multimodal features"
            color="text-blue-300 bg-blue-300/10"
          />

          <StatCard
            icon={<Sprout size={18} />}
            label="Crop types"
            value={stats.crops}
            unit="Agricultural categories"
            color="text-orange-300 bg-orange-300/10"
          />

          <StatCard
            icon={<CalendarDays size={18} />}
            label="Study period"
            value={stats.years}
            unit="Historical dataset years"
            color="text-purple-300 bg-purple-300/10"
          />

        </div>
      </section>

      {/* DATA MODALITIES */}
      <section>

        <div className="mb-5">
          <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
            Multimodal architecture
          </p>

          <h3 className="text-2xl font-bold">
            Four data modalities
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            Different data sources combined for crop yield analysis
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <FeatureCard
            icon={<Satellite size={21} />}
            title="Satellite observations"
            description="MODIS-derived vegetation and surface observations used as crop condition indicators."
            features={['MODIS', '5 features', 'Remote sensing']}
            color="text-lime-300 bg-lime-300/10"
          />

          <FeatureCard
            icon={<CloudSun size={21} />}
            title="Climate variables"
            description="Daymet climate information representing environmental conditions over the study period."
            features={['Daymet', '5 features', 'Climate data']}
            color="text-blue-300 bg-blue-300/10"
          />

          <FeatureCard
            icon={<Database size={21} />}
            title="Soil properties"
            description="Soil-related attributes provide information about the underlying agricultural environment."
            features={['Soil data', '7 features', 'Soil properties']}
            color="text-orange-300 bg-orange-300/10"
          />

          <FeatureCard
            icon={<Map size={21} />}
            title="Terrain information"
            description="Digital elevation model attributes represent topographic characteristics of the study locations."
            features={['DEM', '4 features', 'Elevation']}
            color="text-purple-300 bg-purple-300/10"
          />

        </div>
      </section>

      {/* PROJECT WORKFLOW */}
      <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-7">

        <div className="mb-6">
          <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
            Project workflow
          </p>

          <h3 className="text-xl font-bold">
            From data to yield estimation
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {[
            {
              number: '01',
              title: 'Data collection',
              desc: 'Satellite, climate, soil and terrain inputs'
            },
            {
              number: '02',
              title: 'Feature processing',
              desc: 'Prepare and combine multimodal features'
            },
            {
              number: '03',
              title: 'Model training',
              desc: 'Random Forest regression model'
            },
            {
              number: '04',
              title: 'Yield estimation',
              desc: 'Generate crop yield predictions'
            }
          ].map(step => (

            <div
              key={step.number}
              className="rounded-xl bg-white/[0.03] border border-white/5 p-4"
            >
              <span className="text-xs font-bold text-lime-400">
                {step.number}
              </span>

              <h4 className="font-semibold mt-3">
                {step.title}
              </h4>

              <p className="text-xs text-slate-500 leading-relaxed mt-2">
                {step.desc}
              </p>
            </div>

          ))}

        </div>
      </section>

      {/* MODEL SUMMARY */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">

          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-lime-300/10 text-lime-300 flex items-center justify-center">
              <Activity size={20} />
            </div>

            <div>
              <h4 className="font-semibold">
                Model architecture
              </h4>
              <p className="text-xs text-slate-500">
                Machine learning regression
              </p>
            </div>
          </div>

          <p className="text-2xl font-bold">
            Random Forest
          </p>

          <p className="text-xs text-slate-500 mt-2">
            scikit-learn · Yield regression
          </p>

          <Link
            to="/explainability"
            className="inline-flex items-center gap-2 text-xs text-lime-300 mt-5 hover:text-lime-200"
          >
            Explore model workflow
            <ArrowRight size={14} />
          </Link>

        </div>

        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">

          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-300/10 text-blue-300 flex items-center justify-center">
              <BarChart3 size={20} />
            </div>

            <div>
              <h4 className="font-semibold">
                Evaluation results
              </h4>
              <p className="text-xs text-slate-500">
                Held-out county test subset
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">

            <div>
              <p className="text-xs text-slate-500">MAE</p>
              <p className="text-xl font-bold text-orange-300 mt-1">1.81</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">RMSE</p>
              <p className="text-xl font-bold text-blue-300 mt-1">2.43</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">R²</p>
              <p className="text-xl font-bold text-lime-300 mt-1">0.36</p>
            </div>

          </div>

          <Link
            to="/performance"
            className="inline-flex items-center gap-2 text-xs text-lime-300 mt-5 hover:text-lime-200"
          >
            View performance charts
            <ArrowRight size={14} />
          </Link>

        </div>
      </section>

      <p className="text-xs text-orange-300/80">
        Research limitation: The model is experimental and evaluation is based
        on a small held-out county test subset. It does not establish broad
        geographic performance.
      </p>

    </div>
  )
}
