
import { useState } from 'react'
import {
  Satellite,
  Eye,
  Leaf,
  Activity,
  Info,
  ArrowUpRight,
  ScanEye,
  CloudSun,
  Database
} from 'lucide-react'

const satelliteFeatures = [
  {
    name: 'NDVI',
    fullName: 'Normalized Difference Vegetation Index',
    description: 'Represents vegetation greenness and helps assess crop health and vegetation density.',
    purpose: 'Vegetation condition',
    color: 'text-lime-300',
    bg: 'bg-lime-300/10',
    value: 'Vegetation',
    role: 'NDVI is commonly used to monitor vegetation health. Higher values generally indicate denser green vegetation, while lower values can indicate sparse vegetation or stressed vegetation.'
  },
  {
    name: 'EVI',
    fullName: 'Enhanced Vegetation Index',
    description: 'Improves vegetation monitoring, particularly in areas with dense vegetation.',
    purpose: 'Vegetation monitoring',
    color: 'text-green-300',
    bg: 'bg-green-300/10',
    value: 'Canopy',
    role: 'EVI is designed to improve sensitivity in areas with dense vegetation and reduce some atmospheric and soil background effects.'
  },
  {
    name: 'NDWI',
    fullName: 'Normalized Difference Water Index',
    description: 'Provides information related to vegetation water content and surface moisture.',
    purpose: 'Water assessment',
    color: 'text-blue-300',
    bg: 'bg-blue-300/10',
    value: 'Moisture',
    role: 'NDWI-related indicators can help assess water content and moisture conditions. Interpretation depends on the specific spectral bands and index definition used.'
  },
  {
    name: 'LST',
    fullName: 'Land Surface Temperature',
    description: 'Represents land surface temperature and supports the assessment of thermal conditions.',
    purpose: 'Thermal conditions',
    color: 'text-orange-300',
    bg: 'bg-orange-300/10',
    value: 'Temperature',
    role: 'Land Surface Temperature helps describe surface thermal conditions. Temperature patterns can provide context about heat stress and environmental conditions.'
  },
  {
    name: 'Albedo',
    fullName: 'Surface Albedo',
    description: 'Describes the fraction of incoming sunlight reflected by the land surface.',
    purpose: 'Surface reflectance',
    color: 'text-purple-300',
    bg: 'bg-purple-300/10',
    value: 'Reflectance',
    role: 'Albedo represents how much incoming solar radiation is reflected by the land surface. It provides information about surface characteristics and energy balance.'
  }
]

const workflow = [
  {
    title: 'Satellite data acquisition',
    description: 'Satellite observations are collected from the relevant data source.'
  },
  {
    title: 'Preprocessing',
    description: 'Data is prepared and checked before feature extraction.'
  },
  {
    title: 'Feature extraction',
    description: 'Satellite-derived indicators are prepared for analysis.'
  },
  {
    title: 'Model integration',
    description: 'Features are combined with other modalities in the dataset.'
  }
]

export default function SatelliteAnalytics() {
  const [selected, setSelected] = useState('NDVI')

  const activeFeature = satelliteFeatures.find(
    feature => feature.name === selected
  ) || satelliteFeatures[0]

  const selectFeature = (featureName) => {
    setSelected(featureName)
  }

  return (
    <div className="space-y-8 text-white">

      {/* PAGE HEADER */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-lime-400 text-xs font-bold uppercase tracking-[.2em] mb-2">
            <Satellite size={15} />
            Remote sensing
          </div>

          <h2 className="text-3xl font-bold">
            Satellite Analytics
          </h2>

          <p className="text-sm text-slate-500 mt-2 max-w-2xl">
            Explore satellite-derived features used in CropClimateX for
            understanding vegetation and land surface conditions.
          </p>
        </div>

        <div className="rounded-xl border border-lime-400/10 bg-lime-400/5 px-4 py-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            Data source
          </p>
          <p className="text-sm font-semibold text-lime-300 mt-1">
            MODIS
          </p>
        </div>
      </section>

      {/* INTRO BANNER */}
      <section className="relative overflow-hidden rounded-2xl border border-lime-300/10 bg-gradient-to-r from-[#173b28] to-[#10271d] p-6 md:p-8">
        <div className="absolute -right-10 -top-16 w-64 h-64 rounded-full border border-lime-200/10" />

        <div className="relative max-w-2xl">
          <div className="w-11 h-11 rounded-xl bg-lime-300/10 flex items-center justify-center text-lime-300 mb-5">
            <ScanEye size={23} />
          </div>

          <h3 className="text-2xl font-bold">
            Observe the land from above.
          </h3>

          <p className="text-sm text-green-100/60 mt-3 leading-relaxed">
            Satellite observations provide useful indicators of vegetation,
            moisture and surface conditions. These features contribute to
            the multimodal crop yield prediction pipeline.
          </p>

          <div className="flex flex-wrap gap-2 mt-5">
            {['MODIS', 'Remote sensing', 'Vegetation indices'].map(item => (
              <span
                key={item}
                className="rounded-lg border border-lime-200/10 bg-lime-200/5 px-3 py-1.5 text-[11px] text-lime-200"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE SUMMARY */}
      <section>
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
            Feature collection
          </p>

          <h3 className="text-xl font-bold">
            Satellite-derived indicators
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            Five MODIS-related features in the project dataset
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {satelliteFeatures.map(feature => (
            <div
              key={feature.name}
              className={`text-left rounded-2xl border p-5 transition ${
                selected === feature.name
                  ? 'border-lime-400/40 bg-lime-400/[0.07]'
                  : 'border-white/5 bg-[#0e2017] hover:border-white/15'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-2xl font-bold ${feature.color}`}>
                  {feature.name}
                </span>

                <button
                  type="button"
                  onClick={() => selectFeature(feature.name)}
                  aria-label={`View ${feature.name} details`}
                  title={`View ${feature.name} details`}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${feature.bg} ${feature.color} hover:ring-2 hover:ring-lime-400/40 transition`}
                >
                  <Eye size={19} />
                </button>
              </div>

              <p className="text-sm font-medium mt-4">
                {feature.fullName}
              </p>

              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {feature.purpose}
              </p>

              <div className="flex items-center justify-between mt-5">
                <span className="text-[10px] text-slate-600">
                  MODIS feature
                </span>

                <button
                  type="button"
                  onClick={() => selectFeature(feature.name)}
                  className="text-xs text-lime-300 flex items-center gap-1 hover:text-lime-200 transition"
                >
                  Explore <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SELECTED FEATURE DETAIL */}
      <section
        id="satellite-feature-details"
        className="rounded-2xl border border-lime-400/20 bg-[#0e2017] p-5 md:p-7 scroll-mt-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
              Feature details
            </p>

            <h3 className="text-2xl font-bold">
              {activeFeature.name}
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              {activeFeature.fullName}
            </p>
          </div>

          <span className={`rounded-xl px-3 py-2 text-xs ${activeFeature.bg} ${activeFeature.color}`}>
            {activeFeature.value}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-7">

          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeFeature.bg} ${activeFeature.color}`}>
              <Activity size={20} />
            </div>

            <h4 className="font-semibold mt-4">
              What does it represent?
            </h4>

            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {activeFeature.description}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-5">
            <div className="w-10 h-10 rounded-xl bg-blue-300/10 text-blue-300 flex items-center justify-center">
              <Leaf size={20} />
            </div>

            <h4 className="font-semibold mt-4">
              Role in crop analysis
            </h4>

            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {activeFeature.role}
            </p>
          </div>

        </div>

        <div className="mt-5 flex items-center gap-2 text-xs text-lime-300">
          <Eye size={15} />
          Currently viewing: {activeFeature.name}
        </div>
      </section>

      {/* DATA PIPELINE */}
      <section>
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
            Processing pipeline
          </p>

          <h3 className="text-xl font-bold">
            How satellite data is used
          </h3>
        </div>

        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {workflow.map((step, index) => (
              <div
                key={step.title}
                className="relative rounded-xl bg-white/[0.03] border border-white/5 p-4"
              >
                <span className="text-xs font-bold text-lime-400">
                  STEP 0{index + 1}
                </span>

                <p className="text-sm font-semibold mt-3">
                  {step.title}
                </p>

                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {step.description}
                </p>

                {index !== workflow.length - 1 && (
                  <ArrowUpRight
                    size={15}
                    className="hidden lg:block absolute top-5 right-4 text-slate-600"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODALITY CONNECTION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5">
          <div className="w-10 h-10 rounded-xl bg-blue-300/10 text-blue-300 flex items-center justify-center mb-4">
            <CloudSun size={20} />
          </div>

          <h4 className="font-semibold">
            Climate data
          </h4>

          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Climate variables provide additional environmental context
            alongside satellite-derived indicators.
          </p>
        </div>

        <div className="rounded-2xl bg-[#0e2017] border border-white/5 p-5">
          <div className="w-10 h-10 rounded-xl bg-orange-300/10 text-orange-300 flex items-center justify-center mb-4">
            <Database size={20} />
          </div>

          <h4 className="font-semibold">
            Soil and terrain data
          </h4>

          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Soil and elevation features complement satellite and climate
            inputs in the multimodal dataset.
          </p>
        </div>

      </section>

      {/* IMPORTANT NOTE */}
      <div className="flex gap-3 rounded-xl border border-blue-300/10 bg-blue-300/[0.04] p-4">
        <Info size={18} className="text-blue-300 shrink-0 mt-0.5" />

        <p className="text-xs text-slate-400 leading-relaxed">
          This page explains the satellite features used in the research
          dataset. It does not display live satellite imagery or real-time
          vegetation maps.
        </p>
      </div>

    </div>
  )
}
