import React from 'react'
import Plot from 'react-plotly.js'

const TrendChart = ({ data }) => {
    // Aggregate data by Year and Branch for Avg CTC
    const years = [...new Set(data.map(d => d.Year))].sort()
    const branches = [...new Set(data.map(d => d.Branch))]

    const traces = branches.map(branch => {
        const branchData = years.map(year => {
            const entries = data.filter(d => d.Year === year && d.Branch === branch)
            if (entries.length === 0) return 0
            return entries.reduce((acc, curr) => acc + curr.Stipend, 0) / entries.length
        })

        const isTrend = years.length > 1

        return {
            x: years.map(y => String(y)),
            y: branchData,
            name: branch,
            type: isTrend ? 'scatter' : 'bar',
            mode: isTrend ? 'lines+markers' : undefined,
            line: isTrend ? { shape: 'spline', width: 3 } : undefined,
            marker: { size: 8 }
        }
    })

    const layout = {
        autosize: true,
        height: 384,
        margin: { l: 40, r: 20, t: 40, b: 40 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        showlegend: true,
        legend: { orientation: 'h', y: -0.2 },
        xaxis: {
            gridcolor: '#e2e8f0',
            zeroline: false,
            title: 'Academic Year'
        },
        yaxis: {
            gridcolor: '#e2e8f0',
            zeroline: false,
            title: 'Avg Stipend (₹)'
        },
        hovermode: 'closest',
        font: { family: 'Inter, sans-serif' }
    }

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Branch-wise Stipend Trends</h3>
            <div className="w-full">
                <Plot
                    data={traces}
                    layout={layout}
                    useResizeHandler={true}
                    className="w-full h-96"
                    config={{ displayModeBar: false }}
                />
            </div>
        </div>
    )
}

export default TrendChart
