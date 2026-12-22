import { useState } from 'react'
import { getEntityIcon } from './entityIcons'

const TONE_FILL = {
  signal: '#E8871E',
  teal: '#0F6B66',
  brick: '#C0392B',
  ink: '#17233F',
  neutral: '#98A2B3'
}

function hexagonPoints(radius) {
  const points = []
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2
    points.push(`${radius * Math.cos(angle)},${radius * Math.sin(angle)}`)
  }
  return points.join(' ')
}

function edgeMidpoint(from, to) {
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
}

export default function GraphCanvas({ nodes, edges, width = 800, height = 420, onNodeClick, selectedNodeId }) {
  const [hovered, setHovered] = useState(null)

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="min-w-full">
        <defs>
          <filter id="graph-node-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#17233F" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const from = nodes.find((n) => n.id === edge.from)
          const to = nodes.find((n) => n.id === edge.to)
          if (!from || !to) return null

          const isHighlighted =
            hovered && (hovered === from.id || hovered === to.id || selectedNodeId === from.id || selectedNodeId === to.id)
          const mid = edgeMidpoint(from, to)
          const pathId = `edge-path-${i}`

          return (
            <g key={i}>
              <path
                id={pathId}
                d={`M ${from.x} ${from.y} L ${to.x} ${to.y}`}
                stroke={isHighlighted ? '#E8871E' : '#D9DEE3'}
                strokeWidth={isHighlighted ? 2 : 1.5}
                strokeDasharray="5 4"
                fill="none"
                className="graph-edge-flow"
              />
              {/* Flowing particle suggesting data movement along the edge */}
              <circle r={isHighlighted ? 3 : 2.5} fill={isHighlighted ? '#E8871E' : '#98A2B3'}>
                <animateMotion dur="2.4s" repeatCount="indefinite" path={`M ${from.x} ${from.y} L ${to.x} ${to.y}`} />
              </circle>

              {edge.label && (
                <g transform={`translate(${mid.x}, ${mid.y})`}>
                  <rect
                    x={-edge.label.length * 3.1}
                    y={-9}
                    width={edge.label.length * 6.2}
                    height={16}
                    rx={8}
                    fill="white"
                    stroke="#D9DEE3"
                  />
                  <text textAnchor="middle" y={3} fontSize="9" fill="#475467" fontWeight="500">
                    {edge.label}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const radius = node.radius || 26
          const isHighlighted = hovered === node.id
          const isSelected = selectedNodeId === node.id
          const isHexagon = node.entityType === 'Supplier'
          const fill = TONE_FILL[node.tone] || TONE_FILL.ink

          return (
            <g
              key={node.id}
              transform={`translate(${node.x},${node.y})`}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onNodeClick?.(node)}
              className="cursor-pointer"
              filter="url(#graph-node-shadow)"
            >
              {node.role && (
                <g transform={`translate(0, ${-radius - 26})`}>
                  <rect
                    x={-(node.role.length * 3.4 + 8)}
                    y={-10}
                    width={node.role.length * 6.8 + 16}
                    height={20}
                    rx={10}
                    fill="#17233F"
                  />
                  <text textAnchor="middle" y={4} fontSize="10" fontWeight="600" fill="white">
                    {node.role}
                  </text>
                </g>
              )}

              {isHexagon ? (
                <polygon
                  points={hexagonPoints(radius)}
                  fill={fill}
                  stroke="#fff"
                  strokeWidth={isHighlighted || isSelected ? 3 : 2}
                  opacity={hovered && !isHighlighted ? 0.55 : 1}
                />
              ) : (
                <circle
                  r={radius}
                  fill={fill}
                  stroke="#fff"
                  strokeWidth={isHighlighted || isSelected ? 3 : 2}
                  opacity={hovered && !isHighlighted ? 0.55 : 1}
                />
              )}

              {isSelected && (
                <circle r={radius + 6} fill="none" stroke={fill} strokeWidth={1.5} strokeDasharray="3 3" opacity={0.6} />
              )}

              <g transform={`translate(${-radius * 0.42}, ${-radius * 0.42}) scale(${(radius * 0.84) / 24})`} style={{ pointerEvents: 'none' }}>
                <path
                  d={getEntityIcon(node.entityType)}
                  fill="none"
                  stroke="white"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              <text
                y={radius + 17}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#101828"
                style={{ pointerEvents: 'none' }}
              >
                {node.label.length > 18 ? node.label.slice(0, 17) + '…' : node.label}
              </text>
              {node.sublabel && (
                <text y={radius + 30} textAnchor="middle" fontSize="9" fill="#98A2B3" style={{ pointerEvents: 'none' }}>
                  {node.sublabel}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
