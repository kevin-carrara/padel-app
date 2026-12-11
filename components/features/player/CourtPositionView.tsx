// ── Court SVG (Luminous Velocity palette) ─────────────────────────────────────
export function CourtPositionView({ side, active }: { side: 'right' | 'left' | 'both'; active: boolean }) {
  const courtFill   = active ? 'rgba(0,82,255,0.12)'  : 'rgba(183,196,255,0.04)'
  const lineColor   = active ? 'rgba(0,219,233,0.40)' : 'rgba(183,196,255,0.15)'
  const netColor    = active ? 'rgba(0,219,233,0.70)' : 'rgba(183,196,255,0.25)'
  const playerColor = active ? '#00dbe9'              : 'rgba(183,196,255,0.30)'
  const arrowColor  = active ? '#0052ff'              : 'rgba(183,196,255,0.18)'
  const zoneFill    = active ? 'rgba(0,219,233,0.07)' : 'transparent'

  const W = 76, H = 106, X = 2, Y = 2
  const midY   = Y + H / 2
  const midX   = X + W / 2
  const svcTop = Y + H * 0.31
  const svcBot = Y + H * 0.69

  const playerR = { x: midX + W * 0.27, y: Y + H * 0.82 }
  const playerL = { x: midX - W * 0.27, y: Y + H * 0.82 }
  const targetL = { x: midX - W * 0.27, y: Y + H * 0.18 }
  const targetR = { x: midX + W * 0.27, y: Y + H * 0.18 }

  function Arrow({ from, to }: { from: { x: number; y: number }; to: { x: number; y: number } }) {
    const dx = to.x - from.x, dy = to.y - from.y
    const len = Math.sqrt(dx * dx + dy * dy)
    const ux = dx / len, uy = dy / len
    return (
      <line
        x1={from.x + ux * 9} y1={from.y + uy * 9}
        x2={to.x   - ux * 5} y2={to.y   - uy * 5}
        stroke={arrowColor} strokeWidth="1.8" strokeLinecap="round"
        strokeDasharray="4 3" markerEnd={`url(#ah-${side})`}
      />
    )
  }

  return (
    <svg width="64" height="88" viewBox="0 0 80 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <marker id={`ah-${side}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={arrowColor} />
        </marker>
      </defs>

      {/* Court */}
      <rect x={X} y={Y} width={W} height={H} rx="2" fill={courtFill} stroke={lineColor} strokeWidth="1.5" />

      {/* Zone highlight */}
      {side !== 'both' && (
        <rect
          x={side === 'right' ? midX + 1 : X + 1}
          y={midY + 1} width={W / 2 - 2} height={H / 2 - 2}
          fill={zoneFill}
        />
      )}

      {/* Lines */}
      <line x1={midX} y1={Y} x2={midX} y2={Y + H} stroke={lineColor} strokeWidth="0.8" strokeDasharray="4 2" />
      <line x1={X} y1={svcTop} x2={X + W} y2={svcTop} stroke={lineColor} strokeWidth="0.8" />
      <line x1={X} y1={svcBot} x2={X + W} y2={svcBot} stroke={lineColor} strokeWidth="0.8" />

      {/* Net */}
      <rect x={X} y={midY - 2} width={W} height="4" rx="1" fill={netColor} />

      {/* Arrows */}
      {(side === 'right' || side === 'both') && <Arrow from={playerR} to={targetL} />}
      {(side === 'left'  || side === 'both') && <Arrow from={playerL} to={targetR} />}

      {/* Players */}
      {(side === 'right' || side === 'both') && (
        <g>
          <circle cx={playerR.x} cy={playerR.y} r="6" fill={playerColor} />
          <circle cx={playerR.x} cy={playerR.y} r="3" fill="white" opacity="0.20" />
        </g>
      )}
      {(side === 'left' || side === 'both') && (
        <g>
          <circle cx={playerL.x} cy={playerL.y} r="6" fill={playerColor} />
          <circle cx={playerL.x} cy={playerL.y} r="3" fill="white" opacity="0.20" />
        </g>
      )}

      {/* Targets */}
      {(side === 'right' || side === 'both') && (
        <circle cx={targetL.x} cy={targetL.y} r="2.5" fill={active ? '#00dbe9' : arrowColor} opacity="0.70" />
      )}
      {(side === 'left'  || side === 'both') && (
        <circle cx={targetR.x} cy={targetR.y} r="2.5" fill={active ? '#00dbe9' : arrowColor} opacity="0.70" />
      )}
    </svg>
  )
}
