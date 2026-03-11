import React from 'react'
import { Users, DollarSign, Award, Building2, ArrowUpRight } from 'lucide-react'

const KPICard = ({ title, value, subtitle, icon: Icon, color }) => {
    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all hover:shadow-md group">
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${color} bg-opacity-10 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
                </div>
                <div className="text-green-500 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-md text-xs font-bold flex items-center">
                    <ArrowUpRight size={14} className="mr-1" /> 12%
                </div>
            </div>
            <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</h3>
            <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold">{value}</span>
                <span className="text-xs text-slate-400 font-normal">{subtitle}</span>
            </div>
        </div>
    )
}

const KPISection = ({ stats }) => {
    if (!stats) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard
                title="Total Internships"
                value={stats.total_internships}
                subtitle="Offers"
                icon={Users}
                color="bg-blue-500"
            />
            <KPICard
                title="Average Stipend"
                value={`₹ ${Math.round(stats.avg_stipend).toLocaleString()}`}
                subtitle="Per Month"
                icon={DollarSign}
                color="bg-emerald-500"
            />
            <KPICard
                title="Highest Stipend"
                value={`₹ ${Math.round(stats.max_stipend).toLocaleString()}`}
                subtitle="Record High"
                icon={Award}
                color="bg-amber-500"
            />
            <KPICard
                title="Total Companies"
                value={stats.total_companies}
                subtitle="Recruiters"
                icon={Building2}
                color="bg-purple-500"
            />
        </div>
    )
}

export default KPISection
