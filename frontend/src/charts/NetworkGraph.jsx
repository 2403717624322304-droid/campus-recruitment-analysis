import React, { useEffect, useRef } from 'react'
import * as d3 from 'd3'

const NetworkGraph = ({ data }) => {
    const svgRef = useRef()

    useEffect(() => {
        if (!data || data.length === 0) return

        const width = svgRef.current.clientWidth || 800
        const height = 500

        const svg = d3.select(svgRef.current)
        svg.selectAll("*").remove()

        // Process nodes and links
        const branches = [...new Set(data.map(d => d.Branch))]
        const companies = [...new Set(data.map(d => d.Company))]

        const nodes = [
            ...branches.map(b => ({ id: b, type: 'branch' })),
            ...companies.map(c => ({ id: c, type: 'company' }))
        ]

        const links = []
        data.forEach(d => {
            const existingLink = links.find(l => l.source === d.Branch && l.target === d.Company)
            if (existingLink) {
                existingLink.value += 1
            } else {
                links.push({ source: d.Branch, target: d.Company, value: 1 })
            }
        })

        const simulation = d3.forceSimulation(nodes)
            .force("link", d3.forceLink(links).id(d => d.id).distance(100))
            .force("charge", d3.forceManyBody().strength(-200))
            .force("center", d3.forceCenter(width / 2, height / 2))

        const link = svg.append("g")
            .attr("stroke", "#94a3b8")
            .attr("stroke-opacity", 0.6)
            .selectAll("line")
            .data(links)
            .join("line")
            .attr("stroke-width", d => Math.sqrt(d.value) * 2)

        const node = svg.append("g")
            .selectAll("circle")
            .data(nodes)
            .join("circle")
            .attr("r", d => d.type === 'branch' ? 12 : 8)
            .attr("fill", d => d.type === 'branch' ? '#0ea5e9' : '#10b981')
            .call(drag(simulation))

        node.append("title").text(d => d.id)

        simulation.on("tick", () => {
            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y)

            node
                .attr("cx", d => d.x)
                .attr("cy", d => d.y)
        })

        function drag(simulation) {
            function dragstarted(event) {
                if (!event.active) simulation.alphaTarget(0.3).restart()
                event.subject.fx = event.subject.x
                event.subject.fy = event.subject.y
            }
            function dragged(event) {
                event.subject.fx = event.x
                event.subject.fy = event.y
            }
            function dragended(event) {
                if (!event.active) simulation.alphaTarget(0)
                event.subject.fx = null
                event.subject.fy = null
            }
            return d3.drag()
                .on("start", dragstarted)
                .on("drag", dragged)
                .on("end", dragended)
        }

    }, [data])

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Branch-Company Internship Network</h3>
            <svg ref={svgRef} className="w-full h-[500px]" />
        </div>
    )
}

export default NetworkGraph
