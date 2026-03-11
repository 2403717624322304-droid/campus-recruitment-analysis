import React from 'react'
import useDataStore from '../store/useDataStore'

const GlobalFilters = () => {
    const { filters, setFilter, availableYears, availableBranches } = useDataStore()

    return (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 p-4 border-b border-slate-200 dark:border-slate-800 mb-6">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-6">
                <div className="flex flex-col">
                    <label className="text-xs font-bold text-slate-500 mb-1 tracking-wider uppercase">Year</label>
                    <select
                        value={filters.year}
                        onChange={(e) => setFilter('year', e.target.value)}
                        className="bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 ring-primary-500 outline-none transition-all cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                        {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
                    </select>
                </div>

                <div className="flex flex-col">
                    <label className="text-xs font-bold text-slate-500 mb-1 tracking-wider uppercase">Branch</label>
                    <select
                        value={filters.branch}
                        onChange={(e) => setFilter('branch', e.target.value)}
                        className="bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 ring-primary-500 outline-none transition-all cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                        {availableBranches.map(branch => <option key={branch} value={branch}>{branch}</option>)}
                    </select>
                </div>

                <div className="flex flex-col">
                    <label className="text-xs font-bold text-slate-500 mb-1 tracking-wider uppercase">Type</label>
                    <select
                        value={filters.companyType}
                        onChange={(e) => setFilter('companyType', e.target.value)}
                        className="bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 ring-primary-500 outline-none transition-all cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                        <option value="All">All Types</option>
                        <option value="Product">Product</option>
                        <option value="Service">Service</option>
                    </select>
                </div>

                <div className="flex flex-col flex-1 min-w-[200px]">
                    <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-slate-500 tracking-wider uppercase">Stipend Range (₹)</label>
                        <span className="text-xs font-bold text-primary-500">{filters.stipendRange[0]} - {filters.stipendRange[1]}</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="50000"
                        step="1000"
                        value={filters.stipendRange[1]}
                        onChange={(e) => setFilter('stipendRange', [filters.stipendRange[0], parseInt(e.target.value)])}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                </div>

                <div className="hidden md:flex flex-col items-end">
                    <div className="flex items-center space-x-2 text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span>Live Data Feed</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default GlobalFilters
