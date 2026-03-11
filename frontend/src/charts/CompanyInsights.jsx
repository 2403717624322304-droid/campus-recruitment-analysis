import React from 'react'
import Plot from 'react-plotly.js'

const CompanyInsights = ({ data }) => {
    if (!data || data.length === 0) return null

    // Process data for bubble chart
    const companyStats = data.reduce((acc, curr) => {
        if (!acc[curr.Company]) {
            acc[curr.Company] = { name: curr.Company, count: 0, sumStipend: 0, years: new Set(), type: curr.Company_Type }
        }
        acc[curr.Company].count += 1
        acc[curr.Company].sumStipend += (curr.Stipend || 0)
        acc[curr.Company].years.add(curr.Year)
        return acc
    }, {})

    const bubbleData = Object.values(companyStats).map(c => ({
        name: c.name,
        count: c.count,
        avgStipend: c.sumStipend / c.count,
        yearsActive: c.years.size,
        type: c.type
    }))

    const trace = {
        x: bubbleData.map(d => d.avgStipend),
        y: bubbleData.map(d => d.count),
        mode: 'markers',
        text: bubbleData.map(d => d.name),
        marker: {
            size: bubbleData.map(d => d.yearsActive * 10),
            color: bubbleData.map(d => d.type === 'Product' ? '#0ea5e9' : '#10b981'),
            opacity: 0.6,
            line: { width: 1 }
        }
    }

    const layout = {
        autosize: true,
        height: 500,
        margin: { l: 60, r: 20, t: 40, b: 60 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        xaxis: { title: 'Average Stipend (₹)', gridcolor: '#e2e8e0' },
        yaxis: { title: 'Hiring Count', gridcolor: '#e2e8e0' },
        hovermode: 'closest',
        font: { family: 'Inter, sans-serif' }
    }

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Company Intelligence (Bubble Analysis)</h3>
            <p className="text-sm text-slate-500 mb-6">Bubble size represents years active. Color represents type (Blue: Product, Green: Service).</p>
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

export default CompanyInsights
