import React from 'react'
import Plot from 'react-plotly.js'

const RadarComparison = ({ data }) => {
    if (!data || data.length === 0) return null

    const branches = [...new Set(data.map(d => d.Branch))].slice(0, 3) // Compare first 3 for demo

    const metrics = ['Avg Stipend', 'Max Stipend', 'Count', 'Diversity']

    const getMetrics = (branch) => {
        const bData = data.filter(d => d.Branch === branch)
        const avg = bData.reduce((acc, curr) => acc + (curr.Stipend || 0), 0) / (bData.length || 1)
        const max = Math.max(...bData.map(d => d.Stipend || 0), 0)
        const diversity = new Set(bData.map(d => d.Company)).size
        return [avg / 1000, max / 1000, bData.length, diversity] // Scaling for radar
    }

    const traces = branches.map(branch => ({
        type: 'scatterpolar',
        r: getMetrics(branch),
        theta: metrics,
        fill: 'toself',
        name: branch
    }))

    const layout = {
        polar: {
            radialaxis: { visible: true, range: [0, 50] } // Normalized range
        },
        showlegend: true,
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Inter, sans-serif' }
    }

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Branch Performance Comparison</h3>
            <Plot
                data={traces}
                layout={layout}
                useResizeHandler={true}
                className="w-full h-[400px]"
                config={{ displayModeBar: false }}
            />
        </div>
    )
}

export default RadarComparison
