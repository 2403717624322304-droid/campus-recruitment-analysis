import React, { useState } from 'react'
import {
    LayoutDashboard,
    BarChart3,
    PieChart,
    Network,
    TrendingUp,
    Zap,
    Settings,
    Menu,
    X,
    Moon,
    Sun
} from 'lucide-react'

const Sidebar = ({ activeTab, setActiveTab }) => {
    const [isOpen, setIsOpen] = useState(true)
    const [isDark, setIsDark] = useState(false)

    const toggleSidebar = () => setIsOpen(!isOpen)
    const toggleTheme = () => {
        setIsDark(!isDark)
        document.documentElement.classList.toggle('dark')
    }

    const menuItems = [
        { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
        { id: 'distribution', label: 'Distribution Intelligence', icon: BarChart3 },
        { id: 'company', label: 'Company Intelligence', icon: PieChart },
        { id: 'network', label: 'Network Graph', icon: Network },
        { id: 'sankey', label: 'Sankey Flow', icon: TrendingUp },
        { id: 'predictive', label: 'Predictive Analytics', icon: Zap },
    ]

    return (
        <div className={`flex flex-col h-screen ${isOpen ? 'w-64' : 'w-20'} transition-all duration-300 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800`}>
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
                {isOpen && <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">Intern AI</h1>}
                <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800">
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${activeTab === item.id
                                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                            }`}
                    >
                        <item.icon size={20} />
                        {isOpen && <span className="font-medium">{item.label}</span>}
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
                <button
                    onClick={toggleTheme}
                    className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
                >
                    {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    {isOpen && <span className="font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
                </button>
            </div>
        </div>
    )
}

export default Sidebar
