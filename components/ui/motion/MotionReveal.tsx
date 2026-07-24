'use client'

import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'

const VARIANTS = {
  fadeIn:    { hidden: { opacity: 0 },               visible: { opacity: 1 } },
  fadeUp:    { hidden: { opacity: 0, y: 28 },        visible: { opacity: 1, y: 0 } },
  fadeLeft:  { hidden: { opacity: 0, x: -28 },       visible: { opacity: 1, x: 0 } },
  fadeRight: { hidden: { opacity: 0, x: 28 },        visible: { opacity: 1, x: 0 } },
} as const

type Variant = keyof typeof VARIANTS

// Animation-specific props (excluded from the passthrough spread)
type AnimationOwnProps = {
  children: React.ReactNode
  variant?: Variant
  delay?: number
  duration?: number
  once?: boolean
  amount?: number
}

// Passthrough: any HTMLMotionProps except those we control
type PassthroughProps = Omit<
  HTMLMotionProps<'div'>,
  'initial' | 'animate' | 'whileInView' | 'viewport' | 'variants' | 'ref' | keyof AnimationOwnProps
>

type Props = AnimationOwnProps & PassthroughProps

/**
 * Scroll-triggered reveal wrapper.
 *
 * Pass className/style/role/aria-* directly — they go on the motion.div,
 * so MotionReveal CAN BE the styled element (no extra DOM nesting).
 *
 *   <MotionReveal className="pf-glass" style={{...}} delay={i * 0.09}>
 *     {card content}
 *   </MotionReveal>
 *
 * Respects prefers-reduced-motion: renders a plain <div> when motion is reduced.
 */
export function MotionReveal({
  children,
  variant = 'fadeUp',
  delay = 0,
  duration = 0.55,
  once = true,
  amount = 0.15,
  ...rest
}: Props) {
  const shouldReduceMotion = useReducedMotion()

  const v = VARIANTS[variant]
  const transition = { duration, ease: [0.22, 1, 0.36, 1] as const, delay }

  if (shouldReduceMotion) {
    const { onClick, onMouseEnter, onMouseLeave, ...safeRest } = rest as Record<string, unknown>
    return <div {...safeRest as React.HTMLAttributes<HTMLDivElement>}>{children}</div>
  }

  return (
    <motion.div
      {...rest}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={{
        hidden: v.hidden,
        visible: { ...v.visible, transition },
      }}
    >
      {children}
    </motion.div>
  )
}
