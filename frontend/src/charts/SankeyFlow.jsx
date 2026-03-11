import React, { useEffect, useRef } from 'react'
import Plot from 'react-plotly.js'

const SankeyFlow = ({ data }) => {
    if (!data || data.length === 0) return null

    // Aggregation for Sankey: Year -> Branch -> CompanyType -> CTCTier
    const nodes = []
    const links = []

    const addNode = (name) => {
        let index = nodes.indexOf(name)
        if (index === -1) {
            nodes.push(name)
            index = nodes.length - 1
        }
        return index
    }

    data.forEach(d => {
        const s1 = addNode(String(d.Year))
        const t1 = addNode(d.Branch)
        const t2 = addNode(d.Company_Type)
        const t3 = addNode(d.Stipend_Tier || 'Unknown')

        // Link Year to Branch
        const l1 = links.find(l => l.source === s1 && l.target === t1)
        if (l1) l1.value += 1
        else links.push({ source: s1, target: t1, value: 1 })

        // Link Branch to CompanyType
        const l2 = links.find(l => l.source === t1 && l.target === t2)
        if (l2) l2.value += 1
        else links.push({ source: t1, target: t2, value: 1 })

        // Link CompanyType to StipendTier
        const l3 = links.find(l => l.source === t2 && l.target === t3)
        if (l3) l3.value += 1
        else links.push({ source: t2, target: t3, value: 1 })
    })

    const traces = [{
        type: "sankey",
        orientation: "h",
        node: {
            pad: 15,
            thickness: 30,
            line: { color: "black", width: 0.5 },
            label: nodes,
            color: "rgba(14, 165, 233, 0.8)"
        },
        link: {
            source: links.map(l => l.source),
            target: links.map(l => l.target),
            value: links.map(l => l.value),
            color: "rgba(14, 165, 233, 0.2)"
        }
    }]

    const layout = {
        autosize: true,
        height: 600,
        font: { size: 12, family: 'Inter, sans-serif' },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        margin: { l: 40, r: 40, t: 40, b: 40 }
    }

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Internship Flow (Year → Branch → Type → Tier)</h3>
            <Plot
                data={traces}
                layout={layout}
                useResizeHandler={true}
                className="w-full h-[600px]"
                config={{ displayModeBar: false }}
            />
        </div>
    )
}

export default SankeyFlow
