
import { useState } from 'react'
import {
  Brain,
  Lightbulb,
  Layers3,
  ArrowRight,
  Info,
  BarChart3,
  Database,
  Sprout,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

const featureGroups = [
  {
    name: 'Satellite Features',
    source: 'MODIS',
    count: 5,
    description:
      'Satellite-derived indicators represent vegetation condition and land-surface characteristics.',
    examples: ['NDVI', 'EVI', 'NDWI', 'Land Surface Temperature', 'Albedo']
  },
  {
    name: 'Climate Features',
    source: 'Daymet',
    count: 5,
    description:
      'Climate variables provide information about weather conditions that can influence crop development.',
    examples: ['Temperature', 'Precipitation', 'Vapor Pressure', 'Day Length', 'Snow Water Equivalent']
  },
  {
    name: 'Soil Features',
    source: 'Soil Data',
    count: 7,
    description:
      'Soil properties describe the growing environment and its potential influence on crop productivity.',
    examples: ['Soil Composition', 'Soil Texture', 'Soil Properties']
  },
  {
    name: 'Elevation Features',
    source: 'DEM',
    count: 4,
    description:
      'Elevation-derived variables represent terrain characteristics associated with each geographic record.',
    examples: ['Elevation', 'Terrain Attributes', 'Topographic Variables']
  }
]

const modelSteps = [
  {
    number: '01',
    title: 'Multimodal input',
    description:
      'The dataset combines satellite, climate, soil and elevation information.'
  },
  {
    number: '02',
    title: 'Feature preparation',
    description:
      'Numeric and categorical features are prepared for the trained model.'
  },
  {
    number: '03',
    title: 'Random Forest model',
    description:
      'The trained Random Forest model processes the selected feature values.'
  },
  {
    number: '04',
    title: 'Yield prediction',
    description:
      'The model produces an estimated crop-yield value for the selected record.'
  }
]

export default function ModelExplainability() {
  const [expandedGroup, setExpandedGroup] = useState('Satellite Features')

  const toggleGroup = (name) => {
    setExpandedGroup((current) => current === name ? '' : name)
  }

  return (
    <div className="space-y-8 text-slate-200">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/60 bg-gradient-to-br from-[#123326] via-[#10271e] to-[#0b1913] p-8 md:p-10">
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-lime-400/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/10 px-3 py-1.5 text-xs font-medium text-lime-300">
            <Brain size={14} />
            Model Explainability
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
            Understand what goes into a prediction.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            Explore the data modalities, feature groups and model workflow
            behind CropClimateX. This page explains the model pipeline and
            its inputs rather than displaying unimplemented feature-attribution
            results.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
              <p className="text-xs text-slate-500">Model</p>
              <p className="mt-1 text-sm font-semibold text-white">Random Forest</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
              <p className="text-xs text-slate-500">Input Features</p>
              <p className="mt-1 text-sm font-semibold text-white">45</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
              <p className="text-xs text-slate-500">Data Modalities</p>
              <p className="mt-1 text-sm font-semibold text-white">4</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <SummaryCard
          icon={Database}
          label="Total Features"
          value="45"
          description="Combined numeric and categorical inputs"
        />
        <SummaryCard
          icon={Layers3}
          label="Feature Groups"
          value="4"
          description="Satellite, climate, soil and elevation"
        />
        <SummaryCard
          icon={Brain}
          label="Learning Algorithm"
          value="Random Forest"
          description="Tree-based machine learning model"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-[#0e2017] p-6">
          <div className="flex items-center gap-2">
            <Layers3 size={18} className="text-lime-400" />
            <h2 className="text-lg font-semibold text-white">
              Feature Groups
            </h2>
          </div>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Select a group to explore the type of information included in the
            multimodal dataset.
          </p>

          <div className="mt-6 space-y-3">
            {featureGroups.map((group) => {
              const isExpanded = expandedGroup === group.name

              return (
                <div
                  key={group.name}
                  className={`overflow-hidden rounded-xl border transition ${
                    isExpanded
                      ? 'border-lime-400/30 bg-lime-400/5'
                      : 'border-white/10 bg-[#10251b]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.name)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left"
                  >
                    <div>
                      <h3 className="text-sm font-medium text-white">
                        {group.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {group.source} · {group.count} features
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp size={18} className="text-lime-400" />
                    ) : (
                      <ChevronDown size={18} className="text-slate-500" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/10 px-4 pb-4 pt-3">
                      <p className="text-sm leading-6 text-slate-400">
                        {group.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {group.examples.map((example) => (
                          <span
                            key={example}
                            className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-xs text-slate-300"
                          >
                            {example}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0e2017] p-6">
          <div className="flex items-center gap-2">
            <Brain size={18} className="text-lime-400" />
            <h2 className="text-lg font-semibold text-white">
              How the Model Works
            </h2>
          </div>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            A simplified view of the data processing and prediction workflow.
          </p>

          <div className="mt-6 space-y-3">
            {modelSteps.map((step, index) => (
              <div key={step.number}>
                <div className="flex gap-4 rounded-xl border border-white/10 bg-[#10251b] p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-xs font-semibold text-lime-300">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>

                {index !== modelSteps.length - 1 && (
                  <div className="ml-8 h-3 border-l border-dashed border-emerald-700" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0e2017] p-6">
        <div className="flex items-center gap-2">
          <BarChart3 size={18} className="text-lime-400" />
          <h2 className="text-lg font-semibold text-white">
            Model Evaluation
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          These metrics describe the model's performance on the held-out test
          records.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <EvaluationMetric
            label="Mean Absolute Error"
            value="1.81"
            description="Average absolute prediction error"
          />
          <EvaluationMetric
            label="Root Mean Squared Error"
            value="2.43"
            description="Penalizes larger prediction errors"
          />
          <EvaluationMetric
            label="R² Score"
            value="0.36"
            description="Explained variance on test records"
          />
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-4">
          <Info size={17} className="mt-0.5 shrink-0 text-lime-400" />
          <p className="text-xs leading-6 text-slate-400">
            Evaluation is based on 15 held-out records. The dataset is small
            and the results should be treated as experimental rather than
            evidence of broad real-world generalization.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="text-amber-400" />
          <h2 className="text-lg font-semibold text-white">
            Explainability Status
          </h2>
        </div>

        <p className="mt-3 text-sm leading-7 text-slate-400">
          CropClimateX currently explains the model through its input feature
          groups, data sources, processing workflow and evaluation metrics.
          SHAP values, feature-importance rankings and individual prediction
          explanations have not yet been implemented, so no feature
          contribution scores are shown here.
        </p>

        <div className="mt-5 flex items-center gap-2 text-sm font-medium text-amber-300">
          Research prototype
          <ArrowRight size={15} />
        </div>
      </section>
    </div>
  )
}

function SummaryCard({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0e2017] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <Icon size={18} className="text-lime-400" />
      </div>
      <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  )
}

function EvaluationMetric({ label, value, description }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#10251b] p-5">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-lime-300">{value}</p>
      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
    </div>
  )
}
