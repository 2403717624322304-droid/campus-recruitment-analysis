import React from 'react'
import Plot from 'react-plotly.js'

const DistributionCharts = ({ data }) => {
    if (!data || data.length === 0) return null

    const stipendValues = data.map(d => d.Stipend)
    const branches = [...new Set(data.map(d => d.Branch))]

    const violinTraces = branches.map(branch => ({
        type: 'violin',
        y: data.filter(d => d.Branch === branch).map(d => d.Stipend),
        name: branch,
        box: { visible: true },
        meanline: { visible: true },
        line: { width: 1 }
    }))

    const histogramTrace = {
        x: stipendValues,
        type: 'histogram',
        marker: { color: '#0ea5e9' },
        nbinsx: 20
    }

    const layout = {
        autosize: true,
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        showlegend: true,
        font: { family: 'Inter, sans-serif' },
        margin: { l: 40, r: 20, t: 40, b: 40 },
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-bold mb-4">Stipend Distribution by Branch</h3>
                <Plot
                    data={violinTraces}
                    layout={{ ...layout, height: 400, violinmode: 'group' }}
                    useResizeHandler={true}
                    className="w-full h-[400px]"
                    config={{ displayModeBar: false }}
                />
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-bold mb-4">Stipend Histogram</h3>
                <Plot
                    data={[histogramTrace]}
                    layout={{ ...layout, height: 400, xaxis: { title: 'Stipend (₹)' }, yaxis: { title: 'Count' } }}
                    useResizeHandler={true}
                    className="w-full h-[400px]"
                    config={{ displayModeBar: false }}
                />
            </div>
        </div>
    )
}

export default DistributionCharts
