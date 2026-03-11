import { create } from 'zustand'
import axios from 'axios'

const useDataStore = create((set, get) => ({
    data: [],
    loading: false,
    error: null,
    filters: {
        year: 'All',
        branch: 'All',
        stipendRange: [0, 50000],
        companyType: 'All',
    },
    availableYears: ['All'],
    availableBranches: ['All'],
    stats: null,
    insights: [],

    fetchData: async () => {
        set({ loading: true })
        try {
            const [dataRes, statsRes, insightsRes] = await Promise.all([
                axios.get('http://localhost:8000/api/data/raw'),
                axios.get('http://localhost:8000/api/stats/overview'),
                axios.get('http://localhost:8000/api/stats/insights'),
            ])

            const data = dataRes.data
            const years = ['All', ...new Set(data.map(d => String(d.Year)))].sort()
            const branches = ['All', ...new Set(data.map(d => d.Branch))].sort()

            set({
                data,
                stats: statsRes.data,
                insights: insightsRes.data,
                availableYears: years,
                availableBranches: branches,
                loading: false
            })
        } catch (err) {
            set({ error: err.message, loading: false })
            console.warn("API Error:", err)
        }
    },

    initWebSocket: () => {
        const ws = new WebSocket('ws://localhost:8000/ws')
        ws.onmessage = (event) => {
            if (event.data === 'update') {
                get().fetchData()
            }
        }
        return () => ws.close()
    },

    setFilter: (key, value) => {
        set((state) => ({
            filters: { ...state.filters, [key]: value }
        }))
    },

    getFilteredData: () => {
        const { data, filters } = get()
        if (!data) return []
        return data.filter(item => {
            const yearMatch = filters.year === 'All' || String(item.Year) === String(filters.year)
            const branchMatch = filters.branch === 'All' || item.Branch === filters.branch
            const stipendMatch = item.Stipend >= filters.stipendRange[0] && item.Stipend <= filters.stipendRange[1]
            const typeMatch = filters.companyType === 'All' || item.Company_Type === filters.companyType
            return yearMatch && branchMatch && stipendMatch && typeMatch
        })
    }
}))

export default useDataStore
