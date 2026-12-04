
import { useMemo, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
  useNavigate
} from 'react-router-dom'
import {
  LayoutDashboard,
  AlertTriangle,
  Sprout,
  Satellite,
  CloudSun,
  MapPin,
  Brain,
  ChartNoAxesCombined,
  Search,
  Bell,
  Settings,
  ChevronRight,
  Menu,
  X,
  Leaf,
  CircleHelp,
  Check,
  FlaskConical
} from 'lucide-react'

import Overview from './pages/Overview'
import YieldPrediction from './pages/YieldPrediction'
import CropStress from './pages/CropStress'
import SatelliteAnalytics from './pages/SatelliteAnalytics'
import ClimateInsights from './pages/ClimateInsights'
import GeospatialData from './pages/GeospatialData'
import ModelExplainability from './pages/ModelExplainability'
import ModelPerformance from './pages/ModelPerformance'

const navigation = [
  { label: 'Overview', path: '/', icon: LayoutDashboard, keywords: 'dashboard home summary' },
  { label: 'Yield Prediction', path: '/prediction', icon: Sprout, keywords: 'predict crop harvest yield' },
  { label: 'Crop Stress Detection', path: '/stress', icon: AlertTriangle, keywords: 'crop stress healthy moderate high risk ndvi drought heat' },
  { label: 'Satellite Analytics', path: '/satellite', icon: Satellite, keywords: 'modis ndvi satellite vegetation' },
  { label: 'Climate Insights', path: '/climate', icon: CloudSun, keywords: 'daymet weather temperature rainfall' },
  { label: 'Geospatial Data', path: '/geospatial', icon: MapPin, keywords: 'county geoid location map' },
  { label: 'Model Explainability', path: '/explainability', icon: Brain, keywords: 'features model shap explanation' },
  { label: 'Model Performance', path: '/performance', icon: ChartNoAxesCombined, keywords: 'mae rmse r2 evaluation charts' }
]

function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  const activePage =
    navigation.find((item) => item.path === location.pathname)?.label || 'Overview'

  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return []

    return navigation.filter((item) =>
      `${item.label} ${item.keywords}`.toLowerCase().includes(query)
    )
  }, [search])

  const goToPage = (path) => {
    navigate(path)
    setSearch('')
    setSidebarOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#08130f] text-slate-200">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/5 bg-[#0c1d16] transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/5 px-6">
          <button
            type="button"
            onClick={() => goToPage('/')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-[#10251b]">
              <Leaf size={23} />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-white">
                CropClimate<span className="text-lime-400">X</span>
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Intelligent Agriculture
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                      isActive
                        ? 'bg-lime-400/10 font-medium text-lime-300'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {location.pathname === item.path && (
                    <ChevronRight size={15} className="ml-auto" />
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto space-y-4 p-4">
          <div className="rounded-2xl border border-emerald-800/40 bg-gradient-to-br from-[#123326] to-[#102219] p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-lime-400" />
              <span className="text-xs font-medium text-emerald-300">
                Model Status
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-white">
              Random Forest
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Trained model available
            </p>
            <button
              type="button"
              onClick={() => goToPage('/performance')}
              className="mt-4 flex items-center gap-2 text-xs font-medium text-lime-300 hover:text-lime-200"
            >
              View performance <ChevronRight size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2 px-3 text-[10px] uppercase tracking-wider text-slate-600">
            <FlaskConical size={13} />
            Research Prototype
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/5 bg-[#08130f]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Workspace</span>
                <ChevronRight size={12} />
                <span className="truncate text-slate-300">{activePage}</span>
              </div>
              <p className="mt-1 truncate text-sm font-semibold text-white">
                {activePage}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="relative hidden sm:block">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && searchResults[0]) {
                    goToPage(searchResults[0].path)
                  }
                  if (event.key === 'Escape') setSearch('')
                }}
                placeholder="Search pages..."
                className="h-10 w-48 rounded-xl border border-white/10 bg-[#0e2017] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-lime-400/40 md:w-60"
              />

              {search.trim() && (
                <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#10251b] p-2 shadow-2xl">
                  {searchResults.length ? (
                    searchResults.map((item) => {
                      const Icon = item.icon
                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => goToPage(item.path)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs text-slate-300 hover:bg-white/5"
                        >
                          <Icon size={15} className="text-lime-400" />
                          {item.label}
                        </button>
                      )
                    })
                  ) : (
                    <p className="px-3 py-3 text-xs text-slate-500">
                      No matching pages found.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((value) => !value)
                  setSettingsOpen(false)
                  setHelpOpen(false)
                }}
                className={`relative rounded-xl border p-2.5 transition ${
                  notificationsOpen
                    ? 'border-lime-400/30 bg-lime-400/10 text-lime-300'
                    : 'border-white/10 text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-lime-400" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-14 z-50 w-80 rounded-2xl border border-white/10 bg-[#10251b] p-4 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">
                      Notifications
                    </h3>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-slate-500 hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="mt-4 flex gap-3 rounded-xl bg-white/5 p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-300">
                      <Check size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white">
                        Model available
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        The trained Random Forest model is available for
                        predictions.
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-3 rounded-xl bg-white/5 p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 text-amber-300">
                      <InfoIcon />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white">
                        Research dataset
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Current dataset contains 86 processed records.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen(true)
                setNotificationsOpen(false)
                setHelpOpen(false)
              }}
              className="rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
              aria-label="Settings"
            >
              <Settings size={18} />
            </button>

            <button
              type="button"
              onClick={() => {
                setHelpOpen((value) => !value)
                setNotificationsOpen(false)
                setSettingsOpen(false)
              }}
              className="hidden rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white md:block"
              aria-label="Help"
            >
              <CircleHelp size={18} />
            </button>

            <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-lime-400/20 bg-lime-400/10 text-xs font-semibold text-lime-300 sm:flex">
              CX
            </div>

            {helpOpen && (
              <div className="absolute right-4 top-16 z-50 w-64 rounded-xl border border-white/10 bg-[#10251b] p-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">
                    Help & Information
                  </p>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    className="text-slate-500 hover:text-white"
                  >
                    <X size={15} />
                  </button>
                </div>
                <p className="mt-3 text-xs leading-6 text-slate-400">
                  CropClimateX is a research prototype for multimodal
                  crop-yield analysis using satellite, climate, soil and
                  elevation data.
                </p>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/prediction" element={<YieldPrediction />} />
            <Route path="/stress" element={<CropStress />} />
            <Route path="/satellite" element={<SatelliteAnalytics />} />
            <Route path="/climate" element={<ClimateInsights />} />
            <Route path="/geospatial" element={<GeospatialData />} />
            <Route path="/explainability" element={<ModelExplainability />} />
            <Route path="/performance" element={<ModelPerformance />} />
            <Route path="*" element={<Overview />} />
          </Routes>

          <footer className="mt-12 flex flex-col justify-between gap-2 border-t border-white/5 py-6 text-xs text-slate-600 sm:flex-row">
            <p>© 2026 CropClimateX · Multimodal Crop Yield Research</p>
            <p>Research Prototype · Not for operational agricultural decisions</p>
          </footer>
        </main>
      </div>

      {settingsOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0e2017] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Model Configuration
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Current prototype configuration
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <SettingsRow label="Model algorithm" value="Random Forest" />
              <SettingsRow label="Input features" value="45" />
              <SettingsRow label="Dataset records" value="86" />
              <SettingsRow label="Evaluation records" value="15" />
              <SettingsRow label="API endpoint" value="127.0.0.1:8000" />
            </div>

            <p className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-slate-400">
              These settings are informational. Model retraining and
              configuration editing are not available in this prototype.
            </p>

            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="mt-5 w-full rounded-xl bg-lime-400 py-3 text-sm font-semibold text-[#10251b] transition hover:bg-lime-300"
            >
              Close Settings
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SettingsRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-medium text-slate-200">{value}</span>
    </div>
  )
}

function InfoIcon() {
  return <CircleHelp size={16} />
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}
