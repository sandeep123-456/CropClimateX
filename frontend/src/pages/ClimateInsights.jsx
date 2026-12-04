
import { useState } from 'react'

import {
  CloudSun,
  Thermometer,
  CloudRain,
  Wind,
  Droplets,
  Activity,
  ArrowUpRight,
  Info,
  CalendarDays,
  Sprout,
  ChevronDown,
    Eye
} from 'lucide-react'

const climateFeatures = [
  {
    name: 'Temperature',
    short: 'TEMP',
    icon: Thermometer,
    color: 'text-orange-300',
    bg: 'bg-orange-300/10',
    description: 'Temperature variables describe the thermal conditions experienced by crops during their growing period.',
    role: 'Temperature affects crop development, growing cycles and heat stress. It provides environmental context for estimating agricultural yield.'
  },
  {
    name: 'Precipitation',
    short: 'PRCP',
    icon: CloudRain,
    color: 'text-blue-300',
    bg: 'bg-blue-300/10',
    description: 'Precipitation represents rainfall and other forms of water input received by the study locations.',
    role: 'Water availability is important for crop growth. Precipitation information can help describe wet and dry conditions affecting agricultural production.'
  },
  {
    name: 'Vapor Pressure',
    short: 'VP',
    icon: Droplets,
    color: 'text-cyan-300',
    bg: 'bg-cyan-300/10',
    description: 'Vapor pressure variables describe the moisture content of the atmosphere.',
    role: 'Atmospheric moisture conditions influence evaporation and plant water demand, providing additional context for crop conditions.'
  },
  {
    name: 'Solar Radiation',
    short: 'SRAD',
    icon: Activity,
    color: 'text-yellow-300',
    bg: 'bg-yellow-300/10',
    description: 'Solar radiation represents incoming energy from the sun at the land surface.',
    role: 'Solar energy supports photosynthesis and influences crop development. It helps describe the energy conditions of agricultural areas.'
  },
  {
    name: 'Day Length',
    short: 'DAYL',
    icon: Wind,
    color: 'text-purple-300',
    bg: 'bg-purple-300/10',
    description: 'Day length represents the duration of daylight available during a given period.',
    role: 'Day length influences plant development and seasonal growth patterns. It helps characterize the environmental conditions during the crop cycle.'
  }
]

const climateWorkflow = [
  {
    title: 'Climate observations',
    description: 'Daymet climate information for study locations.'
  },
  {
    title: 'Feature preparation',
    description: 'Climate variables are prepared as model inputs.'
  },
  {
    title: 'Multimodal integration',
    description: 'Climate features are combined with other data sources.'
  },
  {
    title: 'Yield estimation',
    description: 'The trained model uses the combined feature set.'
  }
]

export default function ClimateInsights() {
  const [selected, setSelected] = useState('Temperature')

  const activeFeature =
    climateFeatures.find(item => item.name === selected) ||
    climateFeatures[0]

  const ActiveIcon = activeFeature.icon

  return (
    <div className="space-y-8 text-white">

      {/* HEADER */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-lime-400 text-xs font-bold uppercase tracking-[.2em] mb-2">
            <CloudSun size={16} />
            Climate intelligence
          </div>

          <h2 className="text-3xl font-bold">
            Climate Insights
          </h2>

          <p className="text-sm text-slate-500 mt-2 max-w-2xl">
            Understand how climate variables provide environmental context
            for multimodal crop yield analysis.
          </p>
        </div>

        <div className="rounded-xl border border-blue-300/10 bg-blue-300/5 px-4 py-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            Climate source
          </p>
          <p className="text-sm font-semibold text-blue-300 mt-1">
            Daymet
          </p>
        </div>
      </section>

      {/* HERO */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-300/10 bg-gradient-to-r from-[#142d3d] via-[#163344] to-[#10271d] p-6 md:p-8">
        <div className="absolute -right-12 -top-20 w-72 h-72 rounded-full border border-blue-200/10" />
        <div className="absolute right-20 -bottom-36 w-64 h-64 rounded-full border border-blue-200/10" />

        <div className="relative max-w-2xl">
          <div className="w-12 h-12 rounded-xl bg-blue-300/10 text-blue-300 flex items-center justify-center mb-5">
            <CloudSun size={25} />
          </div>

          <h3 className="text-2xl md:text-3xl font-bold">
            Climate shapes every growing season.
          </h3>

          <p className="text-sm text-blue-100/60 leading-relaxed mt-3">
            Temperature, rainfall, atmospheric moisture and solar radiation
            influence crop development. CropClimateX uses climate-related
            features as one part of its multimodal input dataset.
          </p>

          <div className="flex flex-wrap gap-2 mt-5">
            {['Daymet', 'Temperature', 'Precipitation', 'Solar radiation'].map(item => (
              <span
                key={item}
                className="rounded-lg border border-blue-200/10 bg-blue-200/5 px-3 py-1.5 text-[11px] text-blue-200"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CLIMATE FEATURE CARDS */}
      <section>
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
            Climate variables
          </p>

          <h3 className="text-xl font-bold">
            Explore climate indicators
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            Five Daymet-related features represented in the dataset
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {climateFeatures.map(feature => {
            const Icon = feature.icon

            return (
              <div
                key={feature.name}
                className={`rounded-2xl border p-5 transition ${
                  selected === feature.name
                    ? 'border-lime-400/40 bg-lime-400/[0.06]'
                    : 'border-white/5 bg-[#0e2017] hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feature.bg} ${feature.color}`}>
                    <Icon size={20} />
                  </div>

                  <span className="text-xs text-slate-600 font-semibold">
                    {feature.short}
                  </span>
                </div>

                <h4 className="font-semibold mt-5">
                  {feature.name}
                </h4>

                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {feature.description}
                </p>

                <div className="flex items-center justify-between mt-5">
                  <span className="text-[10px] text-slate-600">
                    DAYMET FEATURE
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelected(feature.name)}
                    className="text-xs text-lime-300 flex items-center gap-1 hover:text-lime-200 transition"
                  >
                    Explore <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* SELECTED FEATURE */}
      <section
        id="climate-feature-details"
        className="rounded-2xl border border-lime-400/20 bg-[#0e2017] p-5 md:p-7"
      >
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
              Variable details
            </p>

            <h3 className="text-2xl font-bold">
              {activeFeature.name}
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Climate feature · {activeFeature.short}
            </p>
          </div>

          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${activeFeature.bg} ${activeFeature.color}`}>
            <ActiveIcon size={23} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-7">
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeFeature.bg} ${activeFeature.color}`}>
              <Activity size={20} />
            </div>

            <h4 className="font-semibold mt-4">
              What does it measure?
            </h4>

            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {activeFeature.description}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-5">
            <div className="w-10 h-10 rounded-xl bg-lime-300/10 text-lime-300 flex items-center justify-center">
              <Sprout size={20} />
            </div>

            <h4 className="font-semibold mt-4">
              Agricultural relevance
            </h4>

            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {activeFeature.role}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 text-xs text-lime-300">
          <Eye size={15} />
          Selected variable: {activeFeature.name}
        </div>
      </section>

      {/* WORKFLOW */}
      <section>
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
            Data pipeline
          </p>

          <h3 className="text-xl font-bold">
            From climate data to prediction
          </h3>
        </div>

        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {climateWorkflow.map((step, index) => (
              <div
                key={step.title}
                className="rounded-xl bg-white/[0.03] border border-white/5 p-4"
              >
                <span className="text-xs font-bold text-lime-400">
                  STEP 0{index + 1}
                </span>

                <h4 className="text-sm font-semibold mt-3">
                  {step.title}
                </h4>

                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DATASET INFORMATION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5">
          <div className="w-10 h-10 rounded-xl bg-blue-300/10 text-blue-300 flex items-center justify-center mb-4">
            <CalendarDays size={20} />
          </div>

          <h4 className="font-semibold">
            Historical climate context
          </h4>

          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            The project dataset covers the years 2018–2022. Climate
            features are used as historical inputs in the research pipeline.
          </p>
        </div>

        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5">
          <div className="w-10 h-10 rounded-xl bg-lime-300/10 text-lime-300 flex items-center justify-center mb-4">
            <Activity size={20} />
          </div>

          <h4 className="font-semibold">
            Multimodal integration
          </h4>

          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Climate information is combined with satellite, soil and
            terrain features to form the model input dataset.
          </p>
        </div>
      </section>

      {/* RESEARCH NOTE */}
      <div className="flex gap-3 rounded-xl border border-blue-300/10 bg-blue-300/[0.04] p-4">
        <Info size={18} className="text-blue-300 shrink-0 mt-0.5" />

        <p className="text-xs text-slate-400 leading-relaxed">
          This page explains climate variables represented in the research
          dataset. It does not display live weather readings, historical
          climate charts or real-time forecasts.
        </p>
      </div>

    </div>
  )
}
