import React from 'react'
import Plot from 'react-plotly.js'

const HeatmapMatrix = ({ data }) => {
    if (!data || data.length === 0) return null

    const branches = [...new Set(data.map(d => d.Branch))]
    const companies = [...new Set(data.map(d => d.Company))].slice(0, 20) // Limit to top 20 for readability

    const zData = branches.map(branch => {
        return companies.map(company => {
            const count = data.filter(d => d.Branch === branch && d.Company === company).length
            return count || 0
        })
    })

    const trace = {
        z: zData,
        x: companies,
        y: branches,
        type: 'heatmap',
        colorscale: 'Blues',
        showscale: true
    }

    const layout = {
        autosize: true,
        height: 500,
        margin: { l: 80, r: 20, t: 40, b: 80 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Inter, sans-serif' }
    }

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Internship Heatmap (Branch vs Top Companies)</h3>
            <Plot
                data={[trace]}
                layout={layout}
                useResizeHandler={true}
                className="w-full h-[500px]"
                config={{ displayModeBar: false }}
            />
        </div>
    )
}

export default HeatmapMatrix
