/**
 * Wordmark "AJ PADEL / CLUB" — layout apilado según la identidad de marca
 * (AJ PADEL en bold grande, CLUB más chico y tracked directamente debajo).
 */
export function BrandWordmark({
  size = 20,
  color = '#c8d4ff',
}: {
  /** Tamaño en px de la línea "AJ PADEL". La línea "CLUB" se calcula en proporción. */
  size?: number
  color?: string
}) {
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', lineHeight: 1 }}>
      <span style={{
        fontFamily: 'var(--font-montserrat), sans-serif',
        fontWeight: 800, fontSize: size, color,
        letterSpacing: '-.01em', textTransform: 'uppercase',
      }}>
        AJ Padel
      </span>
      <span style={{
        fontFamily: 'var(--font-montserrat), sans-serif',
        fontWeight: 700, fontSize: size * 0.56, color,
        letterSpacing: '.08em', textTransform: 'uppercase',
        marginTop: size * 0.06,
      }}>
        Club
      </span>
    </span>
  )
}
