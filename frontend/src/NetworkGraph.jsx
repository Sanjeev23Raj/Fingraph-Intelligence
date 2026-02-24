import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const NetworkGraph = ({ data }) => {
    const svgRef = useRef();

    useEffect(() => {
        if (!data || !data.nodes || data.nodes.length === 0) return;

        const container = svgRef.current.parentElement;
        const width = container.clientWidth || 800;
        const height = container.clientHeight || 500;

        const svg = d3.select(svgRef.current)
            .attr('viewBox', [0, 0, width, height])
            .attr('width', '100%')
            .attr('height', '100%');

        svg.selectAll("*").remove();

        // Create glow filter
        const defs = svg.append("defs");

        // Glow Filter
        const filter = defs.append("filter").attr("id", "glow");
        filter.append("feGaussianBlur").attr("stdDeviation", "2.5").attr("result", "coloredBlur");
        const feMerge = filter.append("feMerge");
        feMerge.append("feMergeNode").attr("in", "coloredBlur");
        feMerge.append("feMergeNode").attr("in", "SourceGraphic");

        // Gradient for Links
        const lineGrad = defs.append("linearGradient")
            .attr("id", "linkGrad")
            .attr("gradientUnits", "userSpaceOnUse");
        lineGrad.append("stop").attr("offset", "0%").attr("stop-color", "#3b82f6").attr("stop-opacity", 0.1);
        lineGrad.append("stop").attr("offset", "50%").attr("stop-color", "#60a5fa").attr("stop-opacity", 0.5);
        lineGrad.append("stop").attr("offset", "100%").attr("stop-color", "#3b82f6").attr("stop-opacity", 0.1);

        const simulation = d3.forceSimulation(data.nodes)
            .force("link", d3.forceLink(data.links).id(d => d.id).distance(80))
            .force("charge", d3.forceManyBody().strength(-400))
            .force("center", d3.forceCenter(width / 2, height / 2).strength(1))
            .force("collision", d3.forceCollide().radius(60));

        // Animated Link Paths
        const link = svg.append("g")
            .selectAll("line")
            .data(data.links)
            .join("line")
            .attr("stroke", d => d.amount > 10000 ? "#f43f5e" : "url(#linkGrad)")
            .attr("stroke-opacity", d => d.amount > 10000 ? 0.8 : 0.4)
            .attr("stroke-width", d => Math.log(d.amount + 1) * 1.5)
            .attr("class", d => d.amount > 10000 ? "animate-pulse" : "");

        const node = svg.append("g")
            .selectAll("g")
            .data(data.nodes)
            .join("g")
            .call(drag(simulation));

        // Node Visuals
        node.append("circle")
            .attr("r", d => 8 + (parseInt(d.id) % 6))
            .attr("fill", d => d.is_mule ? "#f43f5e" : (parseInt(d.id) % 10 === 0 ? "#a855f7" : "#3b82f6"))
            .attr("stroke", "#fff")
            .attr("stroke-width", 2)
            .attr("filter", "url(#glow)")
            .attr("class", d => d.is_mule ? "animate-pulse" : "");

        // User ID Labels
        node.append("text")
            .text(d => `ID_${d.id}`)
            .attr("dx", 18)
            .attr("dy", 4)
            .attr("fill", "#94a3b8")
            .attr("font-size", "10px")
            .attr("font-family", "JetBrains Mono")
            .attr("font-weight", "bold")
            .attr("letter-spacing", "0.5px");

        simulation.on("tick", () => {
            node
                .attr("transform", d => {
                    // Constant boundaries to prevent overflow
                    const padding = 60;
                    d.x = Math.max(padding, Math.min(width - padding, d.x));
                    d.y = Math.max(padding, Math.min(height - padding, d.y));
                    return `translate(${d.x},${d.y})`;
                });

            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y);
        });

        function drag(simulation) {
            function dragstarted(event) {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                event.subject.fx = event.subject.x;
                event.subject.fy = event.subject.y;
            }
            function dragged(event) {
                event.subject.fx = event.x;
                event.subject.fy = event.y;
            }
            function dragended(event) {
                if (!event.active) simulation.alphaTarget(0);
                event.subject.fx = null;
                event.subject.fy = null;
            }
            return d3.drag()
                .on("start", dragstarted)
                .on("drag", dragged)
                .on("end", dragended);
        }

    }, [data]);

    return <svg ref={svgRef} className="cursor-grab active:cursor-grabbing"></svg>;
};

export default NetworkGraph;
