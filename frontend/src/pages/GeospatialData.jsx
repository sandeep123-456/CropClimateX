
import { useEffect, useState } from 'react'
import {
  MapPin,
  Layers3,
  Database,
  Map,
  Info,
  ArrowUpRight,
  Building2,
  Hash
} from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export default function GeospatialData() {
  const [options, setOptions] = useState({
    counties: [],
    years: [],
    crops: []
  })
  const [selectedCounty, setSelectedCounty] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_BASE}/api/options`)
        if (!response.ok) {
          throw new Error('Could not load geospatial dataset information.')
        }

        const data = await response.json()
        setOptions(data)

        if (data.counties?.length) {
          setSelectedCounty(data.counties[0])
        }
      } catch (err) {
        setError(err.message || 'Something went wrong.')
      } finally {
        setLoading(false)
      }
    }

    fetchOptions()
  }, [])

  const counties = options.counties || []
  const years = options.years || []
  const crops = options.crops || []

  return (
    <div className="space-y-8 text-slate-200">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/60 bg-gradient-to-br from-[#123326] via-[#10271e] to-[#0b1913] p-8 md:p-10">
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-lime-400/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/10 px-3 py-1.5 text-xs font-medium text-lime-300">
            <MapPin size={14} />
            Geospatial Data Explorer
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
            Explore the geography behind your harvest.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            Examine the county-level coverage used by CropClimateX and
            understand how geographic identifiers connect climate, soil,
            satellite and crop-yield information.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-300">
              <Building2 size={16} className="text-lime-400" />
              {counties.length || '—'} Counties
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-300">
              <Database size={16} className="text-lime-400" />
              {years.length || '—'} Years
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-300">
              <Layers3 size={16} className="text-lime-400" />
              {crops.length || '—'} Crop Types
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={MapPin}
          label="County Coverage"
          value={loading ? '...' : counties.length}
          description="Unique county GEOIDs"
        />
        <MetricCard
          icon={Database}
          label="Dataset Records"
          value="86"
          description="Processed multimodal records"
        />
        <MetricCard
          icon={Hash}
          label="Feature Count"
          value="45"
          description="Available model features"
        />
        <MetricCard
          icon={Layers3}
          label="Data Modalities"
          value="4"
          description="Satellite, climate, soil and elevation"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl border border-white/10 bg-[#0e2017] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Map size={18} className="text-lime-400" />
                <h2 className="text-lg font-semibold text-white">
                  County Coverage
                </h2>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Geographic identifiers available in the processed dataset.
              </p>
            </div>

            <span className="rounded-lg border border-emerald-800/60 bg-emerald-950/50 px-3 py-1.5 text-xs text-emerald-300">
              Dataset based
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Loading county information...
            </div>
          ) : error ? (
            <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
              {error}
            </div>
          ) : counties.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No county information found.
            </div>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {counties.map((county) => (
                <button
                  key={county}
                  type="button"
                  onClick={() => setSelectedCounty(county)}
                  className={`rounded-xl border p-4 text-left transition ${
                    selectedCounty === county
                      ? 'border-lime-400/50 bg-lime-400/10'
                      : 'border-white/10 bg-[#10251b] hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">County GEOID</span>
                    <MapPin
                      size={16}
                      className={
                        selectedCounty === county
                          ? 'text-lime-400'
                          : 'text-slate-500'
                      }
                    />
                  </div>
                  <p className="mt-2 font-mono text-xl font-semibold text-white">
                    {county}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Select to inspect identifier
                  </p>
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 rounded-xl border border-white/10 bg-black/20 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Info size={16} className="text-lime-400" />
              Geographic data note
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              GEOID is a geographic identifier used to associate each record
              with its county. This page displays dataset coverage; it does not
              represent a live geographic map.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-[#0e2017] p-6">
            <h2 className="text-lg font-semibold text-white">
              Selected County
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Inspect the currently selected geographic identifier.
            </p>

            <div className="mt-6 rounded-xl border border-lime-400/20 bg-lime-400/5 p-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Selected GEOID
              </p>
              <p className="mt-2 font-mono text-3xl font-semibold text-lime-300">
                {selectedCounty || '—'}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {selectedCounty
                  ? 'Identifier retrieved from the dataset options API.'
                  : 'Select a county to view its identifier.'}
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <InfoRow label="Available years" value={years.length ? `${years[0]} – ${years[years.length - 1]}` : '—'} />
              <InfoRow label="Crop categories" value={crops.length || '—'} />
              <InfoRow label="Geographic level" value="County" />
              <InfoRow label="Identifier field" value="GEOID" />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0e2017] p-6">
            <h2 className="text-lg font-semibold text-white">
              Geographic Data Workflow
            </h2>

            <div className="mt-5 space-y-5">
              <WorkflowStep
                number="01"
                title="County identification"
                description="Use GEOID to identify the geographic unit."
              />
              <WorkflowStep
                number="02"
                title="Feature association"
                description="Connect county-level climate, soil and satellite features."
              />
              <WorkflowStep
                number="03"
                title="Yield modelling"
                description="Use the combined features as model inputs."
              />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0e2017] p-6">
        <div className="flex items-center gap-2">
          <Layers3 size={18} className="text-lime-400" />
          <h2 className="text-lg font-semibold text-white">
            Geographic Data and Model Inputs
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Geographic records are combined with multiple data sources before
          being passed to the crop-yield prediction model.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <ModalityCard
            title="Satellite"
            source="MODIS"
            description="Vegetation and land-surface indicators."
          />
          <ModalityCard
            title="Climate"
            source="Daymet"
            description="Weather and climate-related variables."
          />
          <ModalityCard
            title="Soil"
            source="Soil Features"
            description="Soil properties used as model inputs."
          />
          <ModalityCard
            title="Elevation"
            source="DEM"
            description="Terrain and elevation-related features."
          />
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <Info size={18} className="mt-0.5 shrink-0 text-amber-400" />
        <p className="text-sm leading-6 text-slate-400">
          <span className="font-medium text-amber-300">Research limitation:</span>{' '}
          The current prototype contains a small county-level dataset. It
          displays the geographic identifiers present in the data and does not
          provide live GIS layers, interactive boundaries or real-time
          satellite imagery.
        </p>
      </div>
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0e2017] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <Icon size={18} className="text-lime-400" />
      </div>
      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-medium text-slate-200">{value}</span>
    </div>
  )
}

function WorkflowStep({ number, title, description }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-xs font-semibold text-lime-300">
        {number}
      </div>
      <div>
        <h3 className="text-sm font-medium text-white">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
      </div>
    </div>
  )
}

function ModalityCard({ title, source, description }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#10251b] p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-white">{title}</span>
        <ArrowUpRight size={16} className="text-lime-400" />
      </div>
      <p className="mt-3 text-xs font-medium uppercase tracking-wider text-lime-300">
        {source}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-400">{description}</p>
    </div>
  )
}
