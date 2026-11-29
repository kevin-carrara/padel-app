import { useId } from 'react'
import type { CSSProperties } from 'react'

/**
 * Isometric padel court illustration — vidrio en los fondos, malla en los laterales,
 * red con postes y líneas de servicio. Recoloreado para fondo oscuro (Luminous Velocity).
 *
 * Aspect ratio fijo (900:620 ≈ 1.45:1) — `size` controla el ancho, el alto se calcula solo.
 * Works in both Server and Client Components (pure SVG, no hooks besides useId).
 */
const ASPECT = 620 / 900

export function PadelCourtIcon({
  size = 32,
  style,
  'aria-hidden': ariaHidden,
}: {
  size?: number
  style?: CSSProperties
  'aria-hidden'?: boolean | 'true' | 'false'
}) {
  const uid = useId()
  const malla = `pc-malla-${uid}`
  const redPadel = `pc-red-${uid}`
  const vidrioTrasero = `pc-vt-${uid}`
  const vidrioFrontal = `pc-vf-${uid}`
  const sombra = `pc-sombra-${uid}`

  return (
    <svg
      width={size}
      height={Math.round(size * ASPECT)}
      viewBox="0 0 900 620"
      aria-hidden={ariaHidden ?? true}
      style={style}
    >
      <defs>
        <pattern id={malla} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M 6 0 L 0 0 0 6" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.6" />
        </pattern>
        <pattern id={redPadel} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M 4 0 L 0 0 0 4" fill="none" stroke="#ffffff" strokeWidth="0.75" opacity="0.85" />
        </pattern>
        <linearGradient id={vidrioTrasero} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id={vidrioFrontal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.15" />
        </linearGradient>
        <filter id={sombra} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter={`url(#${sombra})`}>
        {/* Base / estructura exterior */}
        <polygon points="450,140 760,295 450,450 140,295" fill="rgba(18,33,49,0.65)" stroke="rgba(183,196,255,0.35)" strokeWidth="3" />
        {/* Piso */}
        <polygon points="450,146 750,296 450,446 150,296" fill="#0284c7" />

        <g stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.95">
          <polygon points="450,152 742,296 450,440 158,296" />
          <line x1="199" y1="316" x2="491" y2="172" />
          <line x1="409" y1="420" x2="701" y2="276" />
          <line x1="342" y1="242" x2="558" y2="350" />
        </g>

        {/* Fondo trasero izquierdo */}
        <polygon points="150,296 450,146 450,66 150,216" fill={`url(#${vidrioTrasero})`} stroke="rgba(183,196,255,0.45)" strokeWidth="1.8" />
        <polygon points="150,216 450,66 450,40 150,190" fill="rgba(183,196,255,0.08)" />
        <polygon points="150,216 450,66 450,40 150,190" fill={`url(#${malla})`} stroke="rgba(183,196,255,0.45)" strokeWidth="1.8" />
        <line x1="150" y1="296" x2="150" y2="190" stroke="rgba(183,196,255,0.55)" strokeWidth="3.5" />
        <line x1="250" y1="246" x2="250" y2="140" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="350" y1="196" x2="350" y2="90" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="450" y1="146" x2="450" y2="40" stroke="rgba(183,196,255,0.55)" strokeWidth="3.5" />

        {/* Lateral trasero derecho */}
        <polygon points="450,146 510,176 510,96 450,66" fill={`url(#${vidrioTrasero})`} stroke="rgba(183,196,255,0.45)" strokeWidth="1.8" />
        <polygon points="450,66 510,96 510,70 450,40" fill="rgba(183,196,255,0.08)" />
        <polygon points="450,66 510,96 510,70 450,40" fill={`url(#${malla})`} stroke="rgba(183,196,255,0.45)" strokeWidth="1.8" />
        <polygon points="510,176 690,266 690,186 510,96" fill="rgba(183,196,255,0.08)" />
        <polygon points="510,176 690,266 690,186 510,96" fill={`url(#${malla})`} stroke="rgba(183,196,255,0.45)" strokeWidth="1.8" />
        <polygon points="690,266 750,296 750,216 690,186" fill={`url(#${vidrioTrasero})`} stroke="rgba(183,196,255,0.45)" strokeWidth="1.8" />
        <polygon points="690,186 750,216 750,190 690,160" fill="rgba(183,196,255,0.08)" />
        <polygon points="690,186 750,216 750,190 690,160" fill={`url(#${malla})`} stroke="rgba(183,196,255,0.45)" strokeWidth="1.8" />
        <line x1="510" y1="176" x2="510" y2="70" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="600" y1="221" x2="600" y2="141" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="690" y1="266" x2="690" y2="160" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="750" y1="296" x2="750" y2="190" stroke="rgba(183,196,255,0.55)" strokeWidth="3.5" />

        {/* Red central */}
        <line x1="300" y1="371" x2="600" y2="221" stroke="#38bdf8" strokeWidth="4.5" opacity="0.6" />
        <polygon points="300,371 600,221 600,197 300,347" fill={`url(#${redPadel})`} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
        <line x1="300" y1="347" x2="600" y2="197" stroke="#ffffff" strokeWidth="3.5" />
        <line x1="300" y1="371" x2="300" y2="344" stroke="rgba(183,196,255,0.6)" strokeWidth="4" />
        <line x1="600" y1="221" x2="600" y2="194" stroke="rgba(183,196,255,0.6)" strokeWidth="4" />

        {/* Frente izquierdo */}
        <polygon points="150,296 210,326 210,220 150,190" fill={`url(#${vidrioFrontal})`} stroke="rgba(183,196,255,0.40)" strokeWidth="1.5" />
        <polygon points="210,326 390,416 390,336 210,246" fill="rgba(183,196,255,0.08)" />
        <polygon points="210,326 390,416 390,336 210,246" fill={`url(#${malla})`} stroke="rgba(183,196,255,0.40)" strokeWidth="1.5" />
        <polygon points="390,416 450,446 450,340 390,310" fill={`url(#${vidrioFrontal})`} stroke="rgba(183,196,255,0.40)" strokeWidth="1.5" />
        <line x1="210" y1="326" x2="210" y2="220" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="300" y1="371" x2="300" y2="291" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="390" y1="416" x2="390" y2="310" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />

        {/* Fondo frontal derecho */}
        <polygon points="450,446 750,296 750,216 450,366" fill={`url(#${vidrioFrontal})`} stroke="rgba(183,196,255,0.40)" strokeWidth="1.5" />
        <polygon points="450,366 750,216 750,190 450,340" fill="rgba(183,196,255,0.08)" />
        <polygon points="450,366 750,216 750,190 450,340" fill={`url(#${malla})`} stroke="rgba(183,196,255,0.40)" strokeWidth="1.5" />
        <line x1="550" y1="396" x2="550" y2="290" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="650" y1="346" x2="650" y2="240" stroke="rgba(183,196,255,0.45)" strokeWidth="2" />
        <line x1="450" y1="446" x2="450" y2="340" stroke="rgba(183,196,255,0.55)" strokeWidth="3.5" />
      </g>
    </svg>
  )
}
