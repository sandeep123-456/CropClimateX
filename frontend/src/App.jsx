
import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, BarChart, Bar
} from 'recharts'
import {
  Sprout, LayoutDashboard, Satellite, CloudSun, Map,
  Settings, Bell, Search, ChevronDown, TrendingUp,
  Target, Activity, RefreshCw, Menu, CalendarDays,
  MapPin, Database, X, Info, CheckCircle, AlertTriangle
} from 'lucide-react'

const API_BASE = 'http://127.0.0.1:8000'
const API = `${API_BASE}/api/evaluation`

function App() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedYear, setSelectedYear] = useState('all')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Overview')
  const [search, setSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  // Prediction form states
  const [predictionYear, setPredictionYear] = useState('2022')
  const [predictionCounty, setPredictionCounty] = useState('01033')
  const [predictionCrop, setPredictionCrop] = useState('corn')
  const [predictionResult, setPredictionResult] = useState(null)
  const [predictionMessage, setPredictionMessage] = useState('')
  const [options, setOptions] = useState({ counties: [], years: [], crops: [] })
  const [predictionLoading, setPredictionLoading] = useState(false)

  // Fetch backend data
  const fetchData = async () => {
    setLoading(true)

    try {
      const response = await fetch(API)

      if (!response.ok) {
        throw new Error('API unavailable')
      }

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
      setPredictionMessage('Could not load prediction options.')
    }
  }

  useEffect(() => {
    fetchData()
    fetchOptions()
  }, [])

  // Available years
  const years = useMemo(
    () => [...new Set(data.map(d => d.year))].sort(),
    [data]
  )

  // Dashboard filters
  const filtered = useMemo(() => {
    let rows = selectedYear === 'all'
      ? data
      : data.filter(d => d.year === Number(selectedYear))

    if (search.trim()) {
      const term = search.trim().toLowerCase()

      rows = rows.filter(d =>
        String(d.year).includes(term) ||
        String(d.geoid).toLowerCase().includes(term)
      )
    }

    return rows
  }, [data, selectedYear, search])

  const average = key => filtered.length
    ? filtered.reduce((s, d) => s + d[key], 0) / filtered.length
    : 0

  const actual = average('actual_yield')
  const predicted = average('predicted_yield')
  const errorAvg = average('absolute_error')

  const cropMetrics = useMemo(() => {
  const grouped = {}

  filtered.forEach(row => {
    const crop = String(row.crop).replaceAll('_', ' ')

    if (!grouped[crop]) {
      grouped[crop] = {
        crop,
        totalError: 0,
        samples: 0
      }
    }

    grouped[crop].totalError += Number(row.absolute_error)
    grouped[crop].samples += 1
  })

  return Object.values(grouped).map(item => ({
    crop: item.crop,
    mae: Number((item.totalError / item.samples).toFixed(3)),
    samples: item.samples
  }))
}, [filtered])

  // Generate prediction using the trained Random Forest model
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

  // Sidebar navigation
  const navigateTo = (name, id) => {
    setActiveNav(name)
    setSidebarOpen(false)

    if (name === 'Settings') {
      setShowSettings(true)
      return
    }

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  const navItems = [
    {
      name: 'Overview',
      icon: <LayoutDashboard size={18}/>,
      id: 'overview'
    },
    {
      name: 'Satellite Data',
      icon: <Satellite size={18}/>,
      id: 'satellite'
    },
    {
      name: 'Climate Insights',
      icon: <CloudSun size={18}/>,
      id: 'climate'
    },
    {
      name: 'Geospatial Data',
      icon: <Map size={18}/>,
      id: 'geospatial'
    },
    {
      name: 'Crop Prediction',
      icon: <Sprout size={18}/>,
      id: 'prediction'
    }
  ]

  return (
    <div className="min-h-screen bg-[#08130f] text-slate-100 flex">

      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0c1d16] border-r border-white/5 flex flex-col transition-transform duration-300`}>

        <div className="h-20 px-6 flex items-center gap-3 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lime-300 to-green-600 flex items-center justify-center">
            <Sprout className="text-[#092015]" size={24}/>
          </div>

          <div>
            <h1 className="font-bold text-lg tracking-tight">
              CropClimate<span className="text-lime-400">X</span>
            </h1>
            <p className="text-[10px] text-slate-500 tracking-[.2em] uppercase">
              Intelligence platform
            </p>
          </div>
        </div>

        <div className="px-4 pt-8">
          <p className="text-[10px] font-bold tracking-[.2em] text-slate-600 px-3 mb-3">
            WORKSPACE
          </p>

          {navItems.map(item => (
            <NavItem
              key={item.name}
              icon={item.icon}
              label={item.name}
              active={activeNav === item.name}
              onClick={() => navigateTo(item.name, item.id)}
            />
          ))}
        </div>

        <div className="px-4 pt-8">
          <p className="text-[10px] font-bold tracking-[.2em] text-slate-600 px-3 mb-3">
            PREFERENCES
          </p>

          <NavItem
            icon={<Settings size={18}/>}
            label="Settings"
            active={activeNav === 'Settings'}
            onClick={() => navigateTo('Settings')}
          />
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#183b29] to-[#10251c] border border-green-400/10 p-4">
            <div className="flex items-center gap-2 text-lime-300 mb-2">
              <Activity size={16}/>
              <span className="text-xs font-semibold">MODEL STATUS</span>
            </div>

            <p className="text-sm font-semibold">Experimental model</p>
            <p className="text-xs text-slate-400 mt-1">
              Random Forest · Yield regression
            </p>

            <div className="mt-4 h-1.5 rounded-full bg-black/30 overflow-hidden">
              <div className="h-full w-full bg-lime-400 rounded-full"/>
            </div>

            <p className="text-[10px] text-slate-500 mt-2">
              Trained model loaded
            </p>
          </div>

          <p className="text-[10px] text-slate-600 text-center mt-5">
            CROPCLIMATEX · RESEARCH PROTOTYPE
          </p>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">

        {/* HEADER */}
        <header className="h-20 border-b border-white/5 bg-[#0a1812]/90 backdrop-blur-xl flex items-center justify-between px-5 md:px-9 sticky top-0 z-20">

          <div className="flex items-center gap-3">
            <button
              className="lg:hidden text-slate-300"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu/>
            </button>

            <div>
              <p className="text-xs text-slate-500">
                Workspace / <span className="text-lime-400">{activeNav}</span>
              </p>
              <h2 className="font-semibold text-lg">
                Agricultural Intelligence
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">

            {/* SEARCH */}
            <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/5 px-3 py-2">
              <Search size={14} className="text-slate-500"/>

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search year or GEOID..."
                className="bg-transparent text-xs text-white outline-none w-36 placeholder:text-slate-500"
              />

              {search && (
                <button onClick={() => setSearch('')}>
                  <X size={13}/>
                </button>
              )}
            </div>

            {/* NOTIFICATIONS */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 rounded-xl border border-white/5 bg-white/[0.04] flex items-center justify-center text-slate-400 relative hover:bg-white/10"
              >
                <Bell size={17}/>
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-lime-400"/>
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-12 w-72 rounded-xl bg-[#102219] border border-white/10 shadow-2xl p-4 z-50">

                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-sm">Notifications</h3>
                    <button onClick={() => setShowNotifications(false)}>
                      <X size={16} className="text-slate-400"/>
                    </button>
                  </div>

                  <div className="flex gap-3 mb-4">
                    <CheckCircle size={17} className="text-lime-400 shrink-0"/>
                    <div>
                      <p className="text-xs font-medium">Backend connection</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {error
                          ? 'Backend connection failed.'
                          : loading
                            ? 'Loading data...'
                            : 'Prediction API data loaded.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <AlertTriangle size={17} className="text-orange-300 shrink-0"/>
                    <div>
                      <p className="text-xs font-medium">Research limitation</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Evaluation currently contains a small test subset.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lime-300 to-green-700 text-[#102017] font-bold flex items-center justify-center">
              CX
            </div>
          </div>
        </header>

        <div className="max-w-[1500px] mx-auto p-5 md:p-9">

          {/* HERO */}
          <section id="overview" className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#173b28] via-[#17432c] to-[#10271d] border border-green-300/10 p-7 md:p-9 mb-8 scroll-mt-24">

            <div className="absolute -right-10 -top-28 w-96 h-96 rounded-full border border-lime-200/10"/>
            <div className="absolute right-20 -bottom-48 w-96 h-96 rounded-full border border-lime-200/10"/>

            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[11px] text-lime-300 font-semibold tracking-wide mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse"/>
                AI CROP INTELLIGENCE
              </div>

              <h2 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight">
                Understand your fields.<br/>
                <span className="text-lime-300">Forecast your harvest.</span>
              </h2>

              <p className="text-sm md:text-base text-green-100/60 mt-4 max-w-xl leading-relaxed">
                Multimodal crop yield analysis using satellite observations,
                climate variables, soil properties and terrain information.
              </p>

              <div className="flex flex-wrap gap-3 mt-7">
                <div className="flex items-center gap-2 text-xs text-green-100/80">
                  <Satellite size={15} className="text-lime-300"/>
                  Satellite imagery
                </div>

                <div className="flex items-center gap-2 text-xs text-green-100/80">
                  <CloudSun size={15} className="text-lime-300"/>
                  Climate data
                </div>

                <div className="flex items-center gap-2 text-xs text-green-100/80">
                  <Database size={15} className="text-lime-300"/>
                  Soil & terrain
                </div>
              </div>
            </div>

            <div className="hidden lg:flex absolute right-14 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full border border-lime-200/10 items-center justify-center">
              <div className="w-48 h-48 rounded-full border border-lime-200/15 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full bg-lime-300/10 border border-lime-200/20 flex items-center justify-center">
                  <Sprout size={66} className="text-lime-300"/>
                </div>
              </div>
            </div>
          </section>

          {/* ANALYTICS */}
          <section id="climate" className="scroll-mt-24">

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs uppercase tracking-[.2em] text-lime-400 font-bold mb-2">
                  Performance overview
                </p>

                <h3 className="text-2xl font-bold">Yield analytics</h3>

                <p className="text-sm text-slate-500 mt-1">
                  Model evaluation on the available test dataset
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">

                {/* YEAR FILTER */}
                <div className="flex items-center gap-2 bg-[#102219] border border-white/5 rounded-xl px-3 py-2.5">
                  <CalendarDays size={15} className="text-lime-400"/>

                  <select
                    value={selectedYear}
                    onChange={e => setSelectedYear(e.target.value)}
                    className="bg-transparent text-sm outline-none text-slate-200"
                  >
                    <option value="all" className="bg-[#102219]">
                      All years
                    </option>

                    {years.map(y => (
                      <option key={y} value={y} className="bg-[#102219]">
                        {y}
                      </option>
                    ))}
                  </select>

                  <ChevronDown size={14} className="text-slate-500"/>
                </div>

                {/* REFRESH */}
                <button
                  onClick={fetchData}
                  disabled={loading}
                  className="flex items-center gap-2 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-[#102017] font-semibold rounded-xl px-4 py-2.5 text-sm transition"
                >
                  <RefreshCw size={15} className={loading ? 'animate-spin' : ''}/>
                  {loading ? 'Loading...' : 'Refresh'}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 text-red-300 p-4 text-sm">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-20 text-center text-slate-500">
                Loading analytics...
              </div>
            ) : (
              <>
                {/* METRIC CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

                  <Metric
                    icon={<TrendingUp size={18}/>}
                    label="Average actual yield"
                    value={actual.toFixed(2)}
                    unit="dataset units"
                    color="lime"
                  />

                  <Metric
                    icon={<Target size={18}/>}
                    label="Average predicted yield"
                    value={predicted.toFixed(2)}
                    unit="dataset units"
                    color="blue"
                  />

                  <Metric
                    icon={<Activity size={18}/>}
                    label="Mean absolute error"
                    value={errorAvg.toFixed(2)}
                    unit="dataset units"
                    color="orange"
                  />

                  <Metric
                    icon={<MapPin size={18}/>}
                    label="County GEOID"
                    value={filtered[0]?.geoid || '—'}
                    unit="test location"
                    color="purple"
                  />
                 </div> <div className="mb-6">
  <div className="mb-4">
    <h4 className="text-lg font-bold">Model Performance</h4>
    <p className="text-xs text-slate-500 mt-1">
      Evaluation on held-out test dataset (15 records)
    </p>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <Metric
      icon={<Target size={18}/>}
      label="Mean Absolute Error (MAE)"
      value="1.81"
      unit="Lower is better"
      color="orange"
    />

    <Metric
      icon={<Activity size={18}/>}
      label="Root Mean Squared Error (RMSE)"
      value="2.43"
      unit="Lower is better"
      color="blue"
    />

    <Metric
      icon={<TrendingUp size={18}/>}
      label="R² Score"
      value="0.36"
      unit="Coefficient of determination"
      color="lime"
    />
  </div>
</div>

                  
                

                {/* CHARTS */}
                <div id="satellite" className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-6 scroll-mt-24">

                  <section className="xl:col-span-2 rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">

                    <div className="flex flex-wrap justify-between gap-3 mb-6">
                      <div>
                        <h4 className="font-semibold">
                          Actual vs predicted yield
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Year-wise model comparison
                        </p>
                      </div>

                      <span className="text-[10px] rounded-lg px-2.5 py-1.5 bg-lime-400/10 text-lime-300 border border-lime-400/10">
                        HISTORICAL TEST DATA
                      </span>
                    </div>

                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={filtered}
                          margin={{top: 8, right: 8, left: -18, bottom: 0}}
                        >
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

                          <XAxis
                            dataKey="year"
                            tick={{fill:'#718078',fontSize:12}}
                            axisLine={false}
                            tickLine={false}
                          />

                          <YAxis
                            tick={{fill:'#718078',fontSize:11}}
                            axisLine={false}
                            tickLine={false}
                          />

                          <Tooltip
                            contentStyle={{
                              background:'#102219',
                              border:'1px solid #ffffff18',
                              borderRadius:12,
                              color:'#fff'
                            }}
                          />

                          <Legend wrapperStyle={{fontSize:12,color:'#aab7ae'}}/>

                          <Area
                            type="monotone"
                            dataKey="actual_yield"
                            name="Actual yield"
                            stroke="#a3e635"
                            strokeWidth={2.5}
                            fill="url(#actualFill)"
                            dot={{r:4,fill:'#a3e635',strokeWidth:0}}
                          />

                          <Area
                            type="monotone"
                            dataKey="predicted_yield"
                            name="Predicted yield"
                            stroke="#60a5fa"
                            strokeWidth={2.5}
                            fill="url(#predFill)"
                            dot={{r:4,fill:'#60a5fa',strokeWidth:0}}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  {/* ERROR CHART */}
                  <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">

                    <h4 className="font-semibold">Prediction error</h4>
                    <p className="text-xs text-slate-500 mt-1 mb-6">
                      Absolute error by year
                    </p>

                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={filtered}
                          margin={{top:5,right:0,left:-22,bottom:0}}
                        >
                          <CartesianGrid stroke="#ffffff0b" strokeDasharray="4 5" vertical={false}/>

                          <XAxis
                            dataKey="year"
                            tick={{fill:'#718078',fontSize:11}}
                            axisLine={false}
                            tickLine={false}
                          />

                          <YAxis
                            tick={{fill:'#718078',fontSize:11}}
                            axisLine={false}
                            tickLine={false}
                          />

                          <Tooltip
                            contentStyle={{
                              background:'#102219',
                              border:'1px solid #ffffff18',
                              borderRadius:12,
                              color:'#fff'
                            }}
                          />

                          <Bar
                            dataKey="absolute_error"
                            name="Absolute error"
                            fill="#fb923c"
                            radius={[5,5,0,0]}
                            barSize={28}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="border-t border-white/5 pt-4 mt-2 flex justify-between text-xs">
                      <span className="text-slate-500">Average error</span>
                      <span className="font-semibold text-orange-300">
                        {errorAvg.toFixed(2)}
                      </span>
                    </div>
                  </section>
                </div>
                {/* CROP-WISE MAE ANALYSIS */}
                <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6 mb-6">

                  <h4 className="font-semibold">Crop-wise Model Performance</h4>

                  <p className="text-xs text-slate-500 mt-1 mb-5">
                    Mean Absolute Error comparison across tested crops
                  </p>

                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={cropMetrics}
                        margin={{top: 10, right: 15, left: 0, bottom: 5}}
                      >
                        <CartesianGrid
                          stroke="#ffffff0b"
                          strokeDasharray="4 5"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="crop"
                          tick={{fill:'#aab7ae',fontSize:12}}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          tick={{fill:'#718078',fontSize:11}}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          contentStyle={{
                            background:'#102219',
                            border:'1px solid #ffffff18',
                            borderRadius:12,
                            color:'#fff'
                          }}
                        />

                        <Bar
                          dataKey="mae"
                          name="Mean Absolute Error"
                          fill="#a3e635"
                          radius={[6,6,0,0]}
                          barSize={45}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {cropMetrics.map(item => (
                      <div
                        key={item.crop}
                        className="rounded-xl bg-white/[0.03] p-3"
                      >
                        <p className="text-xs text-slate-400 capitalize">
                          {item.crop}
                        </p>
                        <p className="text-lg font-bold text-lime-300 mt-1">
                          {item.mae.toFixed(2)}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {item.samples} test records
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}
          </section>

          {/* INTERACTIVE CROP PREDICTION */}
          <section
            id="prediction"
            className="rounded-2xl bg-[#0e2017] border border-lime-400/10 p-5 md:p-7 mb-6 scroll-mt-24"
          >

            <div className="mb-6">
              <p className="text-xs uppercase tracking-widest text-lime-400 font-bold mb-2">
                Model prediction
              </p>

              <h3 className="text-xl font-bold">
                Explore Crop Yield
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Select crop, year and county to generate a model prediction from stored multimodal features.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* CROP */}
              <div>
                <label className="text-xs text-slate-400 block mb-2">
                  Select Crop
                </label>

                <select
                  value={predictionCrop}
                  onChange={e => {
                    setPredictionCrop(e.target.value)
                    setPredictionResult(null)
                    setPredictionMessage('')
                  }}
                  className="w-full rounded-xl bg-[#102219] border border-white/10 p-3 text-sm text-white outline-none"
                >
                  {options.crops.map(crop => (
                    <option key={crop} value={crop}>
                      {crop.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              {/* YEAR */}
              <div>
                <label className="text-xs text-slate-400 block mb-2">
                  Select Year
                </label>

                <select
                  value={predictionYear}
                  onChange={e => {
                    setPredictionYear(e.target.value)
                    setPredictionResult(null)
                    setPredictionMessage('')
                  }}
                  className="w-full rounded-xl bg-[#102219] border border-white/10 p-3 text-sm text-white outline-none"
                >
                  {options.years.map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              {/* COUNTY */}
              <div>
                <label className="text-xs text-slate-400 block mb-2">
                  Select County
                </label>

                <select
                  value={predictionCounty}
                  onChange={e => {
                    setPredictionCounty(e.target.value)
                    setPredictionResult(null)
                    setPredictionMessage('')
                  }}
                  className="w-full rounded-xl bg-[#102219] border border-white/10 p-3 text-sm text-white outline-none"
                >
                  {options.counties.map(county => (
                    <option key={county} value={county}>
                      {county}
                    </option>
                  ))}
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

            {predictionMessage && (
              <p className="mt-4 text-sm text-orange-300">
                {predictionMessage}
              </p>
            )}

            {/* RESULT */}
            {predictionResult && (
              <div className="mt-6 rounded-xl bg-[#10291c] border border-lime-400/20 p-5">

                <div className="flex items-center gap-2 text-lime-300 mb-4">
                  <CheckCircle size={18}/>
                  <span className="font-semibold text-sm">
                    Model prediction generated
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">

                  <div>
                    <p className="text-xs text-slate-500">Crop</p>
                    <p className="text-lg font-bold mt-1 capitalize">
                      {predictionResult.crop.replaceAll('_', ' ')}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Year</p>
                    <p className="text-lg font-bold mt-1">
                      {predictionResult.year}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">County GEOID</p>
                    <p className="text-lg font-bold mt-1">
                      {predictionResult.geoid}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Actual yield</p>
                    <p className="text-2xl font-bold text-blue-300 mt-1">
                      {predictionResult.actual_yield != null
                        ? Number(predictionResult.actual_yield).toFixed(2)
                        : 'N/A'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Predicted yield</p>
                    <p className="text-2xl font-bold text-lime-300 mt-1">
                      {Number(predictionResult.predicted_yield).toFixed(2)}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 mt-5">
                  Model: {predictionResult.model}
                </p>

                <p className="text-xs text-orange-300 mt-2">
                  Actual yield is the recorded dataset value; predicted yield is generated by the trained Random Forest model. Available only for combinations present in the dataset.
                </p>
              </div>
            )}
          </section>

          {/* DATA TABLE AND DATASET INFORMATION */}
          <div id="geospatial" className="grid grid-cols-1 xl:grid-cols-3 gap-5 scroll-mt-24">

            <section className="xl:col-span-2 rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">

              <div className="flex items-center justify-between mb-5">
                <div>
                  <h4 className="font-semibold">Prediction records</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Actual and model-estimated yield values
                  </p>
                </div>

                <span className="text-xs text-slate-500">
                  {filtered.length} records
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">

                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-white/5">
                      <th className="py-3 pr-4">Year</th>
                      <th className="py-3 px-3">Actual</th>
                      <th className="py-3 px-3">Predicted</th>
                      <th className="py-3 px-3">Abs. error</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map(r => (
                      <tr
                        key={`${r.geoid}-${r.year}-${r.crop}`}
                        className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]"
                      >
                        <td className="py-4 pr-4 font-semibold text-white">
                          {r.year}
                        </td>

                        <td className="py-4 px-3 text-slate-300">
                          {r.actual_yield.toFixed(2)}
                        </td>

                        <td className="py-4 px-3 text-blue-300">
                          {r.predicted_yield.toFixed(2)}
                        </td>

                        <td className="py-4 px-3 text-orange-300">
                          {r.absolute_error.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!filtered.length && (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    No records match your search or filter.
                  </p>
                )}
              </div>
            </section>

            {/* DATASET INFORMATION */}
            <section className="rounded-2xl bg-[#0e2017] border border-white/5 p-5 md:p-6">

              <h4 className="font-semibold mb-1">
                Dataset information
              </h4>

              <p className="text-xs text-slate-500 mb-5">
                Current model evaluation subset
              </p>

              <InfoRow label="Crop" value="Corn, Oats, Soybeans"/>

              <InfoRow
                label="County GEOID"
                value={filtered[0]?.geoid || '—'}
              />

              <InfoRow
                label="Years available"
                value={years.length ? `${years[0]} – ${years[years.length-1]}` : '—'}
              />

              <InfoRow
                label="Test records"
                value={String(data.length)}
              />

              <InfoRow label="Input modalities" value="4"/>
              <InfoRow label="Model architecture" value="Random Forest"/>

              <div className="mt-5 rounded-xl border border-orange-300/10 bg-orange-300/[0.06] p-3">
                <p className="text-xs font-semibold text-orange-300 mb-1">
                  Research limitation
                </p>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Evaluation contains 15 test records from one held-out county across three crops. Results are experimental and do not establish broad geographic performance.
                </p>
              </div>
            </section>
          </div>

          <footer className="flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-slate-600 py-8">
            <span>© 2026 CropClimateX · Multimodal crop yield research</span>
            <span>Experimental prototype · Not agricultural advice</span>
          </footer>
        </div>
      </main>

      {/* SETTINGS MODAL */}
      {showSettings && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#102219] border border-white/10 p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >

            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <Settings className="text-lime-400"/>
                <h3 className="text-lg font-bold">Project Settings</h3>
              </div>

              <button onClick={() => setShowSettings(false)}>
                <X className="text-slate-400"/>
              </button>
            </div>

            <p className="text-xs uppercase tracking-wider text-slate-500 mb-3">
              Model configuration
            </p>

            <InfoRow label="Architecture" value="Random Forest"/>
            <InfoRow label="Task" value="Yield regression"/>
            <InfoRow label="Framework" value="scikit-learn"/>
            <InfoRow label="Backend" value="FastAPI"/>
            <InfoRow label="Frontend" value="React + Tailwind"/>
            <InfoRow label="Chart library" value="Recharts"/>

            <div className="mt-5 rounded-xl bg-orange-300/[0.06] border border-orange-300/10 p-3">
              <div className="flex gap-2 items-center text-orange-300 mb-1">
                <Info size={15}/>
                <span className="text-xs font-semibold">
                  Experimental prototype
                </span>
              </div>

              <p className="text-xs text-slate-400">
                Model results are based on a limited test subset and should not be treated as validated agricultural forecasts.
              </p>
            </div>

            <button
              onClick={() => setShowSettings(false)}
              className="mt-5 w-full bg-lime-400 hover:bg-lime-300 text-[#102017] font-semibold rounded-xl py-3 text-sm"
            >
              Close settings
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// SIDEBAR ITEM
function NavItem({icon, label, active = false, onClick}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-1 text-sm text-left transition ${
        active
          ? 'bg-lime-400/10 text-lime-300 border border-lime-300/10'
          : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.03]'
      }`}
    >
      {icon}
      <span>{label}</span>

      {active && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-lime-400"/>
      )}
    </button>
  )
}

// METRIC CARD
function Metric({icon, label, value, unit, color}) {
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

// INFORMATION ROW
function InfoRow({label, value}) {
  return (
    <div className="flex justify-between gap-3 py-3 border-b border-white/[0.05] last:border-0">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-xs font-medium text-slate-200 text-right">
        {value}
      </span>
    </div>
  )
}

export default App
