import React, { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import GlobalFilters from './components/GlobalFilters'
import useDataStore from './store/useDataStore'

// Chart Imports
import KPISection from './charts/KPISection'
import TrendChart from './charts/TrendChart'
import DistributionCharts from './charts/DistributionCharts'
import CompanyInsights from './charts/CompanyInsights'
import NetworkGraph from './charts/NetworkGraph'
import SankeyFlow from './charts/SankeyFlow'
import HeatmapMatrix from './charts/HeatmapMatrix'
import RadarComparison from './charts/RadarComparison'
import PredictiveAnalysis from './charts/PredictiveAnalysis'

function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const { fetchData, initWebSocket, loading, insights, stats, getFilteredData } = useDataStore()

  useEffect(() => {
    fetchData()
    const closeWS = initWebSocket()
    return () => closeWS()
  }, [])

  const filteredData = getFilteredData()

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8">
            <KPISection stats={stats} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <TrendChart data={filteredData} />
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-bold flex items-center">
                  <span className="w-2 h-2 bg-primary-500 rounded-full mr-2"></span>
                  Intelligent Insights
                </div>
                <div className="p-6 space-y-4 overflow-y-auto max-h-[400px]">
                  {insights.length > 0 ? insights.map((insight, idx) => (
                    <div key={idx} className="flex items-start space-x-3 text-sm p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-100 dark:border-primary-800/50">
                      <span className="font-bold text-primary-500 text-lg leading-none">•</span>
                      <span className="font-medium leading-relaxed">{insight}</span>
                    </div>
                  )) : (
                    <div className="text-center text-slate-400 py-10 italic">Analyzing internship trends...</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      case 'distribution':
        return <DistributionCharts data={filteredData} />
      case 'company':
        return (
          <div className="space-y-6">
            <CompanyInsights data={filteredData} />
            <HeatmapMatrix data={filteredData} />
          </div>
        )
      case 'network':
        return (
          <div className="space-y-6">
            <NetworkGraph data={filteredData} />
            <RadarComparison data={filteredData} />
          </div>
        )
      case 'sankey':
        return <SankeyFlow data={filteredData} />
      case 'predictive':
        return <PredictiveAnalysis data={filteredData} />
      default:
        return null
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 overflow-y-auto">
        <GlobalFilters />

        <div className="p-6 max-w-7xl mx-auto space-y-8 min-h-screen">
          {loading && (
            <div className="fixed inset-0 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                <span className="text-sm font-bold text-primary-600 animate-pulse">Syncing Intelligence...</span>
              </div>
            </div>
          )}

          {renderContent()}

          <footer className="py-12 text-center text-slate-400 text-sm border-t border-slate-200 dark:border-slate-800 mt-12">
            Intern Intelligence Platform &copy; 2026 • Real-time Data Analytics
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
